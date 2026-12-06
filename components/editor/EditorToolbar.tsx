'use client';

import { useEditorState, type Editor } from '@tiptap/react';

type Tool =
  | { kind: 'sep' }
  | {
      kind: 'btn';
      label: string;
      title: string;
      className?: string;
      run: (e: Editor) => void;
      isActive: (e: Editor) => boolean;
    };

const TOOLS: Tool[] = [
  {
    kind: 'btn', label: 'P', title: '본문',
    run: (e) => e.chain().focus().setParagraph().run(),
    isActive: (e) => e.isActive('paragraph') && !e.isActive('blockquote') && !e.isActive('bulletList'),
  },
  ...([1, 2, 3] as const).map((level): Tool => ({
    kind: 'btn', label: `H${level}`, title: `제목 ${level}`,
    run: (e) => e.chain().focus().toggleHeading({ level }).run(),
    isActive: (e) => e.isActive('heading', { level }),
  })),
  { kind: 'sep' },
  {
    kind: 'btn', label: '❝', title: '인용구',
    run: (e) => e.chain().focus().toggleBlockquote().run(),
    isActive: (e) => e.isActive('blockquote'),
  },
  {
    kind: 'btn', label: '—', title: '구분선',
    run: (e) => e.chain().focus().setHorizontalRule().run(),
    isActive: () => false,
  },
  { kind: 'sep' },
  {
    kind: 'btn', label: 'B', title: '굵게', className: 'font-bold',
    run: (e) => e.chain().focus().toggleBold().run(),
    isActive: (e) => e.isActive('bold'),
  },
  {
    kind: 'btn', label: 'U', title: '밑줄', className: 'underline',
    run: (e) => e.chain().focus().toggleUnderline().run(),
    isActive: (e) => e.isActive('underline'),
  },
  {
    kind: 'btn', label: '•', title: '목록',
    run: (e) => e.chain().focus().toggleBulletList().run(),
    isActive: (e) => e.isActive('bulletList'),
  },
];

/**
 * 집중 에디터 서식 툴바 (Tiptap 명령).
 * 예전 execCommand 방식은 선택 영역을 직접 저장·복원해야 했는데,
 * Tiptap은 chain().focus()가 마지막 선택을 기억하고 있어서 그대로 이어진다.
 */
export default function EditorToolbar({ editor }: { editor: Editor | null }) {
  // 커서가 움직일 때마다 어떤 버튼이 켜져 있어야 하는지만 골라서 다시 그린다
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => (e ? TOOLS.map((t) => t.kind === 'btn' && t.isActive(e)) : []),
  });

  return (
    <div className="flex-shrink-0 flex items-center gap-0.5 px-2.5 py-1 overflow-x-auto no-scrollbar border-b border-black/[0.05] dark:border-white/[0.06]">
      {TOOLS.map((tool, i) => {
        if (tool.kind === 'sep') {
          return <span key={i} className="w-px h-3.5 mx-1 flex-shrink-0 bg-black/10 dark:bg-white/12" />;
        }
        const on = active?.[i] ?? false;
        return (
          <button
            key={i}
            type="button"
            title={tool.title}
            aria-pressed={on}
            disabled={!editor}
            // 누르는 순간 에디터 포커스(키보드)가 빠지지 않게
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor && tool.run(editor)}
            className={[
              'px-2 py-1.5 rounded text-xs font-medium flex-shrink-0 transition-colors',
              tool.className ?? '',
              on
                ? 'bg-black/8 text-black/75 dark:bg-white/14 dark:text-white/85'
                : 'text-black/32 hover:text-black/65 hover:bg-black/5 active:bg-black/10 dark:text-white/35 dark:hover:text-white/68 dark:hover:bg-white/8 dark:active:bg-white/14',
            ].join(' ')}
          >
            {tool.label}
          </button>
        );
      })}
    </div>
  );
}
