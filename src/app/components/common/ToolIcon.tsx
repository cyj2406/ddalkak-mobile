import { createElement, type ReactElement } from "react";

/**
 * 기능 아이콘(선 아이콘, 2026-12-03). 사이드바 "최근" 목록과 내 작업에서 작업 종류를 나타낸다.
 * 규칙(바꾸지 않는다):
 *   viewBox 0 0 24 24, fill none, stroke currentColor, 선 굵기 1.5, 끝과 꺾임은 둥글게
 *   색은 CSS color 로만 준다(이 컴포넌트는 색을 정하지 않는다). 기본 크기 20px
 * 아래 문자열은 받은 원본 그대로다. 좌표와 속성 값을 고치거나 줄이지 않는다.
 * 화면에 그릴 때만 태그를 React 요소로 바꾼다(문자열은 건드리지 않음).
 */
export const TOOL_ICON_PATHS = {
  'pptx': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9.5 16V8h3a2.25 2.25 0 0 1 0 4.5H9.5"/>',
  'hwp': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8.5 6.25h2"/><path d="M7 8.5h5"/><circle cx="9.5" cy="12" r="1.25"/><path d="M15 6v8M15 10.25h2"/><path d="M8 15.75v2h8.5"/>',
  'docx': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7.5 8 2 8 2.5-5.5 2.5 5.5 2-8"/>',
  'xlsx': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8.5 8 7 8M15.5 8l-7 8"/>',
  'pdf': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M5.25 15V9h1.25a1.5 1.5 0 0 1 0 3H5.25"/><path d="M10.625 9h0.75a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H10.625Z"/><path d="M18.75 9H16v6M16 12h2"/>',
  'ppt-translate': '<path d="M3 5h5.5c0 3.5-1.75 6-5 7.5"/><path d="M11.5 3v9.5M11.5 7.5h2"/><path d="m22 22-5-10-5 10M14 18h6"/>',
  'image': '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'card-news': '<rect x="8" y="2" width="14" height="14" rx="2"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="12.5" cy="6.5" r="1.5"/><path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/>',
  'detail-page': '<rect x="4" y="8" width="16" height="13" rx="2.5"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>',
  'video': '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9M12.4 3.4l3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  'web-slide': '<path d="M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4"/>',
  'landing-page': '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  'photo': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M5.25 15V9h1.25a1.5 1.5 0 0 1 0 3H5.25"/><path d="M13.375 9H12A1.375 1.5 0 0 0 12 12A1.375 1.5 0 0 1 12 15H10.625"/><path d="M16 9h0.75a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H16Z"/>',
  'color': '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7Z"/>',
  'illustration': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7.5 16 2.75-8 2.75 8M8.6 13h3.3M16.5 8v8"/>',
  'layout': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M5.75 9v6"/><path d="M8.75 15V9l3.25 6V9"/><path d="M15 9h1.25a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H15Z"/>',
  'ui-design': '<path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063Z"/>',
  'audio': '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  'chat': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
} as const;

export type ToolIconId = keyof typeof TOOL_ICON_PATHS;

/** 원본 문자열의 <tag a="v"/> 를 React 요소로. 속성 값은 문자열 그대로 넘긴다 */
function toElements(src: string): ReactElement[] {
  const out: ReactElement[] = [];
  const tagRe = /<(\w+)([^>]*?)\/>/g;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(src))) {
    const props: Record<string, string | number> = { key: out.length };
    for (const [, name, value] of m[2].matchAll(/([\w-]+)="([^"]*)"/g)) props[name] = value;
    out.push(createElement(m[1], props));
  }
  return out;
}

const ELEMENTS = Object.fromEntries(
  (Object.keys(TOOL_ICON_PATHS) as ToolIconId[]).map((id) => [id, toElements(TOOL_ICON_PATHS[id])]),
) as Record<ToolIconId, ReactElement[]>;

export function ToolIcon({ id, size = 20, className }: { id: ToolIconId; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={className}
      style={{ display: "block", flexShrink: 0 }}
    >
      {ELEMENTS[id]}
    </svg>
  );
}

/** 회색 칸(32px, #f1f5f9, 모서리 8) 안의 ToolIcon 20px(#90A1B9). 내 작업 줄과 편집기 AI 결과 카드가 같이 쓴다 */
export function ToolIconTile({ id }: { id: ToolIconId }) {
  return (
    <span aria-hidden className="size-8 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "#f1f5f9", color: "#90A1B9" }}>
      <ToolIcon id={id} size={20} />
    </span>
  );
}

export default ToolIcon;
