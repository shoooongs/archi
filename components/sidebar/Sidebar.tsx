'use client';

import { useState, type ReactNode } from 'react';
import { useStore } from '@/lib/store';
import type { ViewId } from '@/lib/types';
import { ALL, TRASH } from '@/lib/memos';
import { CheckIcon, CloseIcon, FolderIcon, GearIcon, PlusIcon, TrashIcon } from '@/components/ui/icons';
import SettingsModal from './SettingsModal';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
}

/** 왼쪽에서 열리는 서랍: 모든 메모 · 폴더 · 휴지통 · 설정 */
export default function Sidebar({ open, onClose, activeView, onSelectView }: SidebarProps) {
  const { state, deleteFolder } = useStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  function select(view: ViewId) {
    onSelectView(view);
    onClose();
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 w-[280px] flex flex-col will-change-transform',
          'transition-transform duration-[320ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)]',
          open ? 'translate-x-0' : '-translate-x-full',
          'bg-white border-r border-black/[0.05] shadow-[4px_0_24px_rgba(0,0,0,0.09)]',
          'dark:bg-neutral-950 dark:border-white/[0.07] dark:shadow-[4px_0_32px_rgba(0,0,0,0.55)]',
        ].join(' ')}
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-black/22 dark:text-white/28">
            Archi
          </span>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg transition-colors text-black/22 hover:text-black/52 hover:bg-black/5 dark:text-white/28 dark:hover:text-white/58 dark:hover:bg-white/8"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-1 px-3 pb-2 overflow-y-auto">
          <NavItem active={activeView === ALL} onClick={() => select(ALL)}>모든 메모</NavItem>

          {state.folders.length > 0 && <Divider />}
          {state.folders.map((folder) => (
            <NavItem
              key={folder.id}
              active={activeView === folder.id}
              icon={<FolderIcon />}
              onClick={() => select(folder.id)}
              trailing={
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!confirm(`'${folder.name}' 폴더를 지울까요? 안의 메모는 '모든 메모'로 옮겨져요.`)) return;
                    deleteFolder(folder.id);
                    if (activeView === folder.id) onSelectView(ALL);
                  }}
                  aria-label={`${folder.name} 폴더 삭제`}
                  // 터치 기기엔 hover가 없어서 항상 흐리게 보여 주고, 마우스에선 올렸을 때만
                  className="p-0.5 rounded opacity-40 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity text-black/40 hover:text-black/70 dark:text-white/40 dark:hover:text-white/70"
                >
                  <CloseIcon size={12} />
                </button>
              }
            >
              {folder.name}
            </NavItem>
          ))}
          <AddFolder />

          <Divider />
          <NavItem active={activeView === TRASH} icon={<TrashIcon />} onClick={() => select(TRASH)}>휴지통</NavItem>
        </nav>

        <div className="px-3 py-3 border-t border-black/[0.05] dark:border-white/[0.07]">
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left text-black/32 hover:text-black/58 hover:bg-black/5 dark:text-white/38 dark:hover:text-white/62 dark:hover:bg-white/8"
          >
            <GearIcon />
            <span>설정</span>
          </button>
        </div>
      </aside>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </>
  );
}

function NavItem({ active, icon, trailing, onClick, children }: {
  active: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(); }}
      className={[
        'group flex items-center gap-3 px-3 py-2.5 mb-0.5 rounded-xl cursor-pointer transition-colors',
        active
          ? 'bg-black/[0.05] text-black/80 font-medium dark:bg-white/[0.08] dark:text-white/85'
          : 'text-black/38 hover:text-black/62 hover:bg-black/[0.04] dark:text-white/42 dark:hover:text-white/68 dark:hover:bg-white/5',
      ].join(' ')}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 bg-black/50 dark:bg-white/60 ${active ? '' : 'opacity-0'}`} />
      {icon}
      <span className="flex-1 truncate">{children}</span>
      {trailing}
    </div>
  );
}

function Divider() {
  return <div className="my-2 mx-3 border-t border-black/[0.05] dark:border-white/[0.06]" />;
}

function AddFolder() {
  const { addFolder } = useStore();
  const [adding, setAdding] = useState(false);
  const [name, setName]     = useState('');

  function close() {
    setName('');
    setAdding(false);
  }
  function confirmAdd() {
    if (name.trim()) addFolder(name.trim());
    close();
  }

  if (!adding) {
    return (
      <button
        onClick={() => setAdding(true)}
        className="w-full flex items-center gap-3 px-3 py-2 mt-0.5 rounded-xl transition-colors text-black/24 hover:text-black/50 hover:bg-black/[0.04] dark:text-white/28 dark:hover:text-white/55 dark:hover:bg-white/5"
      >
        <PlusIcon />
        <span className="text-xs">폴더 추가</span>
      </button>
    );
  }

  const btn = 'p-0.5 rounded transition-colors text-black/40 hover:text-black/75 dark:text-white/45 dark:hover:text-white/85';
  return (
    <div className="flex items-center gap-2 px-3 py-2 mt-0.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06]">
      <FolderIcon />
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  { e.preventDefault(); confirmAdd(); }
          if (e.key === 'Escape') { e.preventDefault(); close(); }
        }}
        placeholder="폴더 이름..."
        spellCheck={false}
        className="flex-1 min-w-0 bg-transparent outline-none text-black/75 placeholder:text-black/25 dark:text-white/80 dark:placeholder:text-white/28"
      />
      <button onClick={confirmAdd} className={btn} aria-label="확인"><CheckIcon /></button>
      <button onClick={close} className={btn} aria-label="취소"><CloseIcon size={12} /></button>
    </div>
  );
}
