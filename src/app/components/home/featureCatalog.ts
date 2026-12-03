/**
 * 딸깍넷 기능 목록(2026-12-03). 홈 기능 격자(HomeFeatureGrid)와 사이드바 "새로 만들기" 메뉴가 같은 목록, 같은 묶음, 같은 순서, 같은 그림을 쓴다.
 */
import type { EditorKind } from "@/app/components/home/EditorQuickLinks";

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
export type FeatureAction =
  | { type: "editor"; kind: Exclude<EditorKind, "layer"> }
  | { type: "search"; query: string }
  | { type: "cardnews" }
  | { type: "soon" };

/** art: 그림 아이콘(192px 캔버스, 160px 안전 영역). 이름만 봐도 기능이 떠오르게 큰 물건 하나 + 오른쪽 아래 작은 배지 */
export interface Feature { label: string; art: string; hint: string; action: FeatureAction }

/**
 * 기획 사이트(main-redesign-eta)와 같은 17개, 같은 묶음과 순서.
 * 툴팁(hint)은 딸깍넷_아이콘.xlsx 의 보조 설명을 화면 문구 방식(해요체)으로 다듬었다.
 */
export const FEATURE_GROUPS: { title: string; items: Feature[] }[] = [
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


/** 기능을 눌렀을 때 할 일을 받는 쪽. 홈 기능 격자와 사이드바 새로 만들기 메뉴가 같이 쓴다 */
export interface FeatureHandlers {
  onOpenEditor: (kind: EditorKind) => void;
  onSearch: (query: string) => void;
  onOpenCardNews: () => void;
  onSoon: (label: string) => void;
}

export function runFeature(it: Feature, h: FeatureHandlers) {
  const a = it.action;
  if (a.type === "editor") h.onOpenEditor(a.kind);
  else if (a.type === "search") h.onSearch(a.query);
  else if (a.type === "cardnews") h.onOpenCardNews();
  else h.onSoon(it.label);
}
