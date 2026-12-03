import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { color, f, radius, shadow } from "@/app/styleTokens";
import { HELPER_HINT_DELAY_MS, HELPER_HINT_TEXT } from "./onboardingSteps";
import { HELPER_HINT_SHOWN_KEY, readFlag, useOnboardingState, writeFlag } from "./onboardingStore";
import { track } from "./track";
import { prefersReducedMotion } from "./HomeOnboarding";

/**
 * 요청 도우미 힌트 — 튜토리얼 단계가 아니라 따로 동작한다.
 * 검색창이 비어 있고 포커스된 채 HELPER_HINT_DELAY_MS 가 지나면 검색창 아래에 한 번 띄운다.
 * 세션당 1회(sessionStorage) — 띄운 순간 기록하므로 닫거나 넘어간 뒤 그 세션에서는 다시 뜨지 않는다.
 * 글자를 입력하면 사라지고, 튜토리얼이 떠 있는 동안에는 뜨지 않는다.
 * 부모(검색창 묶음)가 position:relative 여야 한다 — 레이아웃을 밀지 않게 absolute 로 겹쳐 띄운다.
 *
 * 모양(2026-12-03): 튜토리얼 말풍선(Coachmark)과 같은 흰 카드(radius.card, 얇은 테두리, popover 그림자).
 * 도우미 버튼이 검색창 안 오른쪽으로 들어가서, 말풍선은 오른쪽 끝을 검색창에 맞추고 꼬리가 그 버튼 가운데를 가리킨다.
 */
export default function RequestHelperHint({ inputRef, anchorRef, query, onHelp }: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  /** 꼬리가 가리킬 도우미 버튼 */
  anchorRef?: React.RefObject<HTMLElement | null>;
  query: string;
  onHelp: () => void;
}) {
  const { active: onboardingActive } = useOnboardingState();
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);
  // 꼬리 위치: 말풍선 오른쪽 끝에서 도우미 버튼 가운데까지 거리(px)
  const [tailRight, setTailRight] = useState(24);

  // 포커스·빈 값이 이어지는 동안만 타이머를 돌린다
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const clear = () => window.clearTimeout(timerRef.current);
    const arm = () => {
      clear();
      if (readFlag("session", HELPER_HINT_SHOWN_KEY) || input.value.trim()) return;
      timerRef.current = window.setTimeout(() => {
        if (document.activeElement !== input || input.value.trim() || readFlag("session", HELPER_HINT_SHOWN_KEY)) return;
        writeFlag("session", HELPER_HINT_SHOWN_KEY);
        setVisible(true);
        track("helper_hint_view");
      }, HELPER_HINT_DELAY_MS);
    };
    input.addEventListener("focus", arm);
    input.addEventListener("blur", clear);
    if (document.activeElement === input) arm();
    return () => { clear(); input.removeEventListener("focus", arm); input.removeEventListener("blur", clear); };
  }, [inputRef]);

  // 입력이 생기면 타이머·힌트 모두 끝
  useEffect(() => {
    if (!query.trim()) return;
    window.clearTimeout(timerRef.current);
    setVisible(false);
  }, [query]);

  // 튜토리얼 중에는 타이머를 끊는다(마지막에 검색창에 포커스가 오면 그때부터 다시 잰다)
  useEffect(() => {
    if (onboardingActive) window.clearTimeout(timerRef.current);
  }, [onboardingActive]);

  useLayoutEffect(() => {
    if (!visible) return;
    const place = () => {
      const box = boxRef.current?.getBoundingClientRect();
      const a = anchorRef?.current?.getBoundingClientRect();
      if (!box || !a) return;
      const fromRight = box.right - (a.left + a.width / 2);
      setTailRight(Math.min(Math.max(fromRight - 6, 14), box.width - 26));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [visible, anchorRef]);

  if (!visible || onboardingActive) return null;

  const dismiss = () => { setVisible(false); track("helper_hint_dismiss"); };

  return (
    <div
      ref={boxRef}
      role="status"
      data-onboarding="helper-hint"
      className="absolute right-0 z-20 flex items-center gap-1"
      style={{
        ...f, top: "calc(100% + 12px)", width: "max-content", maxWidth: "min(100%, calc(100vw - 32px))",
        background: color.surface.default, color: color.text.primary, border: `1px solid ${color.border.default}`,
        borderRadius: radius.card, boxShadow: shadow.popover,
        padding: "10px 8px 10px 16px", fontSize: 14, lineHeight: "20px", fontWeight: 500, wordBreak: "keep-all",
        animation: prefersReducedMotion() ? undefined : "starter-in 160ms ease",
      }}
      // 힌트를 눌러도 입력칸 포커스를 뺏지 않게(링크·닫기는 click 으로 처리)
      onMouseDown={(e) => e.preventDefault()}
    >
      {/* 꼬리: 카드와 같은 흰 바탕 + 위·왼쪽 테두리만 그려 카드 테두리와 이어지게 */}
      <span aria-hidden className="absolute" style={{ top: -6, right: tailRight, width: 11, height: 11, background: color.surface.default, borderTop: `1px solid ${color.border.default}`, borderLeft: `1px solid ${color.border.default}`, transform: "rotate(45deg)", borderTopLeftRadius: 2 }} />
      <span>
        {HELPER_HINT_TEXT.before}
        <button
          type="button"
          onClick={() => { track("helper_hint_click"); setVisible(false); onHelp(); }}
          className="underline underline-offset-4 decoration-1 outline-none focus-visible:ring-2 focus-visible:ring-[#4f7bff] rounded-sm"
          style={{ ...f, fontWeight: 700, color: color.brand }}
        >
          {HELPER_HINT_TEXT.link}
        </button>
        {HELPER_HINT_TEXT.after}
      </span>
      <button type="button" onClick={dismiss} aria-label="힌트 닫기" className="ml-1 flex size-8 shrink-0 items-center justify-center rounded-full outline-none hover:bg-[#f1f5f9] focus-visible:ring-2 focus-visible:ring-[#4f7bff]" style={{ color: color.text.secondary }}>
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
