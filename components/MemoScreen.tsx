'use client';

import { useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import type { MemoItem, ViewId } from '@/lib/types';
import { ALL, TRASH, filterMemos, opensInEditor, statusAfterEdit } from '@/lib/memos';
import { useTimelineScroll } from '@/hooks/useTimelineScroll';
import Header from '@/components/Header';
import ZenEditor from '@/components/editor/ZenEditor';
import MemoRow from '@/components/memo/MemoRow';
import Composer from '@/components/memo/Composer';
import SettingsModal from '@/components/settings/SettingsModal';
import EmptyState from '@/components/ui/EmptyState';

/** 메인 화면: 상단 탭 + 타임라인 + 입력창, 그리고 설정 모달·집중 에디터 */
export default function MemoScreen() {
  const { state, addMemo, addFolder, renameFolder, updateMemo, deleteMemo } = useStore();
  const { memos, folders, settings, isHydrated } = state;

  const [view, setView]                 = useState<ViewId>(ALL);
  const [publishedOnly, setPublished]   = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingId, setEditingId]       = useState<string | null>(null);
  const [zenMemo, setZenMemo]           = useState<MemoItem | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isTrash  = view === TRASH;
  const filtered = filterMemos(memos, view, settings.hideOff);
  // Published는 따로 화면이 아니라 지금 탭 안에서 제목 붙은 글만 거르는 필터
  const visible  = publishedOnly && !isTrash ? filtered.filter((m) => m.status === 'PUBLISH' && m.title) : filtered;

  useTimelineScroll(listRef, {
    ready: isHydrated,
    count: visible.length,
    viewKey: `${view}|${publishedOnly}`,
  });

  function selectView(next: ViewId) {
    setView(next);
    setPublished(false);
    setEditingId(null);
  }

  function emptyTitle() {
    if (isTrash) return '휴지통이 비어있어요.';
    if (publishedOnly) return '아직 Published 된 글이 없어요.';
    if (view !== ALL) return '이 폴더에 아직 메모가 없어요.';
    return '첫 생각을 아래에 적어보세요.';
  }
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
      <Header
        folders={folders}
        view={view}
        onSelectView={selectView}
        onAddFolder={(name) => selectView(addFolder(name))}
        onRenameFolder={renameFolder}
        publishedOnly={publishedOnly}
        onTogglePublished={() => { setPublished(!publishedOnly); setEditingId(null); }}
        onOpenSettings={() => setSettingsOpen(true)}
        isTrash={isTrash}
      />

      {/* fade-y: 메모가 탭 줄 아래·입력창 위로 넘어갈 때 스르르 흐려지며 사라진다 */}
      <div ref={listRef} data-scroll-area className="flex-1 overflow-y-auto fade-y">
        {/* 위아래 여백 = 흐려지는 폭만큼. 맨 위·맨 아래까지 스크롤했을 땐 글자가 흐린 영역에 안 걸린다 */}
        <div className="max-w-2xl mx-auto pt-3 pb-3">
          {isHydrated && visible.length === 0 && (
            <EmptyState
              title={emptyTitle()}
              hint={isTrash || publishedOnly ? undefined : '메모를 왼쪽으로 밀면 끄고, 한 번 더 밀면 휴지통으로 가요.'}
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

      {/* 휴지통과 Published 필터에선 새 메모를 쓰지 않는다 (써도 거기엔 안 보이니까) */}
      {!isTrash && !publishedOnly && (
        <Composer
          scrollRef={listRef}
          onSend={(text) => addMemo(text, view === ALL ? null : view)}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          onClose={() => setSettingsOpen(false)}
          onOpenTrash={() => selectView(TRASH)}
          onFolderDeleted={(id) => { if (view === id) selectView(ALL); }}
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
