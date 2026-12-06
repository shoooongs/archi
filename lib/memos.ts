import type { MemoItem, MemoStatus, ViewId } from './types';

export const TRASH: ViewId = 'trash';
export const ALL: ViewId   = 'all';

/** 지금 보고 있는 화면(모든 메모·폴더·휴지통)에 보여 줄 메모 */
export function filterMemos(memos: MemoItem[], view: ViewId, hideOff: boolean): MemoItem[] {
  return memos.filter((m) => {
    if (view === TRASH) return m.isDeleted;
    if (m.isDeleted) return false;
    if (hideOff && m.status === 'OFF') return false;
    return view === ALL || m.folderId === view;
  });
}

/** 제목이 있으면 PUBLISH, 없으면 DUMP. OFF는 사용자가 되살릴 때까지 유지. */
export function statusAfterEdit(current: MemoStatus, title: string): MemoStatus {
  if (current === 'OFF') return 'OFF';
  return title ? 'PUBLISH' : 'DUMP';
}

/** 집중 에디터로 열어야 하는 메모인가 (발행 글이거나 서식이 들어간 본문) */
export function opensInEditor(memo: MemoItem): boolean {
  return memo.status === 'PUBLISH' || memo.text.includes('<');
}
