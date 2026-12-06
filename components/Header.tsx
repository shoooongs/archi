'use client';

import { useEffect, useRef, useState } from 'react';
import type { Folder, ViewId } from '@/lib/types';
import { ALL } from '@/lib/memos';
import { BackIcon, DotsIcon, PlusIcon } from '@/components/ui/icons';

interface HeaderProps {
  folders: Folder[];
  view: ViewId;
  onSelectView: (view: ViewId) => void;
  onAddFolder: (name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  publishedOnly: boolean;
  onTogglePublished: () => void;
  onOpenSettings: () => void;
  /** 휴지통을 보는 중이면 탭 대신 '← 휴지통' 줄을 보여 준다 */
  isTrash: boolean;
}

const iconBtn = 'flex-shrink-0 p-2 rounded-xl transition-colors text-black/35 hover:text-black/65 hover:bg-black/6 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/8';

/** 상단 바: [A(모든 메모) · 폴더 동그라미들 · +]  [Pub 필터] [⋯ 설정] */
export default function Header(props: HeaderProps) {
  const { folders, view, onSelectView, isTrash, publishedOnly, onTogglePublished, onOpenSettings } = props;

  return (
    <header className="flex-shrink-0 z-10" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex items-center gap-1 pl-2 pr-2 py-1.5">
        {isTrash ? (
          <button
            onClick={() => onSelectView(ALL)}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-sm transition-colors text-black/55 hover:bg-black/6 dark:text-white/60 dark:hover:bg-white/8"
          >
            <BackIcon />
            <span className="font-medium">휴지통</span>
          </button>
        ) : (
          <nav className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" aria-label="폴더">
            <ExpandTab
              label="Archi"
              active={view === ALL}
              onClick={() => onSelectView(ALL)}
              // 앱 아이콘과 같은 세리프. 굵기를 바꾸면 A와 Archi가 다른 서체처럼 보여서 선택돼도 보통 굵기 유지
              logo
            />
            {folders.map((f) => (
              <FolderTab
                key={f.id}
                name={f.name}
                active={view === f.id}
                onSelect={() => onSelectView(f.id)}
                onRename={(name) => props.onRenameFolder(f.id, name)}
              />
            ))}
            <AddFolderTab onAdd={props.onAddFolder} />
          </nav>
        )}

        <div className="ml-auto flex items-center gap-0.5">
          {!isTrash && (
            <button
              onClick={onTogglePublished}
              aria-pressed={publishedOnly}
              aria-label="Published만 보기"
              className={`flex-shrink-0 px-2.5 py-1 rounded-full text-[0.72rem] border transition-colors ${publishedOnly
                ? 'bg-black/80 text-white border-black/80 dark:bg-white/90 dark:text-neutral-900 dark:border-white/90'
                : 'text-black/40 border-black/12 hover:text-black/65 dark:text-white/45 dark:border-white/15 dark:hover:text-white/70'}`}
            >
              Pub
            </button>
          )}
          <button onClick={onOpenSettings} className={iconBtn} aria-label="설정">
            <DotsIcon />
          </button>
        </div>
      </div>
    </header>
  );
}

// 동그라미 탭 공통: 선택되면 채워지고, 아니면 옅은 테두리만
const circle   = 'flex-shrink-0 h-8 min-w-8 inline-flex items-center justify-center rounded-full border text-[0.8rem] transition-all duration-200';
const tabOn    = 'bg-black/85 text-white border-black/85 dark:bg-white/90 dark:text-neutral-900 dark:border-white/90';
const tabOff   = 'text-black/45 border-black/12 hover:text-black/70 hover:border-black/25 dark:text-white/50 dark:border-white/15 dark:hover:text-white/75 dark:hover:border-white/30';

// 탭 자리에서 바로 이름을 적는 입력칸 (새 폴더·이름 수정 공통)
const tabInput = 'flex-shrink-0 h-8 px-3 rounded-full text-[0.8rem] outline-none border bg-transparent border-black/30 text-black/80 placeholder:text-black/25 dark:border-white/35 dark:text-white/85 dark:placeholder:text-white/30';

/** 선택된 탭이 가로 스크롤 밖에 있으면 보이는 곳으로 (펼쳐지는 애니메이션이 끝난 뒤 잰다).
 *  scrollIntoView는 iOS에서 바깥 화면까지 움직여서 탭 줄의 scrollLeft만 직접 맞춘다. */
function useScrollIntoBar(active: boolean) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => {
      const el = ref.current;
      const bar = el?.parentElement;
      if (!el || !bar) return;
      if (el.offsetLeft < bar.scrollLeft) bar.scrollLeft = el.offsetLeft;
      else if (el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth) {
        bar.scrollLeft = el.offsetLeft + el.offsetWidth - bar.clientWidth;
      }
    }, 220);
    return () => clearTimeout(id);
  }, [active]);
  return ref;
}

/** 첫 글자 동그라미 → 선택되면 나머지 글자가 옆으로 펼쳐지는 탭 (A → Archi, 일 → 일기) */
function ExpandTab({ label, active, onClick, logo = false }: {
  label: string;
  active: boolean;
  onClick: () => void;
  logo?: boolean;
}) {
  const ref = useScrollIntoBar(active);
  const [first, ...rest] = Array.from(label); // 이모지·한글도 한 글자로

  return (
    <button
      ref={ref}
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`${circle} ${active ? `px-3 ${tabOn}` : `px-0 w-8 ${tabOff}`} ${logo ? 'text-[0.95rem] font-normal' : active ? 'font-semibold' : ''}`}
      style={logo ? { fontFamily: 'Georgia, "Times New Roman", serif' } : undefined}
    >
      <span aria-hidden>{first}</span>
      <span
        aria-hidden
        className={`overflow-hidden whitespace-nowrap text-ellipsis transition-all duration-200 ${active ? 'max-w-[9rem] opacity-100' : 'max-w-0 opacity-0'}`}
      >
        {rest.join('')}
      </span>
    </button>
  );
}

/** 폴더 탭: 처음 누르면 선택, 선택된 탭을 한 번 더 누르면 그 자리에서 이름 수정 (포커스가 빠지면 저장) */
function FolderTab({ name, active, onSelect, onRename }: {
  name: string;
  active: boolean;
  onSelect: () => void;
  onRename: (name: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState(name);

  function finish(save: boolean) {
    const next = draft.trim();
    if (save && next && next !== name) onRename(next);
    setEditing(false);
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  { e.preventDefault(); e.currentTarget.blur(); }
          if (e.key === 'Escape') { e.preventDefault(); setDraft(name); finish(false); }
        }}
        onBlur={() => finish(true)}
        aria-label="폴더 이름 수정"
        spellCheck={false}
        size={Math.max(2, Array.from(draft).length + 1)}
        className={`${tabInput} font-semibold`}
      />
    );
  }

  return (
    <ExpandTab
      label={name}
      active={active}
      onClick={() => {
        if (!active) return onSelect();
        setDraft(name);
        setEditing(true);
      }}
    />
  );
}

/** 탭 줄 끝의 + : 누르면 그 자리에서 폴더 이름 입력 */
function AddFolderTab({ onAdd }: { onAdd: (name: string) => void }) {
  const [adding, setAdding] = useState(false);
  const [name, setName]     = useState('');

  function finish(save: boolean) {
    if (save && name.trim()) onAdd(name.trim());
    setName('');
    setAdding(false);
  }

  if (!adding) {
    return (
      <button
        onClick={() => setAdding(true)}
        aria-label="폴더 추가"
        className={`${circle} w-8 border-dashed text-black/35 border-black/20 hover:text-black/65 hover:border-black/40 dark:text-white/40 dark:border-white/25 dark:hover:text-white/70 dark:hover:border-white/45`}
      >
        <PlusIcon />
      </button>
    );
  }

  return (
    <input
      autoFocus
      value={name}
      onChange={(e) => setName(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter')  { e.preventDefault(); finish(true); }
        if (e.key === 'Escape') { e.preventDefault(); finish(false); }
      }}
      onBlur={() => finish(true)}
      placeholder="폴더 이름"
      spellCheck={false}
      className={`${tabInput} w-24`}
    />
  );
}
