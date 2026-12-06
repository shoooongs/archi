'use client';

import type { MemoItem } from '@/lib/types';
import { formatTimestamp, stripHtml } from '@/lib/text';
import EmptyState from '@/components/ui/EmptyState';

/** 제목이 있는 메모(PUBLISH)만 모아 보는 목록. 탭하면 집중 에디터로 연다. */
export default function PublishedList({ memos, onOpen }: { memos: MemoItem[]; onOpen: (memo: MemoItem) => void }) {
  if (memos.length === 0) {
    return <EmptyState title="아직 Published 글이 없어요." hint="메모에 제목을 붙이면 여기에 모여요." />;
  }

  return (
    <>
      {memos.map((memo) => {
        const preview = stripHtml(memo.text);
        return (
          <button
            key={memo.id}
            type="button"
            onClick={() => onOpen(memo)}
            className="relative block w-full text-left px-5 py-4 transition-colors active:bg-black/[0.025] dark:active:bg-white/[0.04]"
          >
            <p className="font-semibold leading-snug tracking-tight line-clamp-2 text-black/90 dark:text-white/90">
              {memo.title}
            </p>
            {preview && (
              <p className="mt-1.5 leading-relaxed break-words line-clamp-5 text-black/55 dark:text-white/60">
                {preview}
              </p>
            )}
            <p className="mt-2 text-[0.75em] text-black/25 dark:text-white/35">{formatTimestamp(memo.createdAt)}</p>
            <span className="absolute bottom-0 inset-x-5 h-px bg-black/[0.06] dark:bg-white/[0.08]" />
          </button>
        );
      })}
    </>
  );
}
