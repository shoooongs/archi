'use client';

import { useEffect, useState, type RefObject } from 'react';

type Block = 'p' | 'h1' | 'h2' | 'h3' | 'blockquote';

type Tool =
  | { kind: 'block'; block: Block; label: string; title: string }
  | { kind: 'cmd'; cmd: 'bold' | 'underline' | 'insertUnorderedList' | 'insertHorizontalRule'; label: string; title: string; className?: string }
  | { kind: 'sep' };

const TOOLS: Tool[] = [
  { kind: 'block', block: 'p',  label: 'P',  title: '본문' },
  { kind: 'block', block: 'h1', label: 'H1', title: '제목 1' },
  { kind: 'block', block: 'h2', label: 'H2', title: '제목 2' },
  { kind: 'block', block: 'h3', label: 'H3', title: '제목 3' },
  { kind: 'sep' },
  { kind: 'block', block: 'blockquote', label: '❝', title: '인용구' },
  { kind: 'cmd', cmd: 'insertHorizontalRule', label: '—', title: '구분선' },
  { kind: 'sep' },
  { kind: 'cmd', cmd: 'bold',      label: 'B', title: '굵게', className: 'font-bold' },
  { kind: 'cmd', cmd: 'underline', label: 'U', title: '밑줄', className: 'underline' },
  { kind: 'cmd', cmd: 'insertUnorderedList', label: '•', title: '목록' },
];

const BLOCKS: string[] = ['p', 'h1', 'h2', 'h3', 'blockquote'];

/** 커서가 들어 있는 문단의 종류 */
function currentBlock(editor: HTMLElement): Block {
  const sel = window.getSelection();
  let node: Node | null = sel?.rangeCount ? sel.getRangeAt(0).commonAncestorContainer : null;
  while (node && node !== editor) {
    if (node instanceof HTMLElement && BLOCKS.includes(node.tagName.toLowerCase())) {
      return node.tagName.toLowerCase() as Block;
    }
    node = node.parentNode;
  }
  return 'p';
}

/**
 * contentEditable 서식 툴바. 지금은 document.execCommand를 쓴다
 * (폐기 예정 API지만 아직 모든 브라우저가 지원 — 나중에 에디터 라이브러리로 바꿀 후보).
 */
export default function EditorToolbar({ editorRef, onChange }: {
  editorRef: RefObject<HTMLDivElement | null>;
  onChange: () => void;
}) {
  const [active, setActive] = useState<Block>('p');

  useEffect(() => {
    function sync() {
      if (editorRef.current) setActive(currentBlock(editorRef.current));
    }
    document.addEventListener('selectionchange', sync);
    return () => document.removeEventListener('selectionchange', sync);
  }, [editorRef]);

  function apply(tool: Exclude<Tool, { kind: 'sep' }>) {
    const el = editorRef.current;
    if (!el) return;
    // 툴바를 누르는 순간 선택 영역이 풀리지 않게 저장했다가 되돌린다
    const sel   = window.getSelection();
    const range = sel?.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    el.focus();
    if (range && sel) { sel.removeAllRanges(); sel.addRange(range); }

    if (tool.kind === 'cmd') {
      document.execCommand(tool.cmd, false);
    } else {
      // 이미 그 서식이면 본문으로 되돌리기 (토글)
      const target = currentBlock(el) === tool.block && tool.block !== 'p' ? 'p' : tool.block;
      document.execCommand('formatBlock', false, target);
    }
    requestAnimationFrame(() => {
      setActive(currentBlock(el));
      onChange();
    });
  }

  return (
    <div className="flex-shrink-0 flex items-center gap-0.5 px-2.5 py-1 overflow-x-auto border-b border-black/[0.05] dark:border-white/[0.06]">
      {TOOLS.map((tool, i) => {
        if (tool.kind === 'sep') {
          return <span key={i} className="w-px h-3.5 mx-1 flex-shrink-0 bg-black/10 dark:bg-white/12" />;
        }
        const isActive = tool.kind === 'block' && active === tool.block;
        return (
          <button
            key={i}
            type="button"
            title={tool.title}
            // mousedown/touchstart에서 기본 동작을 막아야 에디터 포커스가 안 빠진다
            onMouseDown={(e) => { e.preventDefault(); apply(tool); }}
            onTouchStart={(e) => { e.preventDefault(); apply(tool); }}
            className={[
              'px-2 py-1.5 rounded text-xs font-medium flex-shrink-0 transition-colors',
              tool.kind === 'cmd' ? tool.className ?? '' : '',
              isActive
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
