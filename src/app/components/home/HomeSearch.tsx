import { useEffect, useRef, useState } from "react";
import { color, f, featureCatalogWidth, motion, shadow, typography } from "@/app/styleTokens";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/app/components/ui/tooltip";
import RequestHelperHint from "@/app/components/onboarding/RequestHelperHint";
import { useOnboardingState } from "@/app/components/onboarding/onboardingStore";

const PLACEHOLDER_DESKTOP = "어떤 작업이 필요한가요? 예: 행사 안내문, 카페 홍보 이미지";
// 모바일은 검색창 안에 도우미 원형 버튼(44px)이 같이 들어가서(2026-12-03) 입력칸이 좁다. 잘리지 않는 짧은 문구로.
const PLACEHOLDER_MOBILE = "무엇을 만들까요?";

/** HomeSearch 안에서만 쓰는 최소 미디어쿼리 훅 — App.tsx의 useIsTabletUp과 같은 768px
 *  기준이지만, 훅 하나 재사용하려고 App.tsx 내부 함수를 export하지 않고 여기서 짧게 둔다. */
function useIsTabletUp() {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches);
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const onChange = () => setMatch(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return match;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * 요청 작성 도우미 아이콘(2026-12-03): 말풍선 안 작은 반짝임. 반짝이(Sparkles)만 쓰면 서비스 안의
 * "AI로 채우기", "AI에게 부탁하기"와 같은 뜻으로 읽혀서, 질문에 답하며 대화로 정리해 준다는 뜻을 말풍선으로 더했다.
 * 말풍선 선은 lucide message-circle 과 같은 모양과 굵기(2px)라 다른 lucide 아이콘과 어울린다.
 */
function HelperIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      <path d="M12 7.6 13.1 10.9 16.4 12 13.1 13.1 12 16.4 10.9 13.1 7.6 12 10.9 10.9Z" fill="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** "요청 작성 도우미" 버튼 전용 연한 브랜드 톤 — 새 색을 만들지 않고 기존 코드에 이미
 *  있던 라이트 블루 조합을 그대로 확장한다: 기본 배경은 color.surface.accent(#eff6ff),
 *  테두리는 RequestHelpScreen.tsx의 안내 배너가 쓰던 #bfdbfe. 호버·pressed는 같은
 *  블루 계열에서 한 단계씩 더 진한 톤으로 옮겨간다(임의 색상 추가가 아니라 같은 스케일
 *  재사용 — surface.accent가 이미 이 스케일의 가장 옅은 단계다). */
const HELPER_CTA_TONE = {
  bg: color.surface.accent,
  border: "#bfdbfe",
  hoverBg: "#dbeafe",
  hoverBorder: "#93c5fd",
  pressedBg: "#bfdbfe",
  pressedBorder: color.brand,
};

/**
 * 홈 검색창 + 요청 작성 도우미 버튼.
 *
 * 도우미는 2026-12-03부터 검색창 "안"(검색 버튼 왼쪽)에 있다. 예전 위 줄("무엇부터 쓸지 막막하다면" + 버튼)을
 * 없애 홈 첫 화면의 세로 공간을 아꼈고, 막막한 사람은 RequestHelperHint 가 따로 짚어 준다. 검색은 한 줄 입력이고,
 * Enter 또는 원형 버튼을 누르면 홈에 결과를 깔지 않고 onSearch 로 상위에 알려
 * 별도 검색 결과 화면을 연다.
 */
export default function HomeSearch({
  onSearch,
  onHelp,
  autoFocusHelper,
  onAutoFocusHelperHandled,
}: {
  onSearch: (query: string) => void;
  onHelp: () => void;
  /** true면 마운트 시 도우미 버튼에 포커스를 되돌린다 — "요청 작성 도움받기"를 취소하고
   *  홈으로 돌아왔을 때만 켜진다(처음 홈에 들어올 때는 자동 포커스하지 않는다). */
  autoFocusHelper?: boolean;
  onAutoFocusHelperHandled?: () => void;
}) {
  const [query, setQuery] = useState("");
  const isTabletUp = useIsTabletUp();
  const reduceMotion = usePrefersReducedMotion();
  const [helperHovered, setHelperHovered] = useState(false);
  const [helperPressed, setHelperPressed] = useState(false);
  const helperBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // 온보딩 1단계 동안만 예시가 타이핑되는 placeholder(값은 넣지 않는다)
  const { typingPlaceholder } = useOnboardingState();

  useEffect(() => {
    if (autoFocusHelper) {
      helperBtnRef.current?.focus();
      onAutoFocusHelperHandled?.();
    }
    // 화면이 새로 마운트될 때(홈에 돌아왔을 때)만 한 번 확인하면 된다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = () => {
    const q = query.trim();
    if (q) onSearch(q);
  };

  const helperTone = helperPressed
    ? { bg: HELPER_CTA_TONE.pressedBg, border: HELPER_CTA_TONE.pressedBorder }
    : helperHovered
    ? { bg: HELPER_CTA_TONE.hoverBg, border: HELPER_CTA_TONE.hoverBorder }
    : { bg: HELPER_CTA_TONE.bg, border: HELPER_CTA_TONE.border };

  // 입력칸이 비어 있는 넓은 화면에서만 이름을 같이 보여 준다(2026-12-03). 글자를 치기 시작하면 아이콘만 남겨
  // 입력 공간을 돌려준다. 모바일은 처음부터 아이콘만(검색 버튼과 나란히 들어갈 폭이 없다).
  const helperExpanded = isTabletUp && !query;

  return (
    <section aria-label="시작하기" className="w-full mx-auto flex flex-col items-center" style={{ maxWidth: featureCatalogWidth }}>
      {/* relative — 요청 도우미 힌트(RequestHelperHint)가 이 묶음 아래에 겹쳐 뜬다 */}
      <div className="relative w-full">
      <div
        data-onboarding="search"
        className="field-pill flex items-center gap-2 md:gap-3 rounded-full w-full"
        // 오른쪽 안쪽 여백을 버튼의 위아래 여백(컨테이너 높이 78 - 버튼 48 = 30, 위아래 15씩)과
        // 비슷하게 맞춘다. 요청 작성 도우미가 검색창 안으로 들어오면서(2026-12-03) 아이콘·입력·도우미·검색
        // 사이를 gap-3(12px)로 좁혔다(기획 사이트와 같은 값). 모바일은 입력칸 폭을 지키려고 gap 8, 좌우 여백 20/14.
        style={{ background: "#fff", border: "1px solid #e4e8ff", height: 78, padding: isTabletUp ? "0 16px 0 26px" : "0 14px 0 20px", boxShadow: shadow.cardEmphasis /* 2026-12-03 "0 8px 28px rgba(79,123,255,.1)"에서 낮춤: 시선이 아래 편집기 격자로 내려가게 */ }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="shrink-0">
          <circle cx="11" cy="11" r="7" />
          <path d="m20.5 20.5-4.7-4.7" />
        </svg>
        <input
          ref={inputRef}
          data-onboarding="search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          aria-label="만들 작업 입력"
          placeholder={typingPlaceholder ?? (isTabletUp ? PLACEHOLDER_DESKTOP : PLACEHOLDER_MOBILE)}
          // placeholder 색 — muted(#9ca3af, 2.54:1)는 흰 배경에서 대비가 너무 낮아 여기서는
          // secondary(#64748b, 4.76:1)를 쓴다(다른 화면의 placeholder 관례와 다르지만,
          // 이 검색창은 실제로 눈에 잘 띄어야 하는 홈의 1차 진입점이라 가독성을 우선한다).
          className="field-inline flex-1 min-w-0 outline-none bg-transparent placeholder:text-[#64748b]"
          style={{ ...f, fontWeight: 400, fontSize: 16, lineHeight: "24px", color: "#0a0a0a", padding: "9px 0", border: 0 }}
        />
        {/* 요청 작성 도우미(2026-12-03, 검색창 위 줄에서 안으로 옮김) — 기획 사이트의 44px 원형 버튼과 같은 톤.
            비어 있을 때는 이름까지 보이는 알약형, 입력이 생기면 원형 아이콘으로 줄어든다(이름 칸 max-width 전환).
            이름은 접혀도 aria-label 로 남고, 한 줄 설명은 툴팁으로 준다. */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              ref={helperBtnRef}
              type="button"
              onClick={onHelp}
              aria-label="요청 작성 도우미"
              data-onboarding="helper-button"
              onMouseEnter={() => setHelperHovered(true)}
              onMouseLeave={() => { setHelperHovered(false); setHelperPressed(false); }}
              onMouseDown={() => setHelperPressed(true)}
              onMouseUp={() => setHelperPressed(false)}
              className="shrink-0 inline-flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4f7bff]"
              style={{
                ...f,
                height: 44,
                minWidth: 44,
                padding: helperExpanded ? "0 16px 0 13px" : 0,
                background: helperTone.bg,
                border: `1px solid ${helperTone.border}`,
                color: color.brand,
                cursor: "pointer",
                transition: reduceMotion ? undefined : `background-color ${motion.fast}, border-color ${motion.fast}, padding ${motion.fast}`,
              }}
            >
              <HelperIcon />
              <span
                aria-hidden
                className="overflow-hidden whitespace-nowrap"
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  lineHeight: "20px",
                  letterSpacing: "-0.2px",
                  maxWidth: helperExpanded ? 140 : 0,
                  marginLeft: helperExpanded ? 6 : 0,
                  opacity: helperExpanded ? 1 : 0,
                  transition: reduceMotion ? undefined : `max-width ${motion.fast}, margin-left ${motion.fast}, opacity ${motion.fast}`,
                }}
              >
                요청 작성 도우미
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" align="center" sideOffset={8} collisionPadding={8}>
            몇 가지 질문에 답하면 요청 내용을 정리해 드려요.
          </TooltipContent>
        </Tooltip>
        {/* 텍스트 버튼(2026-09-18, 원형 화살표 아이콘에서 변경) — 높이·브랜드 색은 그대로
            48px/#4f7bff다. 처음엔 좌우 18px 패딩만 줬더니 "검색" 두 글자 폭 탓에 거의
            원형으로 보여서, 높이의 약 1.6배(76px)를 minWidth로 못박아 가로로 여유
            있는 알약형을 보장한다(텍스트가 그보다 넓어지면 자연스럽게 더 늘어난다).
            모바일은 입력 공간을 덜 뺏도록 패딩·최소폭을 살짝 줄인다(약 1.4배, 그래도
            원형과는 뚜렷이 다른 알약형). shrink-0 + whitespace-nowrap으로 좁은
            화면에서도 줄어들거나 줄바꿈되지 않는다 — input이 flex-1 min-w-0라 남는
            폭을 그쪽이 먼저 내준다. */}
        <button
          type="button"
          onClick={submit}
          className="rounded-full shrink-0 whitespace-nowrap flex items-center justify-center bg-[#4f7bff] hover:bg-[#3d68e8] transition-colors"
          style={{
            ...typography.button,
            height: 48,
            minWidth: isTabletUp ? 76 : 66,
            padding: isTabletUp ? "0 22px" : "0 16px",
            border: 0,
            color: "#fff",
          }}
        >
          검색
        </button>
      </div>
      <RequestHelperHint inputRef={inputRef} anchorRef={helperBtnRef} query={query} onHelp={onHelp} />
      </div>
    </section>
  );
}
