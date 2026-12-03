#!/usr/bin/env python3
"""
딸깍넷 아이콘 규격 맞추기 (docs: 아이콘 제작 기준서의 "고정 규격").

GPT 등으로 만든 아이콘 PNG를 받아서
  1) 배경이 투명이 아니면 가장자리와 이어진 배경색(흰색, 체크무늬)을 지우고
  2) 그림이 있는 영역만 잘라낸 뒤
  3) 192 x 192 캔버스 가운데 160 x 160 안전 영역에 맞춰 넣는다.

사용법
  python3 scripts/normalize-icons.py 입력.png [입력2.png ...] -o 출력폴더
  python3 scripts/normalize-icons.py 입력폴더 -o 출력폴더
  python3 scripts/normalize-icons.py 입력폴더 --check        # 바꾸지 않고 여백만 확인

옵션
  --size 192       캔버스 크기 (화면에는 64px로 보인다, styleTokens editorEntry.icon)
  --safe 160       안전 영역 한 변. 그림자까지 이 안에 들어간다
  --keep-bg        배경 지우기를 건너뛴다
  --alpha 24       이 값보다 투명한 픽셀은 여백으로 본다 (흐린 그림자 끝을 무시)
  --bg-tol 6       배경색과 이만큼(0~255) 가까운 색까지 배경으로 본다

--check 는 반투명 비율도 보여준다. 높으면(예: 50% 이상) 어두운 바탕에서 흐려 보이니 다시 그리는 게 좋다.

필요: Pillow (pip install pillow)
"""
from __future__ import annotations

import argparse
import sys
from collections import deque
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow가 필요해요: pip install pillow")


def is_opaque(img: Image.Image) -> bool:
    lo, _ = img.getchannel("A").getextrema()
    return lo >= 250


def border_colors(img: Image.Image) -> list[tuple[int, int, int]]:
    """가장자리 픽셀에서 자주 나오는 색을 배경색 후보로 고른다 (흰 배경 1개, 체크무늬 2개)."""
    w, h = img.size
    px = img.load()
    counts: dict[tuple[int, int, int], int] = {}
    pts = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + \
          [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for x, y in pts:
        r, g, b, _ = px[x, y]
        k = (r // 4 * 4, g // 4 * 4, b // 4 * 4)
        counts[k] = counts.get(k, 0) + 1
    total = len(pts)
    return [k for k, c in sorted(counts.items(), key=lambda t: -t[1]) if c / total >= 0.08][:3]


def remove_background(img: Image.Image, tol: int) -> tuple[Image.Image, float]:
    """가장자리에서 이어지고 배경색과 거의 같은 픽셀만 투명하게 만든다.

    가장자리에서 실제로 쓰인 색만 지우므로 그림 안의 흰 종이(#F7F9FF 등)는 대부분 남는다.
    그래도 종이가 배경과 똑같이 하얗고 그림자 없이 맞닿아 있으면 같이 지워질 수 있어서
    지운 비율을 돌려주고, 결과는 눈으로 확인한다. GPT에서 처음부터 투명 배경으로 받는 게 가장 좋다.
    """
    w, h = img.size
    px = img.load()
    bgs = border_colors(img)
    if not bgs:
        return img, 0.0

    def bg_like(x: int, y: int) -> bool:
        r, g, b, _ = px[x, y]
        return any(abs(r - c[0]) <= tol and abs(g - c[1]) <= tol and abs(b - c[2]) <= tol for c in bgs)

    mask = bytearray(w * h)  # 1 = 배경
    seen = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not bg_like(x, y):
            continue
        mask[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))

    out = img.copy()
    op = out.load()
    for y in range(h):
        for x in range(w):
            if mask[y * w + x]:
                r, g, b, _ = op[x, y]
                op[x, y] = (r, g, b, 0)
    return out, sum(mask) / (w * h)


def translucent_ratio(img: Image.Image, alpha_min: int) -> int:
    """그림 픽셀 가운데 반투명(알파 200 미만)인 비율(%). 높으면 어두운 바탕에서 흐려 보인다."""
    hist = img.getchannel("A").histogram()
    total = sum(hist[alpha_min:])
    return 0 if not total else sum(hist[alpha_min:200]) * 100 // total


def content_box(img: Image.Image, alpha_min: int) -> tuple[int, int, int, int] | None:
    a = img.getchannel("A").point(lambda v: 255 if v >= alpha_min else 0)
    return a.getbbox()


def fit(img: Image.Image, box, size: int, safe: int) -> Image.Image:
    crop = img.crop(box)
    cw, ch = crop.size
    scale = safe / max(cw, ch)
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    # 미리 곱한 알파로 줄여야 투명 경계에 검은 띠가 생기지 않는다
    resized = crop.convert("RGBa").resize((nw, nh), Image.LANCZOS).convert("RGBA")
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.alpha_composite(resized, ((size - nw) // 2, (size - nh) // 2))
    return canvas


def collect(inputs: list[str]) -> list[Path]:
    files: list[Path] = []
    for s in inputs:
        p = Path(s)
        if p.is_dir():
            files += sorted(q for q in p.iterdir() if q.suffix.lower() in {".png", ".webp", ".jpg", ".jpeg"})
        elif p.exists():
            files.append(p)
        else:
            print(f"없는 경로라 건너뛰어요: {p}", file=sys.stderr)
    return files


def margins(img: Image.Image, alpha_min: int) -> str:
    box = content_box(img, alpha_min)
    if not box:
        return "빈 그림"
    w, h = img.size
    l, t, r, b = box
    return f"여백 왼{l} 위{t} 오{w - r} 아래{h - b}  그림 {r - l}x{b - t}"


def main() -> None:
    ap = argparse.ArgumentParser(description="딸깍넷 아이콘 PNG를 192px 규격으로 맞춰요")
    ap.add_argument("inputs", nargs="+", help="PNG 파일이나 폴더")
    ap.add_argument("-o", "--out", default="icons-out", help="출력 폴더 (기본 icons-out)")
    ap.add_argument("--size", type=int, default=192)
    ap.add_argument("--safe", type=int, default=160)
    ap.add_argument("--alpha", type=int, default=24)
    ap.add_argument("--keep-bg", action="store_true")
    ap.add_argument("--bg-tol", type=int, default=6)
    ap.add_argument("--check", action="store_true", help="파일을 만들지 않고 여백만 보여줘요")
    args = ap.parse_args()

    files = collect(args.inputs)
    if not files:
        sys.exit("처리할 이미지가 없어요")

    out_dir = Path(args.out)
    if not args.check:
        out_dir.mkdir(parents=True, exist_ok=True)

    for f in files:
        img = Image.open(f).convert("RGBA")
        if args.check:
            print(f"{f.name:28} {img.size[0]}x{img.size[1]}  {margins(img, args.alpha)}  반투명 {translucent_ratio(img, args.alpha)}%")
            continue
        note = ""
        if not args.keep_bg and is_opaque(img):
            img, ratio = remove_background(img, args.bg_tol)
            note = f" (배경 {ratio:.0%} 지움, 흰 부분이 남았는지 눈으로 확인해요)"
        box = content_box(img, args.alpha)
        if not box:
            print(f"{f.name}: 그림을 찾지 못해 건너뛰어요", file=sys.stderr)
            continue
        result = fit(img, box, args.size, args.safe)
        dest = out_dir / (f.stem + ".png")
        result.save(dest, optimize=True)
        print(f"{f.name:28} -> {dest}{note}  {margins(result, args.alpha)}")


if __name__ == "__main__":
    main()
