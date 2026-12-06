'use client';

import { useRef, useState } from 'react';
import { copyText, downloadText } from '@/lib/file';
import { htmlToMarkdown, htmlToPlainText } from '@/lib/text';
import { useClickOutside } from '@/hooks/useClickOutside';
import { ExportIcon } from '@/components/ui/icons';

interface ExportMenuProps {
  /** 누르는 순간의 제목·본문(HTML)을 가져온다 */
  read: () => { title: string; html: string };
  onDone: (message: string) => void;
}

/** 집중 에디터 오른쪽 위 내보내기 메뉴: 텍스트 복사 / MD 저장 / 이메일 */
export default function ExportMenu({ read, onDone }: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, open, () => setOpen(false));

  async function copy() {
    const { title, html } = read();
    const text = [title, htmlToPlainText(html)].filter(Boolean).join('\n\n');
    if (!text) return;
    await copyText(text);
    onDone('클립보드에 복사되었습니다.');
  }

  function saveMarkdown() {
    const { title, html } = read();
    const name = title || '메모';
    downloadText(
      `${name.replace(/[/\\:*?"<>|]/g, '_')}.md`,
      `# ${name}\n\n${htmlToMarkdown(html)}`,
      'text/markdown;charset=utf-8',
    );
    onDone('마크다운 파일이 저장되었습니다.');
  }

  function email() {
    const { title, html } = read();
    const subject = encodeURIComponent(`[Archi] ${title || '메모'}`);
    const body    = encodeURIComponent(htmlToPlainText(html));
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  const actions = [
    { label: '텍스트 복사',     run: copy },
    { label: 'MD 파일 저장',    run: saveMarkdown },
    { label: '이메일로 보내기', run: email },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        title="내보내기"
        aria-expanded={open}
        className={`p-2 rounded-xl transition-colors ${open
          ? 'text-black/70 bg-black/6 dark:text-white/80 dark:bg-white/8'
          : 'text-black/28 hover:text-black/58 hover:bg-black/6 dark:text-white/30 dark:hover:text-white/62 dark:hover:bg-white/8'}`}
      >
        <ExportIcon />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 min-w-[148px] rounded-xl overflow-hidden shadow-lg divide-y bg-white border border-black/[0.08] divide-black/[0.05] dark:bg-neutral-900 dark:border-white/[0.09] dark:divide-white/[0.06]">
          {actions.map(({ label, run }) => (
            <button
              key={label}
              onClick={() => { setOpen(false); run(); }}
              className="block w-full px-3.5 py-2.5 text-left text-xs transition-colors text-black/65 hover:bg-black/5 active:bg-black/8 dark:text-white/72 dark:hover:bg-white/8 dark:active:bg-white/12"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
