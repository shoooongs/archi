'use client';

import type { MemoItem } from '@/lib/types';
import { formatTimestamp, htmlToText } from '@/lib/text';
import { useSwipe } from '@/hooks/useSwipe';
import InlineEditor from './InlineEditor';

interface MemoRowProps {
  memo: MemoItem;
  isTrashView: boolean;
  isEditing: boolean;
  onTap: () => void;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onEditSave: (title: string, text: string) => void;
  onEditClose: () => void;
}

/**
 * 타임라인의 메모 한 줄.
 * 왼쪽으로 밀기: 끄기 → (OFF면) 휴지통 → (휴지통이면) 완전 삭제
 * 오른쪽으로 밀기: OFF 되살리기 / 휴지통에서 복구
 */
export default function MemoRow({
  memo, isTrashView, isEditing, onTap, onSwipeLeft, onSwipeRight, onEditSave, onEditClose,
}: MemoRowProps) {
  const isOff = memo.status === 'OFF';
  const { contentRef, leftRef, rightRef, handlers } = useSwipe({
    disabled: isEditing,
    canSwipeRight: isOff || isTrashView,
    onTap, onSwipeLeft, onSwipeRight,
  });

  const left  = isTrashView ? '복구하기' : '되살리기';
  const right = isTrashView
    ? { label: '완전 삭제', bg: 'bg-red-600' }
    : isOff
      ? { label: '휴지통', bg: 'bg-red-400' }
      : { label: '끄기', bg: 'bg-neutral-400' };
  const preview = htmlToText(memo.text);

  return (
    <div data-memo-row className="group relative overflow-hidden">
      <SwipePanel ref={leftRef} side="left" className="bg-emerald-500">{left}</SwipePanel>
      <SwipePanel ref={rightRef} side="right" className={right.bg}>{right.label}</SwipePanel>

      <div
        ref={contentRef}
        className={`px-5 py-4 will-change-transform ${isEditing ? '' : 'cursor-text'}`}
        style={{ touchAction: 'pan-y' }}
        onContextMenu={isEditing ? undefined : (e) => e.preventDefault()}
        {...handlers}
      >
        <div className={`transition-opacity duration-150 ${isOff ? 'opacity-30' : ''}`}>
          {isEditing ? (
            <InlineEditor memo={memo} onSave={onEditSave} onClose={onEditClose} />
          ) : (
            <>
              {memo.title && (
                <p className="font-semibold leading-snug tracking-(--tracking-title) line-clamp-2 text-black/90 dark:text-white/90">
                  {memo.title}
                </p>
              )}
              <p className={`leading-memo whitespace-pre-wrap break-words line-clamp-5 ${memo.title
                ? 'mt-1.5 text-black/55 dark:text-white/60'
                : 'text-black/75 dark:text-white/80'}`}
              >
                {preview}
              </p>
            </>
          )}
          <p className="mt-2 text-[0.75em] text-black/25 dark:text-white/35">
            {formatTimestamp(memo.createdAt)}
          </p>
        </div>
      </div>

      {/* 마지막 메모는 아래 선 없이 끝낸다 */}
      <div className="mx-5 h-px bg-black/[0.06] dark:bg-white/[0.08] group-last:hidden" />
    </div>
  );
}

function SwipePanel({ ref, side, className, children }: {
  ref: React.Ref<HTMLDivElement>;
  side: 'left' | 'right';
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={ref}
      className={`absolute inset-y-0 ${side === 'left' ? 'left-0 justify-start pl-5' : 'right-0 justify-end pr-5'} flex items-center overflow-hidden ${className}`}
      style={{ width: 0, opacity: 0 }}
    >
      <span className="text-[0.75em] tracking-wide select-none whitespace-nowrap text-white">{children}</span>
    </div>
  );
}
