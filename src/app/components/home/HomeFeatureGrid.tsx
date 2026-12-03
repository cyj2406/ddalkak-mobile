import { color, f, featureEntry, typography } from "@/app/styleTokens";
import { EntryButton, type EditorKind } from "@/app/components/home/EditorQuickLinks";

/* 그림 아이콘(2026-12-03): Ddalkkak_final_17_individual_icons 를 scripts/normalize-icons.py 로 192px 규격에 맞춘 것 */
import pptxArt from "@/assets/home/features/pptx.png";
import hwpArt from "@/assets/home/features/hwp.png";
import docxArt from "@/assets/home/features/docx.png";
import xlsxArt from "@/assets/home/features/xlsx.png";
import pdfFormArt from "@/assets/home/features/pdf-form.png";
import pptReviewArt from "@/assets/home/features/ppt-review.png";
import imageArt from "@/assets/home/features/image.png";
import cardnewsArt from "@/assets/home/features/cardnews.png";
import detailPageArt from "@/assets/home/features/detail-page.png";
import videoArt from "@/assets/home/features/video.png";
import webSlideArt from "@/assets/home/features/web-slide.png";
import landingPageArt from "@/assets/home/features/landing-page.png";
import photoArt from "@/assets/home/features/photo.png";
import colorArt from "@/assets/home/features/color.png";
import illustrationArt from "@/assets/home/features/illustration.png";
import layoutArt from "@/assets/home/features/layout.png";
import uiDesignArt from "@/assets/home/features/ui-design.png";

/**
 * 누르면 하는 일 — 이 저장소에 있는 것만 연결한다.
 *   editor : 그 편집기를 빈 파일로 연다(App.openEditor)
 *   search : 그 기능 이름으로 템플릿 검색 화면을 연다(전용 화면이 아직 없는 기능)
 *   cardnews : 카드뉴스 편집 화면
 *   soon   : "준비 중" 안내
 */
type FeatureAction =
  | { type: "editor"; kind: Exclude<EditorKind, "layer"> }
  | { type: "search"; query: string }
  | { type: "cardnews" }
  | { type: "soon" };

/** art: 그림 아이콘(192px 캔버스, 160px 안전 영역). 이름만 봐도 기능이 떠오르게 큰 물건 하나 + 오른쪽 아래 작은 배지 */
interface Feature { label: string; art: string; hint: string; action: FeatureAction }

/**
 * 기획 사이트(main-redesign-eta)와 같은 17개, 같은 묶음과 순서.
 * 툴팁(hint)은 딸깍넷_아이콘.xlsx 의 보조 설명을 화면 문구 방식(해요체)으로 다듬었다.
 */
const GROUPS: { title: string; items: Feature[] }[] = [
  {
    title: "오피스 스위트",
    items: [
      { label: "PPTX", art: pptxArt, hint: "파워포인트에서 열리는 발표자료를 만들고 고쳐요", action: { type: "editor", kind: "ppt" } },
      { label: "HWP", art: hwpArt, hint: "한글에서 열리는 문서를 만들고 고쳐요", action: { type: "editor", kind: "hangul" } },
      { label: "DOCX", art: docxArt, hint: "워드에서 열리는 문서를 만들고 고쳐요", action: { type: "editor", kind: "word" } },
      { label: "XLSX", art: xlsxArt, hint: "엑셀에서 열리는 표를 만들고 고쳐요", action: { type: "editor", kind: "excel" } },
      { label: "PDF 서식", art: pdfFormArt, hint: "PDF를 고쳐 저장하고, 외국인 민원 양식도 채울 수 있어요", action: { type: "editor", kind: "pdf" } },
      { label: "PPT 검수·번역", art: pptReviewArt, hint: "가지고 있는 PPT의 오타를 찾고 다른 언어로 바꿔요", action: { type: "search", query: "PPT 검수" } },
    ],
  },
  {
    title: "콘텐츠 제작",
    items: [
      { label: "이미지", art: imageArt, hint: "말로 설명하면 사진과 일러스트를 만들어요", action: { type: "search", query: "이미지" } },
      { label: "카드뉴스", art: cardnewsArt, hint: "여러 장짜리 SNS 콘텐츠를 만들고 고쳐요", action: { type: "cardnews" } },
      { label: "상세페이지", art: detailPageArt, hint: "상품 소개와 판매용 이미지를 만들어요", action: { type: "search", query: "상세페이지" } },
      { label: "영상", art: videoArt, hint: "숏폼, 홍보, 유튜브 영상을 만들고 고쳐요", action: { type: "editor", kind: "video" } },
      { label: "웹 슬라이드", art: webSlideArt, hint: "웹에서 넘겨 보는 발표자료를 만들어요", action: { type: "search", query: "웹 발표자료" } },
      { label: "랜딩페이지", art: landingPageArt, hint: "서비스와 이벤트 소개 페이지를 만들고 링크로 공유해요", action: { type: "search", query: "랜딩페이지" } },
    ],
  },
  {
    title: "디자인 스튜디오",
    items: [
      { label: "Photo", art: photoArt, hint: "사진을 합성하고 편집해요", action: { type: "editor", kind: "image" } },
      { label: "Color", art: colorArt, hint: "사진의 밝기와 색감을 보정해요", action: { type: "soon" } },
      { label: "Illustration", art: illustrationArt, hint: "로고, 아이콘, 캐릭터 그림을 만들고 고쳐요", action: { type: "soon" } },
      { label: "Layout", art: layoutArt, hint: "책, 잡지, 카탈로그의 글과 사진을 배치해요", action: { type: "soon" } },
      { label: "UI Design", art: uiDesignArt, hint: "앱과 웹 화면을 디자인해요", action: { type: "editor", kind: "uidesign" } },
    ],
  },
];


/** 한 묶음의 폭 — perRow 개 + 사이 간격(84 × 3 + 8 × 2 = 268). 5개 묶음은 이 폭 안에서 3 + 2 로 가운데 정렬된다 */
const groupWidth = (n: number) => n * featureEntry.item + (n - 1) * featureEntry.gap;

function Group({ id, title, items, onPick, onboarding }: { id: string; title: string; items: Feature[]; onPick: (f: Feature) => void; onboarding?: string }) {
  return (
    <section aria-labelledby={id} data-onboarding={onboarding} className="feature-group flex flex-col" style={{ gap: featureEntry.headGap }}>
      <div className="feature-head flex flex-col">
        <h2 id={id} style={{ ...f, fontWeight: featureEntry.titleWeight, fontSize: featureEntry.titleSize, lineHeight: "20px", letterSpacing: "-0.2px", color: color.text.secondary }}>{title}</h2>
      </div>
      <div className="feature-items flex w-full" style={{ gap: featureEntry.gap }}>
        {items.map((it) => (
          <EntryButton
            key={it.label}
            label={it.label}
            hint={it.hint}
            ariaLabel={`${it.label} 열기`}
            onClick={() => onPick(it)}
            width={featureEntry.item}
            pad={featureEntry.pad}
            iconSize={featureEntry.icon}
            labelSize={featureEntry.labelSize}
            labelWeight={featureEntry.labelWeight}
            labelLineHeight={featureEntry.labelLineHeight}
            labelColor={typography.body.color}
          >
            <img src={it.art} alt="" aria-hidden draggable={false} width={featureEntry.icon} height={featureEntry.icon} style={{ display: "block" }} />
          </EntryButton>
        ))}
      </div>
    </section>
  );
}

/**
 * 홈 기능 격자(2026-12-03) — 검색창 바로 아래. 기획 사이트(main-redesign-eta)의 메뉴 카탈로그와 같은 배치:
 * 세 묶음을 한 줄에 나란히(사이 세로 구분선). 항목 모양과 hover(회색 배경, 툴팁)는 기존 편집기 줄과 같은 EntryButton,
 * 수치는 featureEntry. 아이콘은 입체 그림(src/assets/home/features, 192px 규격).
 * 화면 폭별(2026-12-03):
 *   1200 이상 : 묶음 안 3열, 가운데 정렬
 *   768~1199  : 세 묶음 그대로 나란히(구분선 포함), 묶음 안만 2열. 2 + 1 로 접히면 디자인 스튜디오만 혼자 떨어져서
 *   767 이하  : 묶음을 세로로 쌓고, 묶음마다 한 줄 가로 스크롤(화면 끝까지, 스냅). 제목은 왼쪽 정렬
 */
export function HomeFeatureGrid({ onOpenEditor, onSearch, onOpenCardNews, onSoon }: {
  onOpenEditor: (kind: EditorKind) => void;
  onSearch: (query: string) => void;
  onOpenCardNews: () => void;
  onSoon: (label: string) => void;
}) {
  const pick = (it: Feature) => {
    const a = it.action;
    if (a.type === "editor") onOpenEditor(a.kind);
    else if (a.type === "search") onSearch(a.query);
    else if (a.type === "cardnews") onOpenCardNews();
    else onSoon(it.label);
  };
  const [office, content, design] = GROUPS;
  return (
    <nav aria-label="기능 바로가기" className="feature-catalog w-full flex flex-row flex-wrap items-stretch justify-center" style={{ columnGap: featureEntry.groupGapX, rowGap: featureEntry.groupGapY }}>
      <style>{`
        .feature-catalog .editor-entry:hover { background: ${color.surface.hover}; }
        .feature-catalog .feature-div { display: none; align-self: stretch; width: 1px; flex: 0 0 auto; background: ${color.border.default}; }
        .feature-catalog .feature-group { width: ${groupWidth(featureEntry.perRow)}px; max-width: 100%; align-items: center; }
        .feature-catalog .feature-head { align-items: center; text-align: center; }
        .feature-catalog .feature-items { flex-wrap: wrap; justify-content: center; }
        @media (min-width: 768px) {
          .feature-catalog { flex-wrap: nowrap; }
          .feature-catalog .feature-div { display: block; }
        }
        @media (min-width: 768px) and (max-width: 1199px) {
          /* 세 칸이 검색창 폭을 3등분해 가운데 축과 양 끝을 검색창과 맞춘다. 칸 안 항목은 2열(perRowTablet) 가운데 */
          .feature-catalog .feature-group { flex: 1 1 0; width: auto; }
          .feature-catalog .feature-items { max-width: ${groupWidth(featureEntry.perRowTablet)}px; }
        }
        @media (max-width: 767px) {
          .feature-catalog { flex-direction: column; row-gap: ${featureEntry.groupGapMobile}px !important; }
          .feature-catalog .feature-group { width: 100%; align-items: stretch; }
          .feature-catalog .feature-head { align-items: flex-start; text-align: left; }
          .feature-catalog .feature-items {
            flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none;
            width: auto; margin-inline: calc(-1 * var(--gap-screen-x)); padding-inline: var(--gap-screen-x); scroll-padding-inline: var(--gap-screen-x);
          }
          .feature-catalog .feature-items::-webkit-scrollbar { display: none; }
          /* 항목 폭을 화면 폭에 맞춰 늘 3.6개가 보이게: 네 번째가 걸쳐 보여야 옆으로 더 있다는 게 읽힌다(375에서 84개 4개가 딱 맞아 보이지 않았다) */
          .feature-catalog .feature-items > .editor-entry { width: clamp(${featureEntry.item}px, calc((100vw - var(--gap-screen-x)) / ${featureEntry.visibleMobile} - ${featureEntry.gap}px), ${featureEntry.itemMobileMax}px) !important; }
        }
      `}</style>
      {/* 시작 튜토리얼 1단계가 이 묶음과 HWP 를 밝힌다(StarterHome) */}
      <Group id="feature-office" {...office} onPick={pick} onboarding="office-group" />
      <span aria-hidden className="feature-div" />
      <Group id="feature-content" {...content} onPick={pick} />
      <span aria-hidden className="feature-div" />
      <Group id="feature-design" {...design} onPick={pick} />
    </nav>
  );
}

export default HomeFeatureGrid;
