'use client';

import { useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Focus, Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { MarkdownPaste } from './markdownPaste';
import type { MemoItem } from '@/lib/types';
import { textToHtml } from '@/lib/text';
import { clearDraft, writeDraft } from '@/lib/draft';
import { useToast } from '@/hooks/useToast';
import { BackIcon } from '@/components/ui/icons';
import Toast from '@/components/ui/Toast';
import EditorToolbar from './EditorToolbar';
import ExportMenu from './ExportMenu';

const EXIT_MS = 270;

/** 저장할 본문 HTML. 목록 뒤 등에 Tiptap이 붙여 두는 빈 문단은 떼어 낸다. */
function readHtml(editor: Editor) {
  return editor.getHTML().replace(/(<p><\/p>)+$/, '');
}

interface ZenEditorProps {
  memo: MemoItem;
  onClose: () => void;
  onSave: (title: string, html: string) => void;
}

/**
 * 전체 화면 집중 에디터 (본문은 Tiptap).
 * 오른쪽에서 밀려 들어오고, 뒤로 가면 바뀐 내용을 저장하고 닫힌다.
 * 쓰는 동안엔 임시본을 남겨서, 앱이 꺼져도 다음에 열 때 이어진다.
 * Tiptap은 정해 둔 노드(문단·제목·인용·목록·구분선·굵게·밑줄…)만 남기고 나머지 HTML은 버려서,
 * 가져오기한 JSON에 <script> 같은 게 섞여 있어도 에디터로 들어오지 않는다.
 */
export default function ZenEditor({ memo, onClose, onSave }: ZenEditorProps) {
  const [title, setTitle]           = useState(memo.title ?? '');
  const [savedTitle, setSavedTitle] = useState(memo.title ?? '');
  const [bodyDirty, setBodyDirty]   = useState(false);
  const [exiting, setExiting]       = useState(false);
  // 비교 기준 HTML. Tiptap이 한 번 정리한 결과로 잡아야 열자마자 '수정 중'이 뜨지 않는다.
  const savedHtml = useRef('');
  const toast     = useToast();

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        code: false, codeBlock: false, strike: false,
        // 주소를 치거나 붙여넣으면 자동 링크. 편집 중 탭하면 이동하지 않고 커서만 둔다.
        // (javascript: 같은 위험한 주소는 Link가 기본으로 막는다)
        link: { openOnClick: false, autolink: true, linkOnPaste: true, defaultProtocol: 'https' },
      }),
      Placeholder.configure({ placeholder: '내용을 입력하세요...' }),
      // 쓰고 있는 문단만 진하게, 나머지는 흐리게 (CSS: .has-focus)
      Focus.configure({ mode: 'shallowest' }),
      Markdown,      // MD 내보내기(getMarkdown)와 마크다운 읽기
      MarkdownPaste, // 마크다운 글자를 붙여넣으면 서식으로
    ],
    content: textToHtml(memo.text),
    immediatelyRender: false, // 서버 렌더 때는 만들지 않는다 (Next.js hydration 오류 방지)
    editorProps: {
      attributes: { class: 'rich-editor leading-memo text-black/68 dark:text-white/72' },
    },
    onCreate: ({ editor: e }) => { savedHtml.current = readHtml(e); },
    onUpdate: ({ editor: e }) => {
      setBodyDirty(readHtml(e) !== savedHtml.current);
      keepDraft(e, title);
    },
  });

  const isDirty = bodyDirty || title !== savedTitle;

  /** 바뀐 게 없거나 본문이 비면 임시본도 남기지 않는다 (save와 같은 기준) */
  function keepDraft(e: Editor, nextTitle: string) {
    const html = readHtml(e);
    const changed = html !== savedHtml.current || nextTitle !== savedTitle;
    if (changed && !e.isEmpty) writeDraft({ id: memo.id, title: nextTitle, html });
    else clearDraft();
  }

  function save() {
    if (!editor || editor.isEmpty) return; // 빈 본문은 저장하지 않음
    const html = readHtml(editor);
    onSave(title.trim(), html);
    savedHtml.current = html;
    setSavedTitle(title.trim());
    setTitle(title.trim());
    setBodyDirty(false);
  }

  function close() {
    if (isDirty) save();
    setExiting(true);
    setTimeout(onClose, EXIT_MS);
  }

  return (
    <div
      className={[
        // fixed가 아니라 앱 셸 기준 absolute: 키보드가 열리면 셸이 줄어드는 걸 같이 따라간다
        'absolute inset-0 z-[80] flex flex-col overflow-hidden bg-[#fafaf8] dark:bg-neutral-950 winter:bg-[#0c1835]',
        exiting ? 'translate-x-full transition-transform duration-[270ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)]' : 'animate-slide-in',
      ].join(' ')}
    >
      <div className="flex-shrink-0 border-b border-black/[0.06] dark:border-white/[0.07]" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="relative flex items-center justify-between px-3 py-1.5">
          <button
            onClick={close}
            className="flex items-center gap-1.5 p-2 rounded-xl text-sm transition-colors text-black/38 hover:text-black/65 hover:bg-black/6 dark:text-white/42 dark:hover:text-white/72 dark:hover:bg-white/8"
          >
            <BackIcon />
            <span>뒤로</span>
          </button>

          <span className={`absolute left-1/2 -translate-x-1/2 text-xs font-medium pointer-events-none transition-colors duration-300 ${isDirty
            ? 'text-amber-600/75 dark:text-amber-400/80'
            : 'text-emerald-600/70 dark:text-emerald-400/70'}`}
          >
            {isDirty ? '수정 중' : '저장됨'}
          </span>

          <div className="flex items-center gap-0.5">
            <ExportMenu
              read={() => ({ title: title.trim(), html: editor?.getHTML() ?? '', markdown: editor?.getMarkdown() ?? '' })}
              onDone={toast.show}
            />
            <button
              onClick={save}
              disabled={!isDirty}
              className="p-2 rounded-xl text-sm font-semibold transition-colors text-black/70 hover:text-black hover:bg-black/6 disabled:text-black/15 disabled:hover:bg-transparent disabled:cursor-not-allowed dark:text-white/80 dark:hover:text-white dark:hover:bg-white/8 dark:disabled:text-white/16"
            >
              저장
            </button>
          </div>
        </div>
      </div>

      <EditorToolbar editor={editor} />

      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-2xl mx-auto px-5 pt-5 pb-16">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (editor) keepDraft(editor, e.target.value);
            }}
            onKeyDown={(e) => {
              // 제목에서 Enter → 본문 맨 앞으로
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); editor?.commands.focus('start'); }
            }}
            placeholder="제목"
            spellCheck={false}
            autoComplete="off"
            className="block w-full mb-4 bg-transparent outline-none font-bold tracking-(--tracking-title) text-[1.4em] leading-snug text-black/90 placeholder:text-black/14 dark:text-white/92 dark:placeholder:text-white/16"
          />
          <div className="mb-4 border-t border-black/[0.06] dark:border-white/[0.07]" />
          <EditorContent editor={editor} />
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
