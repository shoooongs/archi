import { Extension } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';

// 줄 맨 앞의 #, >, -, 1. , --- 또는 **굵게**, [글](주소) 가 있으면 마크다운으로 본다
const LOOKS_LIKE_MD = /^(#{1,6}\s|>\s|[-*+]\s|\d+\.\s|---\s*$)|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)/m;

/**
 * 메모 앱·노트에서 복사한 '마크다운 글자'를 붙여넣으면 서식으로 바꿔 넣는다.
 * 웹페이지처럼 HTML이 같이 복사된 경우는 원래대로(Tiptap 기본 붙여넣기) 둔다.
 * 마크다운 안에 HTML이 섞여 있어도 에디터 규칙에 없는 태그는 버려진다.
 */
export const MarkdownPaste = Extension.create({
  name: 'markdownPaste',

  addProseMirrorPlugins() {
    const editor = this.editor;
    return [
      new Plugin({
        key: new PluginKey('markdownPaste'),
        props: {
          handlePaste: (_view, event) => {
            const text = event.clipboardData?.getData('text/plain');
            const html = event.clipboardData?.getData('text/html');
            if (!text || html || !LOOKS_LIKE_MD.test(text)) return false;
            editor.commands.insertContent(text, { contentType: 'markdown' });
            return true;
          },
        },
      }),
    ];
  },
});
