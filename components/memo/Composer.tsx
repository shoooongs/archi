'use client';

import { useRef, useState, type RefObject } from 'react';
import { useAutoResize, useCaretRestore } from '@/hooks/useTextareaHelpers';
import { SendIcon } from '@/components/ui/icons';

interface ComposerProps {
  onSend: (text: string) => void;
  /** 입력하는 동안 iOS가 타임라인을 멋대로 스크롤하지 못하게 잡아 둘 대상 */
  scrollRef: RefObject<HTMLDivElement | null>;
}

/** 화면 아래 고정 입력창. Enter는 줄바꿈, 등록은 버튼으로만. */
export default function Composer({ onSend, scrollRef }: ComposerProps) {
  const [draft, setDraft]   = useState('');
  const [pushed, setPushed] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useAutoResize(inputRef, draft);
  const rememberCaret = useCaretRestore(inputRef, draft);
  const hasContent = draft.trim().length > 0;

  function handleChange(el: HTMLTextAreaElement) {
    const sc = scrollRef.current;
    const top = sc?.scrollTop;
    rememberCaret(el);
    setDraft(el.value);
    if (sc && top !== undefined) {
      sc.scrollTop = top;
      requestAnimationFrame(() => { sc.scrollTop = top; });
    }
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
    // 등록 피드백: 입력 카드가 살짝 눌렸다 돌아온다
    setPushed(true);
    setTimeout(() => setPushed(false), 120);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div
      className="flex-shrink-0 pt-2"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.75rem)' }}
    >
      <div className="max-w-2xl mx-auto px-4">
        <div
          className={[
            'flex items-end gap-3 px-4 py-3 rounded-2xl border backdrop-blur-2xl transition-transform',
            pushed ? 'duration-75 translate-y-[3px] scale-[0.978]' : 'duration-100',
            'bg-white/90 border-white/35 shadow-[0_2px_12px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.6)]',
            'dark:bg-neutral-900/85 dark:border-white/40 dark:shadow-[0_2px_16px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.12)]',
          ].join(' ')}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(e) => handleChange(e.target)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { setDraft(''); e.currentTarget.blur(); }
            }}
            placeholder="새로운 생각 적기..."
            spellCheck={false}
            autoComplete="off"
            className="flex-1 resize-none overflow-hidden bg-transparent outline-none leading-relaxed min-h-[1.5rem] text-black/80 placeholder:text-black/30 dark:text-white/85 dark:placeholder:text-white/28"
          />
          <button
            type="button"
            // 터치에서 click을 기다리면 키보드가 먼저 닫히면서 탭이 씹히는 걸 막는다
            onTouchEnd={(e) => { e.preventDefault(); send(); }}
            onClick={send}
            disabled={!hasContent}
            aria-label="등록"
            className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-opacity duration-150 bg-black/[0.08] text-black/70 active:bg-black/15 disabled:opacity-25 dark:bg-white/15 dark:text-white/80 dark:active:bg-white/30"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
