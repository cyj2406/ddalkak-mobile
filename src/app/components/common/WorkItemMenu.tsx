import { Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { color, f } from "@/app/styleTokens";

/**
 * 작업 한 줄의 ⋯ 메뉴 항목(2026-12-03). 사이드바 "최근"과 내 작업이 같은 항목, 같은 순서를 쓴다:
 * 고정(고정 풀기) / 이름 바꾸기 / 구분선 / 삭제(한 번 더 눌러 확인).
 * 메뉴 상자(위치, 그림자)는 쓰는 쪽이 감싼다. 사이드바는 화면 위(portal), 내 작업은 줄 아래.
 */
export function WorkItemMenu({ pinned, onTogglePin, onRename, confirmDel, onDelete }: {
  pinned: boolean;
  onTogglePin: () => void;
  onRename: () => void;
  /** 삭제를 한 번 누른 상태 */
  confirmDel: boolean;
  /** 처음 누르면 확인 상태로, 확인 상태에서 누르면 지운다(쓰는 쪽이 confirmDel 로 가른다) */
  onDelete: () => void;
}) {
  const item = "w-full h-9 px-2.5 rounded-lg flex items-center gap-2 text-left hover:bg-[#f1f5f9] outline-none focus-visible:ring-2 focus-visible:ring-[#4f7bff]";
  return (
    <>
      <button type="button" role="menuitem" onClick={onTogglePin} className={item} style={{ ...f, fontSize: 14, fontWeight: 400, color: color.text.primary }}>
        {pinned ? <PinOff size={15} color="#64748b" /> : <Pin size={15} color="#64748b" />}{pinned ? "고정 풀기" : "고정"}
      </button>
      <button type="button" role="menuitem" onClick={onRename} className={item} style={{ ...f, fontSize: 14, fontWeight: 400, color: color.text.primary }}>
        <Pencil size={15} color="#64748b" />이름 바꾸기
      </button>
      <div role="separator" className="my-1.5 h-px mx-1" style={{ background: "#f1f5f9" }} />
      <button type="button" role="menuitem" onClick={onDelete} className={item} style={{ ...f, fontSize: 14, fontWeight: confirmDel ? 600 : 400, color: "#dc2626" }}>
        <Trash2 size={15} color="#dc2626" />{confirmDel ? "한 번 더 누르면 삭제돼요" : "삭제"}
      </button>
    </>
  );
}

export default WorkItemMenu;
