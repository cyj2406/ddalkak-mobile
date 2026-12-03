import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, MoreHorizontal, Folder, Pin, Search } from "lucide-react";

import { Button } from "@/app/components/common/Button";
import { readRecentEditorFiles, FILES_EVENT, renameEditorFile, deleteEditorFile, renameChat, hideChat, type RecentEditorFile } from "@/app/state/recentEditorFiles";
import { color, f } from "@/app/styleTokens";
import { FEATURE_GROUPS } from "@/app/components/home/featureCatalog";
import { WORK_KINDS, WORK_KIND_ORDER, workKindOf, type WorkKindId } from "@/app/data/workKinds";
import { ToolIcon } from "@/app/components/common/ToolIcon";
import { WorkItemMenu } from "@/app/components/common/WorkItemMenu";

/**
 * 내 작업(2026-11-20 다시 정리, 사용자 "보기 어렵다, 필터도 어떻게 할지 모르겠다"). Google Drive 목록 보기 · Canva 프로젝트 참고.
 *  - 편집기 파일과 AI 대화를 한 목록에(사이드바 "최근"의 전체 버전). 예전엔 대화만 있었다
 *  - 줄 = [종류 아이콘 + 이름 | 종류(회색 글자) | 마지막 수정(2시간 전 · 어제 · 7월 22일)]. 색깔 뱃지는 뺐다
 *  - 2026-12-03: 파일과 대화를 어떤 기능으로 만든 건지로 나눈다(data/workKinds.ts, 사이드바 "최근"과 같은 분류표와 아이콘).
 *    거르기는 목록 안 "종류 ▾" 칸 제목 하나(엑셀 자동 필터, Notion 칸 머리 필터 방식). 메뉴 하나에서 묶음(오피스 스위트 …) 전체나 종류(DOCX …)를 고른다.
 *    목록 위에는 검색창만. 같은 날 칩 + 종류 알약으로 했다가 "복잡해 보인다"로 바꿨다. 모바일은 칸 머리가 숨어 검색창 아래 종류 · 정렬 알약
 *  - 고정(📌) = "사이드바 바로가기" 한 가지 뜻(2026-11-20 정리). 사이드바와 같은 목록(localStorage ddalkkak.sidebarPins), 파일만, 최대 5개
 *    내 작업 순서는 바꾸지 않는다(정렬은 고른 기준 그대로), 이름 옆 📌만. 버튼은 줄에 마우스를 올렸을 때만
 */
const kindOf = (r: { kind: string; name: string; orig: string }): WorkKindId => workKindOf(r.kind, r.kind === "chat" ? r.orig : r.name);
const kindLabel = (r: { kind: string; name: string; orig: string }) => WORK_KINDS[kindOf(r)].label;
/** 거르기 값: "" = 모든 종류, "g:오피스 스위트" = 묶음 전체, 그 밖 = 종류 하나 */
type Filter = "" | `g:${string}` | WorkKindId;
const GROUP_TITLES = FEATURE_GROUPS.map((g) => g.title);
const matches = (k: WorkKindId, fl: Filter) => !fl || (fl.startsWith("g:") ? WORK_KINDS[k].group === fl.slice(2) : k === fl);
const filterLabel = (fl: Filter) => (!fl ? "종류" : fl.startsWith("g:") ? fl.slice(2) : WORK_KINDS[fl as WorkKindId].label);
type Sort = "updated" | "name";
const PIN_KEY = "ddalkkak.sidebarPins";
export const PINS_EVENT = "ddk-pins-changed";

export interface ChatItem { title: string; date: string; /** 이름을 바꿨으면 처음 이름(덮어쓰기 열쇠) */ orig?: string }
type Row = { key: string; name: string; orig: string; kind: string; at: number; file?: RecentEditorFile };

/** "2026. 7. 22." → 시각 */
const parseDot = (s: string) => { const m = s.match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : 0; };
const ago = (ts: number) => {
  if (!ts) return "";
  const s = (Date.now() - ts) / 1000;
  const d = new Date(ts), now = new Date();
  if (s < 60) return "방금";
  if (s < 3600) return `${Math.floor(s / 60)}분 전`;
  if (d.toDateString() === now.toDateString()) return `${Math.floor(s / 3600)}시간 전`;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "어제";
  return d.getFullYear() === now.getFullYear() ? `${d.getMonth() + 1}월 ${d.getDate()}일` : `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
};
const readPins = (): string[] => { try { return JSON.parse(localStorage.getItem(PIN_KEY) ?? "[]") as string[]; } catch { return []; } };

export function MyWorkScreen({ chats, onOpenFile, onGoHome }: { chats: ChatItem[]; onOpenFile: (rf: RecentEditorFile) => void; onGoHome: () => void }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("");
  const [sort, setSort] = useState<Sort>("updated");
  const [pins, setPins] = useState<string[]>(readPins);
  useEffect(() => { const on = () => setPins(readPins()); window.addEventListener(PINS_EVENT, on); return () => window.removeEventListener(PINS_EVENT, on); }, []);
  const togglePin = (key: string) => {
    const n = pins.includes(key) ? pins.filter((x) => x !== key) : [key, ...pins].slice(0, 5);
    setPins(n);
    try { localStorage.setItem(PIN_KEY, JSON.stringify(n)); } catch { /* 이번 세션만 */ }
    window.dispatchEvent(new Event(PINS_EVENT));
  };
  // 사이드바 ⋯에서 이름을 바꾸거나 지우면 다시 읽는다
  const [filesTick, setFilesTick] = useState(0);
  useEffect(() => { const on = () => setFilesTick((n) => n + 1); window.addEventListener(FILES_EVENT, on); return () => window.removeEventListener(FILES_EVENT, on); }, []);
  const all: Row[] = useMemo(() => [
    ...readRecentEditorFiles(200).map((rf) => ({ key: `${rf.kind}:${rf.id}`, name: rf.name, orig: rf.name, kind: rf.kind, at: rf.updatedAt, file: rf })),
    ...chats.map((c) => ({ key: `chat:${c.orig ?? c.title}`, name: c.title, orig: c.orig ?? c.title, kind: "chat", at: parseDot(c.date) })),
  ], [chats, filesTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = all
    .filter((r) => matches(kindOf(r), filter) && (!q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "ko") : b.at - a.at));
  // 종류별 개수(종류 메뉴). 0개인 종류는 메뉴에 넣지 않는다
  const counts = useMemo(() => { const m = new Map<WorkKindId, number>(); for (const r of all) { const k = kindOf(r); m.set(k, (m.get(k) ?? 0) + 1); } return m; }, [all]);

  return (
    <main className="flex-1 flex flex-col overflow-y-auto" style={{ ...f, scrollbarWidth: "none" }}>
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <div className="rounded-[14px] size-10 flex items-center justify-center shrink-0" style={{ background: color.surface.accent }}><Folder size={20} color={color.brand} strokeWidth={1.8} /></div>
        <span style={{ fontWeight: 700, fontSize: 22, color: "#0a0a0a", letterSpacing: "-0.6px" }}>내 작업</span>
      </div>

      {all.length === 0 ? (
        <div className="mx-4 mb-6 flex flex-col items-center justify-center gap-3 rounded-[20px] border border-[#e2e8f0] bg-white px-8 text-center" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <p style={{ fontWeight: 600, fontSize: 15, color: "#334155" }}>아직 만든 작업이 없어요. 홈에서 첫 작업을 만들어 보세요.</p>
          <Button variant="primary" size="md" onClick={onGoHome} style={{ marginTop: 4 }}>홈으로 가기</Button>
        </div>
      ) : (
        <div className="px-4 pb-8 flex flex-col gap-3">
          <label className="field-pill w-full flex items-center gap-2 h-10 px-3 rounded-xl bg-white border" style={{ borderColor: color.border.default }}>
            <Search size={16} color={color.text.secondary} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="파일이나 대화 이름 검색" aria-label="내 작업 검색" className="field-inline flex-1 min-w-0 bg-transparent outline-none placeholder:text-[#64748b]" style={{ fontSize: 14, color: color.text.primary }} />
          </label>
          {/* 종류 거르기와 정렬은 모든 화면 폭에서 검색창 아래 알약 두 개(2026-12-03 사용자 "칸 제목 필터는 너무 안 보임") */}
          <div className="flex items-center gap-2">
            <KindMenu filter={filter} counts={counts} onChange={setFilter} />
            <label className="relative shrink-0 h-8 flex items-center rounded-full bg-white border cursor-pointer" style={{ borderColor: color.border.default }}>
              <select aria-label="정렬" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field-inline h-full pl-3.5 pr-7 bg-transparent outline-none appearance-none cursor-pointer" style={{ ...f, fontSize: 13, fontWeight: 600, color: color.text.primary }}>
                <option value="updated">최근 수정순</option><option value="name">이름순</option>
              </select>
              <ChevronDown size={13} color="#64748b" className="absolute right-2.5 pointer-events-none" />
            </label>
          </div>

          <div className="bg-white rounded-[20px] border [&>*:last-child]:rounded-b-[20px]" style={{ borderColor: color.border.default }}>
            <div className="hidden sm:grid grid-cols-[1fr_120px_120px_72px] gap-x-3 items-center px-4 h-10" style={{ fontSize: 12, fontWeight: 600, color: color.text.secondary, borderBottom: "1px solid #f1f5f9" }}>
              <span>이름</span><span>종류</span><span>마지막 수정</span><span />
            </div>
            {rows.length === 0 ? (
              <p className="px-4 py-10 text-center" style={{ fontSize: 14, color: color.text.secondary }}>찾는 작업이 없어요.{filter && <> <button type="button" onClick={() => setFilter("")} className="underline underline-offset-4 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#4f7bff]" style={{ color: color.brand, fontWeight: 600 }}>모든 종류 보기</button></>}</p>
            ) : rows.map((r, i) => <WorkRow key={r.key} r={r} first={i === 0} pinned={pins.includes(r.key)} onOpen={() => r.file && onOpenFile(r.file)} onTogglePin={() => togglePin(r.key)} onUnpinOnDelete={() => pins.includes(r.key) && togglePin(r.key)} />)}
          </div>
        </div>
      )}
    </main>
  );
}

/**
 * 종류 거르기 메뉴(2026-12-03). 모든 화면 폭에서 검색창 아래 "종류 ▾" 알약(칸 제목 버튼은 잘 안 보여서 뺐다).
 * 거르는 중이면 알약이 고른 이름("DOCX ▾", "오피스 스위트 ▾")으로 바뀌고 검은 채움(칩 선택 모양).
 * 메뉴: 모든 종류 / 묶음 줄(누르면 묶음 전체, 개수) 아래 종류 줄(사이드바와 같은 선 아이콘, 개수). 0개인 종류와 빈 묶음은 뺀다.
 * 기능이 정해지지 않은 대화는 맨 아래 "대화" 한 줄
 */
function KindMenu({ filter, counts, onChange }: { filter: Filter; counts: Map<WorkKindId, number>; onChange: (fl: Filter) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", down, true); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); };
  }, [open]);
  const n = (k: WorkKindId) => counts.get(k) ?? 0;
  const sections = GROUP_TITLES
    .map((g) => ({ title: g, kinds: WORK_KIND_ORDER.filter((k) => WORK_KINDS[k].group === g && n(k) > 0) }))
    .filter((sec) => sec.kinds.length);
  const pick = (fl: Filter) => { onChange(fl); setOpen(false); };
  const row = "w-[calc(100%-12px)] mx-1.5 h-9 rounded-lg flex items-center gap-2.5 px-2 text-left hover:bg-[#f1f5f9] outline-none focus-visible:ring-2 focus-visible:ring-[#4f7bff]";
  const tail = (on: boolean) => (on ? <Check size={15} color={color.brand} aria-hidden /> : null);
  const kindRow = (k: WorkKindId, indent: boolean) => {
    const on = filter === k;
    return (
      <button key={k} type="button" role="menuitemradio" aria-checked={on} onClick={() => pick(k)} className={row} style={indent ? { paddingLeft: 20 } : undefined}>
        <span className="shrink-0" style={{ color: "#90A1B9" }}><ToolIcon id={WORK_KINDS[k].icon} size={20} /></span>
        <span className="flex-1 min-w-0 truncate" style={{ ...f, fontSize: 14, fontWeight: on ? 600 : 400, color: "#1e293b" }}>{WORK_KINDS[k].label}</span>
        {tail(on)}
      </button>
    );
  };
  const label = filterLabel(filter);
  return (
    <div ref={ref} className="relative shrink-0 justify-self-start">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
          className={`h-8 rounded-full inline-flex items-center gap-1 pl-4 pr-3 text-[13px] font-semibold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#4f7bff] ${filter ? "bg-foreground text-background" : "bg-background border border-border text-foreground"}`} style={f}>
          {label}<ChevronDown size={13} aria-hidden />
        </button>
      {open && (
        <div role="menu" aria-label="종류로 거르기" className="absolute left-0 top-full mt-1.5 z-30 w-[232px] bg-white rounded-xl py-1.5 overflow-y-auto" style={{ maxHeight: 480, boxShadow: "0px 8px 32px rgba(0,0,0,0.14)", border: "1px solid #e5e7eb" }}>
          <button type="button" role="menuitemradio" aria-checked={!filter} onClick={() => pick("")} className={row}>
            <span className="flex-1" style={{ ...f, fontSize: 14, fontWeight: !filter ? 600 : 500, color: "#1e293b" }}>모든 종류</span>
            {tail(!filter)}
          </button>
          {sections.map((sec) => {
            const g: Filter = `g:${sec.title}`;
            const on = filter === g;
            return (
              <div key={sec.title} role="group" aria-label={sec.title} style={{ borderTop: "1px solid #f1f5f9", marginTop: 6, paddingTop: 6 }}>
                <button type="button" role="menuitemradio" aria-checked={on} onClick={() => pick(g)} className={row}>
                  <span className="flex-1 min-w-0 truncate" style={{ ...f, fontSize: 13, fontWeight: 600, color: on ? color.text.primary : color.text.secondary }}>{sec.title}</span>
                  {tail(on)}
                </button>
                {sec.kinds.map((k) => kindRow(k, true))}
              </div>
            );
          })}
          {n("chat") > 0 && <div style={{ borderTop: "1px solid #f1f5f9", marginTop: 6, paddingTop: 6 }}>{kindRow("chat", false)}</div>}
        </div>
      )}
    </div>
  );
}

/** 줄 앞 아이콘: 사이드바 "최근"과 같은 ToolIcon(20px, #90A1B9)을 회색 칸(32px) 안에 */
function KindIcon({ id }: { id: WorkKindId }) {
  return <span aria-hidden className="size-8 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "#f1f5f9", color: "#90A1B9" }}><ToolIcon id={WORK_KINDS[id].icon} size={20} /></span>;
}

/**
 * 내 작업 한 줄(2026-11-20, 사이드바와 같은 ⋯ 메뉴). 오른쪽 [⋯][📌]는 마우스를 올렸을 때만, 고정한 파일은 이름 옆 📌로 표시.
 * ⋯ = 이름 바꾸기(이름 칸에서 바로) · 삭제(한 번 더 눌러 확인). 고정은 파일만.
 */
function WorkRow({ r, first, pinned, onOpen, onTogglePin, onUnpinOnDelete }: { r: Row; first: boolean; pinned: boolean; onOpen: () => void; onTogglePin: () => void; onUnpinOnDelete: () => void }) {
  const [menu, setMenu] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(r.name);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = () => { setMenu(false); setConfirmDel(false); };
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", down, true); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key); };
  }, [menu]);
  const commit = () => {
    setEditing(false);
    const n = draft.trim();
    if (!n || n === r.name) return;
    if (r.file) renameEditorFile(r.file, n); else renameChat(r.orig, n);
  };
  const remove = () => { setMenu(false); setConfirmDel(false); onUnpinOnDelete(); if (r.file) deleteEditorFile(r.file); else hideChat(r.orig); };
  const iconBtn = "size-8 rounded-md flex items-center justify-center hover:bg-black/[0.05] outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#4f7bff]";
  return (
    <div ref={ref} className="group relative grid grid-cols-[1fr_76px_72px] sm:grid-cols-[1fr_120px_120px_72px] gap-x-3 items-center px-4 h-14 hover:bg-[#f8fafc] transition-colors" style={{ borderTop: first ? undefined : "1px solid #f1f5f9" }}>
      {editing ? (
        <div className="min-w-0 flex items-center gap-3">
          <KindIcon id={kindOf(r)} />
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.currentTarget.select()} onBlur={commit}
            onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(r.name); setEditing(false); } }}
            aria-label="새 이름" className="field-inline flex-1 min-w-0 h-9 px-2 rounded-lg bg-white outline-none" style={{ fontSize: 14, fontWeight: 500, color: color.text.primary, border: `1px solid ${color.border.focus}` }} />
        </div>
      ) : (
        <button type="button" onClick={onOpen} disabled={!r.file} className="min-w-0 flex items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#4f7bff] rounded-md disabled:cursor-default" title={r.name}>
          <KindIcon id={kindOf(r)} />
          <span className="truncate" style={{ fontSize: 14, fontWeight: 500, color: color.text.primary }}>{r.name}</span>
          {pinned && <Pin size={13} color={color.text.secondary} className="shrink-0" aria-label="고정됨" />}
        </button>
      )}
      <span className="hidden sm:block truncate" style={{ fontSize: 13, color: color.text.secondary }}>{kindLabel(r)}</span>
      <span className="truncate" style={{ fontSize: 13, color: color.text.secondary }}>{ago(r.at)}</span>
      <div className={`flex items-center justify-end ${menu ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"}`}>
        <button type="button" aria-label={`${r.name} 더 보기`} title="더 보기" aria-expanded={menu} onClick={() => { setMenu((v) => !v); setConfirmDel(false); }} className={`${iconBtn} ${menu ? "bg-black/[0.05]" : ""}`}>
          <MoreHorizontal size={16} color="#64748b" />
        </button>
      </div>
      {menu && (
        <div role="menu" aria-label={`${r.name} 메뉴`} className="absolute right-4 top-full -mt-1 z-30 w-[184px] bg-white rounded-xl p-1.5" style={{ boxShadow: "0px 8px 32px rgba(0,0,0,0.14)", border: "1px solid #e5e7eb" }}>
          <WorkItemMenu pinned={pinned} onTogglePin={() => { setMenu(false); onTogglePin(); }} onRename={() => { setMenu(false); setDraft(r.name); setEditing(true); }}
            confirmDel={confirmDel} onDelete={() => (confirmDel ? remove() : setConfirmDel(true))} />
        </div>
      )}
    </div>
  );
}
