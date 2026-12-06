import { useLayoutEffect, useRef, type RefObject } from 'react';

type Field = HTMLTextAreaElement | HTMLInputElement;

/** 내용이 바뀔 때마다 textarea 높이를 내용에 맞춘다. */
export function useAutoResize(ref: RefObject<HTMLTextAreaElement | null>, value: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [ref, value]);
}

/**
 * 모바일(특히 iOS 한글 입력)에서 리렌더 뒤 커서가 끝으로 튀는 문제 방어.
 * onChange에서 remember(e.target)를 부르면, 다시 그린 뒤 그 위치로 커서를 되돌린다.
 */
export function useCaretRestore(ref: RefObject<Field | null>, value: string) {
  const caret = useRef({ start: 0, end: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || document.activeElement !== el) return;
    el.setSelectionRange(caret.current.start, caret.current.end);
  }, [ref, value]);

  return function remember(el: Field) {
    caret.current = { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 };
  };
}
