'use client';

import { ChatIcon, DocIcon, MenuIcon } from '@/components/ui/icons';

interface HeaderProps {
  title: string;
  onOpenMenu: () => void;
  /** null이면 오른쪽 전환 버튼을 숨긴다 (휴지통) */
  panel: 'timeline' | 'published' | null;
  onTogglePanel: () => void;
}

const iconBtn = 'p-2 rounded-xl transition-colors';
const idle    = 'text-black/30 hover:text-black/60 hover:bg-black/6 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/8';

export default function Header({ title, onOpenMenu, panel, onTogglePanel }: HeaderProps) {
  const published = panel === 'published';
  return (
    <header className="flex-shrink-0 z-10" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="relative px-3 py-2 flex items-center justify-between">
        <button onClick={onOpenMenu} className={`${iconBtn} ${idle}`} aria-label="메뉴 열기">
          <MenuIcon />
        </button>

        {/* 지금 어느 화면인지 (폴더 이름, 휴지통, Published) */}
        <span className="absolute left-1/2 -translate-x-1/2 max-w-[55%] truncate text-xs font-medium text-black/40 dark:text-white/45 pointer-events-none">
          {title}
        </span>

        {panel && (
          <button
            onClick={onTogglePanel}
            className={`${iconBtn} ${published ? 'text-black/78 bg-black/7 dark:text-white/85 dark:bg-white/10' : idle}`}
            aria-label={published ? '타임라인으로' : 'Published로'}
          >
            {published ? <ChatIcon /> : <DocIcon />}
          </button>
        )}
      </div>
    </header>
  );
}
