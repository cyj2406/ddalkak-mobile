import type { ToolIconId } from "@/app/components/common/ToolIcon";

/**
 * 작업 종류 분류표(2026-12-03). 사이드바 "최근" 목록과 내 작업이 같은 표를 쓴다.
 * 파일이든 대화든 "어떤 기능으로 만든 건지"로 나눈다: 홈 기능 17개 + 오디오(아직 홈에 없는 추가 기능) + 일반 대화.
 * 이름과 묶음은 홈 기능 격자(featureCatalog)와 같다. 아이콘은 ToolIcon id(20px 회색 선 아이콘, common/ToolIcon.tsx).
 * 추가 기능은 가장 가까운 기능의 종류를 물려받는다(아래 classifyChat 참고, docs/design-system.md).
 */
export type WorkGroup = "오피스 스위트" | "콘텐츠 제작" | "디자인 스튜디오" | "그 외";
export interface WorkKind { label: string; group: WorkGroup; icon: ToolIconId }

export const WORK_KINDS = {
  pptx: { label: "PPTX", group: "오피스 스위트", icon: "pptx" },
  hwp: { label: "HWP", group: "오피스 스위트", icon: "hwp" },
  docx: { label: "DOCX", group: "오피스 스위트", icon: "docx" },
  xlsx: { label: "XLSX", group: "오피스 스위트", icon: "xlsx" },
  pdfForm: { label: "PDF 서식", group: "오피스 스위트", icon: "pdf" },
  pptReview: { label: "PPT 검수·번역", group: "오피스 스위트", icon: "ppt-translate" },
  image: { label: "이미지", group: "콘텐츠 제작", icon: "image" },
  cardnews: { label: "카드뉴스", group: "콘텐츠 제작", icon: "card-news" },
  detailPage: { label: "상세페이지", group: "콘텐츠 제작", icon: "detail-page" },
  video: { label: "영상", group: "콘텐츠 제작", icon: "video" },
  webSlide: { label: "웹 슬라이드", group: "콘텐츠 제작", icon: "web-slide" },
  landingPage: { label: "랜딩페이지", group: "콘텐츠 제작", icon: "landing-page" },
  audio: { label: "오디오", group: "콘텐츠 제작", icon: "audio" },
  photo: { label: "Photo", group: "디자인 스튜디오", icon: "photo" },
  color: { label: "Color", group: "디자인 스튜디오", icon: "color" },
  illustration: { label: "Illustration", group: "디자인 스튜디오", icon: "illustration" },
  layout: { label: "Layout", group: "디자인 스튜디오", icon: "layout" },
  uiDesign: { label: "UI Design", group: "디자인 스튜디오", icon: "ui-design" },
  chat: { label: "대화", group: "그 외", icon: "chat" },
} satisfies Record<string, WorkKind>;
export type WorkKindId = keyof typeof WORK_KINDS;

/** 정렬 순서 = 홈 격자 순서(오디오는 콘텐츠 제작 끝), 일반 대화는 맨 뒤 */
export const WORK_KIND_ORDER = Object.keys(WORK_KINDS) as WorkKindId[];

/** 편집기 파일 종류(EditorAppId) → 작업 종류. 이미지 편집기 파일은 Photo: 파일에 진입점(홈 이미지인지 Photo 인지)이 저장되지 않아서. 진입점을 저장하게 되면 그 값을 따른다 */
const EDITOR_TO_KIND: Record<string, WorkKindId> = {
  ppt: "pptx", hangul: "hwp", word: "docx", excel: "xlsx", pdf: "pdfForm", video: "video", image: "photo", uidesign: "uiDesign",
};

/**
 * 대화가 어떤 기능으로 시작했는지. 실제 서비스는 대화를 시작한 기능을 저장해 두고 그걸 쓴다.
 * 이 시안의 목업 대화에는 그 값이 없어서 제목 낱말로 고른다. 추가 기능은 가까운 기능으로:
 * 숏폼, 슬라이드 영상 → 영상 / 업체 홍보, 행사 안내 페이지 → 랜딩페이지 / 서식 작성, 비자·체류 서류 → PDF 서식 /
 * 논문 → DOCX / 이미지형 발표자료 → 웹 슬라이드 / PPT 번역 → PPT 검수·번역 / 브로셔 → Layout / 배경음악, 팟캐스트 → 오디오
 */
const CHAT_RULES: [RegExp, WorkKindId][] = [
  [/검수|번역|맞춤법/, "pptReview"],
  [/카드뉴스/, "cardnews"],
  [/상세페이지|상품/, "detailPage"],
  [/랜딩|홍보 페이지|행사 안내/, "landingPage"],
  [/웹 발표|웹 슬라이드|이미지형 발표/, "webSlide"],
  [/PPT|발표/, "pptx"],
  [/영상|숏폼|릴스|유튜브/, "video"],
  [/배경음악|BGM|팟캐스트|오디오/, "audio"],
  [/브로셔|리플렛/, "layout"],
  [/엑셀|표 만들|가계부|지출/, "xlsx"],
  [/계약서|확인서|신청서|서식|비자|체류/, "pdfForm"],
  [/한글|공문/, "hwp"],
  [/소개서|보고서|제안서|논문|워드/, "docx"],
  [/로고|일러스트|캐릭터/, "illustration"],
  [/배너|포스터|썸네일|이미지/, "image"],
];
export function classifyChat(title: string): WorkKindId {
  return CHAT_RULES.find(([re]) => re.test(title))?.[1] ?? "chat";
}

/** 목록 한 줄의 작업 종류. kind 는 편집기 종류(hangul …) 또는 "chat" */
export function workKindOf(kind: string, name: string): WorkKindId {
  return kind === "chat" ? classifyChat(name) : EDITOR_TO_KIND[kind] ?? "docx";
}
