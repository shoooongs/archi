import type { MemoItem } from './types';
import { statusAfterEdit } from './memos';

const DRAFT_KEY = 'archi-draft-v1';

/** 집중 에디터에서 쓰는 중인 글. 에디터는 한 번에 하나만 열리니까 임시본도 하나면 된다. */
interface Draft {
  id: string;
  title: string;
  html: string;
}

export function writeDraft(draft: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 저장 공간이 꽉 차도 글쓰기는 막지 않는다
  }
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

/** 지난번에 저장하지 못하고 꺼졌다면, 남아 있는 임시본을 원본 메모에 합친다. */
export function applyDraft(memos: MemoItem[]): MemoItem[] {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as Draft | null;
    if (!draft || !draft.html) return memos;
    const title = draft.title.trim();
    return memos.map((m) => (m.id === draft.id
      ? { ...m, title: title || null, text: draft.html, status: statusAfterEdit(m.status, title) }
      : m));
  } catch {
    return memos;
  }
}
