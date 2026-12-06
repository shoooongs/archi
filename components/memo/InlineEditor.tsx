'use client';

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import type { MemoItem } from '@/lib/types';
import { useAutoResize, useCaretRestore } from '@/hooks/useTextareaHelpers';

interface InlineEditorProps {
  memo: MemoItem;
  onSave: (title: string, text: string) => void;
  onClose: () => void;
}

/**
 * 타임라인에서 메모를 탭하면 그 자리에서 열리는 편집기.
 * 바깥을 누르면(blur) 저장, Esc는 저장 없이 닫기, 제목에서 Enter는 본문으로 이동.
 */
export default function InlineEditor({ memo, onSave, onClose }: InlineEditorProps) {
  const [title, setTitle] = useState(memo.title ?? '');
  const [body,  setBody]  = useState(memo.text);
  const bodyRef   = useRef<HTMLTextAreaElement>(null);
  const cancelled = useRef(false);

  useAutoResize(bodyRef, body);
  const rememberCaret = useCaretRestore(bodyRef, body);

  // 열리면 본문 끝에 커서
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  function cancel() {
    cancelled.current = true;
    onClose();
  }

  function handleBlur(e: FocusEvent<HTMLDivElement>) {
    // 제목 ↔ 본문 사이 이동은 무시
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    if (cancelled.current) return;
    if (body.trim()) onSave(title.trim(), body.trim());
    onClose();
  }

  function handleTitleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    if (e.key === 'Enter')  { e.preventDefault(); bodyRef.current?.focus(); }
  }

  return (
    <div data-inline-editor onBlur={handleBlur} className="flex flex-col gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleTitleKey}
        placeholder="제목을 입력하면 Published에 올라가요"
        spellCheck={false}
        autoComplete="off"
        className="w-full bg-transparent outline-none font-semibold leading-snug text-black/90 placeholder:text-black/20 dark:text-white/90 dark:placeholder:text-white/25"
      />
      <div className="border-t border-black/10 dark:border-white/15" />
      <textarea
        ref={bodyRef}
        rows={1}
        value={body}
        onChange={(e) => { rememberCaret(e.target); setBody(e.target.value); }}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); cancel(); } }}
        spellCheck={false}
        autoComplete="off"
        className="w-full resize-none overflow-hidden bg-transparent outline-none leading-relaxed text-black/70 dark:text-white/75"
      />
    </div>
  );
}
