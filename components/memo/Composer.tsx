'use client';

import { useRef, useState, type RefObject } from 'react';
import { useAutoResize, useCaretRestore } from '@/hooks/useTextareaHelpers';
import { SendIcon } from '@/components/ui/icons';

const KEYBOARD_ANIM_MS = 350; // iOS 키보드가 올라오는 시간

interface ComposerProps {
  onSend: (text: string) => void;
  /** 입력하는 동안 iOS가 타임라인을 멋대로 스크롤하지 못하게 잡아 둘 대상 */
  scrollRef: RefObject<HTMLDivElement | null>;
}

/** 윈터 테마에서만: 입력창 윗면에 소복이 쌓인 눈 */
function SnowCap() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 22"
      preserveAspectRatio="none"
      className="hidden winter:block absolute -top-[12px] left-1 right-1 h-[22px] w-[calc(100%-0.5rem)] pointer-events-none drop-shadow-[0_1.5px_2px_rgba(0,10,40,0.4)]"
    >
      {/* 울퉁불퉁 쌓인 윗면 → 양 끝은 둥근 모서리를 타고 흘러내리고, 아래엔 녹아 맺힌 방울 몇 개 */}
      <path
        fill="#f4f8ff"
        d="M2 20 C1 13 6 9 16 8 C24 3 40 2 52 6 C64 1 84 0 98 5 C110 2 124 3 134 6
           C150 0 172 1 186 5 C198 2 214 2 226 6 C240 1 262 2 276 7 C290 7 299 12 298 20
           C294 15 289 13 282 13 C279 19 272 19 270 13 C246 12 222 13 198 12
           C195 16.5 188 16.5 186 12 C160 13 136 12 112 13 C109 18 102 18 100 13
           C78 12 56 13 34 12 C31 15.5 25 15.5 23 12.5 C14 13 6 15 2 20 Z"
      />
    </svg>
  );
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

  // 키보드가 올라오면 타임라인이 짧아지니, 맨 아래를 보고 있었다면 계속 최신 메모가 보이게
  function keepLatestVisible() {
    const sc = scrollRef.current;
    if (!sc || sc.scrollHeight - sc.scrollTop - sc.clientHeight > 80) return;
    setTimeout(() => { sc.scrollTop = sc.scrollHeight; }, KEYBOARD_ANIM_MS);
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
    // 평소엔 홈 인디케이터만큼 띄우고, 키보드가 열리면 키보드 바로 위에 붙인다
    <div className="flex-shrink-0 pt-2 pb-[max(env(safe-area-inset-bottom),0.75rem)] in-data-[keyboard=open]:pb-2">
      <div className="max-w-2xl mx-auto px-4">
        <div
          className={[
            'relative flex items-end gap-3 px-4 py-3 rounded-2xl border backdrop-blur-2xl transition-transform',
            pushed ? 'duration-75 translate-y-[3px] scale-[0.978]' : 'duration-100',
            'bg-white/90 border-white/35 shadow-[0_2px_12px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.6)]',
            'dark:bg-neutral-900/85 dark:border-white/40 dark:shadow-[0_2px_16px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.12)]',
            'winter:bg-[#152550]/85 winter:border-white/25 winter:shadow-[0_0_24px_rgba(180,205,255,0.12),inset_0_1px_0_rgba(255,255,255,0.15)]',
            // 키보드가 열리면 아래 여백이 8px뿐이라 24px 번지는 빛이 앱 화면 끝에서 잘려 줄처럼 보인다 → 그때만 빛을 끈다
            'winter:in-data-[keyboard=open]:shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]',
          ].join(' ')}
        >
          <SnowCap />
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            onChange={(e) => handleChange(e.target)}
            onFocus={keepLatestVisible}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { setDraft(''); e.currentTarget.blur(); }
            }}
            placeholder="새로운 생각 적기..."
            spellCheck={false}
            autoComplete="off"
            className="flex-1 resize-none overflow-hidden bg-transparent outline-none leading-memo min-h-[1.5rem] text-black/80 placeholder:text-black/30 dark:text-white/85 dark:placeholder:text-white/28"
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
