'use client';

import { useEffect, useRef, useState } from 'react';
import type { MemoItem } from '@/lib/types';
import { textToHtml } from '@/lib/text';
import { useToast } from '@/hooks/useToast';
import { BackIcon } from '@/components/ui/icons';
import Toast from '@/components/ui/Toast';
import EditorToolbar from './EditorToolbar';
import ExportMenu from './ExportMenu';

const EXIT_MS = 270;

interface ZenEditorProps {
  memo: MemoItem;
  onClose: () => void;
  onSave: (title: string, html: string) => void;
}

/** 전체 화면 집중 에디터. 오른쪽에서 밀려 들어오고, 뒤로 가면 바뀐 내용을 저장하고 닫힌다. */
export default function ZenEditor({ memo, onClose, onSave }: ZenEditorProps) {
  const [title, setTitle]     = useState(memo.title ?? '');
  const [isDirty, setIsDirty] = useState(false);
  const [exiting, setExiting] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const saved     = useRef({ title: memo.title ?? '', html: textToHtml(memo.text) });
  const toast     = useToast();

  // contentEditable은 처음 한 번만 채우고, 그 뒤로는 브라우저가 관리하게 둔다
  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = saved.current.html || '<p><br></p>';
  }, []);

  const html = () => editorRef.current?.innerHTML ?? '';

  function checkDirty(nextTitle = title) {
    setIsDirty(html() !== saved.current.html || nextTitle !== saved.current.title);
  }

  function save() {
    const body = html();
    if (!body.replace(/<[^>]*>/g, '').trim()) return; // 빈 본문은 저장하지 않음
    onSave(title.trim(), body);
    saved.current = { title: title.trim(), html: body };
    setIsDirty(false);
  }

  function close() {
    if (isDirty) save();
    setExiting(true);
    setTimeout(onClose, EXIT_MS);
  }

  return (
    <div
      className={[
        'fixed inset-0 z-[80] flex flex-col overflow-hidden bg-[#fafaf8] dark:bg-neutral-950',
        exiting ? 'translate-x-full transition-transform duration-[270ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)]' : 'animate-slide-in',
      ].join(' ')}
    >
      <div className="flex-shrink-0 border-b border-black/[0.06] dark:border-white/[0.07]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="relative flex items-center justify-between px-3 py-1.5">
          <button
            onClick={close}
            className="flex items-center gap-1.5 p-2 rounded-xl text-sm transition-colors text-black/38 hover:text-black/65 hover:bg-black/6 dark:text-white/42 dark:hover:text-white/72 dark:hover:bg-white/8"
          >
            <BackIcon />
            <span>뒤로</span>
          </button>

          <span className={`absolute left-1/2 -translate-x-1/2 text-xs font-medium pointer-events-none transition-colors duration-300 ${isDirty
            ? 'text-amber-600/75 dark:text-amber-400/80'
            : 'text-emerald-600/70 dark:text-emerald-400/70'}`}
          >
            {isDirty ? '수정 중' : '저장됨'}
          </span>

          <div className="flex items-center gap-0.5">
            <ExportMenu read={() => ({ title: title.trim(), html: html() })} onDone={toast.show} />
            <button
              onClick={save}
              disabled={!isDirty}
              className="p-2 rounded-xl text-sm font-semibold transition-colors text-black/70 hover:text-black hover:bg-black/6 disabled:text-black/15 disabled:hover:bg-transparent disabled:cursor-not-allowed dark:text-white/80 dark:hover:text-white dark:hover:bg-white/8 dark:disabled:text-white/16"
            >
              저장
            </button>
          </div>
        </div>
      </div>

      <EditorToolbar editorRef={editorRef} onChange={() => checkDirty()} />

      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-2xl mx-auto px-5 pt-5 pb-16">
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); checkDirty(e.target.value); }}
            placeholder="제목"
            spellCheck={false}
            autoComplete="off"
            className="block w-full mb-4 bg-transparent outline-none font-bold tracking-tight text-[1.4em] leading-snug text-black/90 placeholder:text-black/14 dark:text-white/92 dark:placeholder:text-white/16"
          />
          <div className="mb-4 border-t border-black/[0.06] dark:border-white/[0.07]" />
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={() => checkDirty()}
            data-placeholder="내용을 입력하세요..."
            className="rich-editor leading-relaxed tracking-tight text-black/68 dark:text-white/72"
          />
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
