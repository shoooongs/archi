'use client';

import { useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import type { MemoItem, ViewId } from '@/lib/types';
import { ALL, TRASH, filterMemos, opensInEditor, statusAfterEdit } from '@/lib/memos';
import { useTimelineScroll } from '@/hooks/useTimelineScroll';
import Header from '@/components/Header';
import Sidebar from '@/components/sidebar/Sidebar';
import ZenEditor from '@/components/editor/ZenEditor';
import MemoRow from '@/components/memo/MemoRow';
import Composer from '@/components/memo/Composer';
import PublishedList from '@/components/memo/PublishedList';
import EmptyState from '@/components/ui/EmptyState';

type Panel = 'timeline' | 'published';

const SLIDE = 'transform 0.32s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

/** 메인 화면: 헤더 + (타임라인 | Published) 슬라이드 + 입력창, 그리고 사이드바·집중 에디터 */
export default function MemoScreen() {
  const { state, addMemo, updateMemo, deleteMemo } = useStore();
  const { memos, folders, settings, isHydrated } = state;

  const [view, setView]             = useState<ViewId>(ALL);
  const [panel, setPanel]           = useState<Panel>('timeline');
  const [sidebarOpen, setSidebar]   = useState(false);
  const [editingId, setEditingId]   = useState<string | null>(null);
  const [zenMemo, setZenMemo]       = useState<MemoItem | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isTrash   = view === TRASH;
  const visible   = filterMemos(memos, view, settings.hideOff);
  const published = visible.filter((m) => m.status === 'PUBLISH' && m.title);

  useTimelineScroll(listRef, {
    ready: isHydrated,
    count: visible.length,
    viewKey: view,
    timelineVisible: panel === 'timeline',
  });

  function selectView(next: ViewId) {
    setView(next);
    setPanel('timeline');
    setEditingId(null);
  }

  const headerTitle =
    panel === 'published' ? 'Published'
    : isTrash ? '휴지통'
    : folders.find((f) => f.id === view)?.name ?? '';

  // ── 메모 동작 ──────────────────────────────────────────────────────────
  function handleTap(memo: MemoItem) {
    if (isTrash) return;
    if (opensInEditor(memo)) setZenMemo(memo);
    else setEditingId(memo.id);
  }

  function handleSwipeLeft(memo: MemoItem) {
    if (isTrash) deleteMemo(memo.id);
    else if (memo.status === 'OFF') updateMemo(memo.id, { isDeleted: true });
    else updateMemo(memo.id, { status: 'OFF' });
  }

  function handleSwipeRight(memo: MemoItem) {
    if (isTrash) updateMemo(memo.id, { isDeleted: false });
    else if (memo.status === 'OFF') updateMemo(memo.id, { status: memo.title ? 'PUBLISH' : 'DUMP' });
  }

  function handleInlineSave(memo: MemoItem, title: string, text: string) {
    updateMemo(memo.id, { title: title || null, text, status: statusAfterEdit(memo.status, title) });
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebar(false)}
        activeView={view}
        onSelectView={selectView}
      />

      <Header
        title={headerTitle}
        onOpenMenu={() => setSidebar(true)}
        panel={isTrash ? null : panel}
        onTogglePanel={() => setPanel(panel === 'published' ? 'timeline' : 'published')}
      />

      <div className="flex-1 relative overflow-hidden">
        {/* 타임라인 — Published로 가면 왼쪽으로 밀려난다 */}
        <div
          ref={listRef}
          className="absolute inset-0 overflow-y-auto will-change-transform"
          style={{ transform: panel === 'timeline' ? 'translateX(0)' : 'translateX(-100%)', transition: SLIDE }}
        >
          <div className="max-w-2xl mx-auto pb-2">
            {isHydrated && visible.length === 0 && (
              <EmptyState
                title={isTrash ? '휴지통이 비어있어요.' : view !== ALL ? '이 폴더에 아직 메모가 없어요.' : '첫 생각을 아래에 적어보세요.'}
                hint={isTrash ? undefined : '메모를 왼쪽으로 밀면 끄고, 한 번 더 밀면 휴지통으로 가요.'}
              />
            )}
            {isHydrated && visible.map((memo) => (
              <MemoRow
                key={memo.id}
                memo={memo}
                isTrashView={isTrash}
                isEditing={editingId === memo.id}
                onTap={() => handleTap(memo)}
                onSwipeLeft={() => handleSwipeLeft(memo)}
                onSwipeRight={() => handleSwipeRight(memo)}
                onEditSave={(title, text) => handleInlineSave(memo, title, text)}
                onEditClose={() => setEditingId(null)}
              />
            ))}
          </div>
        </div>

        {/* Published — 오른쪽에서 밀려 들어온다 */}
        <div
          className="absolute inset-0 overflow-y-auto will-change-transform"
          style={{ transform: panel === 'published' ? 'translateX(0)' : 'translateX(100%)', transition: SLIDE }}
        >
          <div className="max-w-2xl mx-auto pb-8">
            {isHydrated && <PublishedList memos={published} onOpen={setZenMemo} />}
          </div>
        </div>
      </div>

      {!isTrash && panel === 'timeline' && (
        <Composer
          scrollRef={listRef}
          onSend={(text) => addMemo(text, view === ALL ? null : view)}
        />
      )}

      {zenMemo && (
        <ZenEditor
          memo={zenMemo}
          onClose={() => setZenMemo(null)}
          onSave={(title, html) =>
            updateMemo(zenMemo.id, { title: title || null, text: html, status: statusAfterEdit(zenMemo.status, title) })
          }
        />
      )}
    </div>
  );
}
