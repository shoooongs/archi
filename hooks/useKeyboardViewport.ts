import { useEffect, type RefObject } from 'react';

const KEYBOARD_MIN_PX = 120; // 보이는 영역이 이만큼 줄면 키보드가 열린 걸로 본다

/**
 * iOS Safari는 키보드가 열려도 화면(레이아웃) 크기를 줄이지 않고 아래를 덮어 버린다.
 * 그래서 fixed 하단 입력창이 키보드 뒤로 숨거나 붕 뜬다.
 *
 * 키보드가 열린 동안에만 앱 껍데기를 실제로 보이는 영역(visualViewport)에 딱 맞춘다.
 * 키보드가 닫히면 인라인 스타일을 지워서 원래의 fixed inset-0으로 돌아간다
 * (하단 safe-area 여백 버그를 잡아 둔 기존 레이아웃을 건드리지 않기 위해).
 *
 * 매 프레임 리렌더하지 않도록 state 대신 DOM 스타일을 바로 바꾼다.
 * 키보드 상태는 data-keyboard="open" 으로 남겨서 CSS(in-data-[keyboard=open]:)가 쓸 수 있게 한다.
 */
export function useKeyboardViewport(shellRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const vv = window.visualViewport;
    const el = shellRef.current;
    if (!vv || !el) return;

    const root = document.documentElement;

    function update() {
      if (!vv || !el) return;
      // 기준 높이: 홈 화면 앱(iOS 26)은 키보드가 열리면 innerHeight까지 같이 줄어들어서
      // innerHeight만 보면 키보드를 못 알아챈다. 키보드에 안 변하는 문서 화면 높이도 같이 본다.
      const base = Math.max(window.innerHeight, document.documentElement.clientHeight);
      const open = base - vv.height > KEYBOARD_MIN_PX;
      if (open) {
        // 홈 화면 앱의 100vh 높이를 풀고(globals.css), 이미 밀려 올라간 페이지는 제자리로
        root.dataset.keyboard = 'open';
        if (window.scrollY !== 0) window.scrollTo(0, 0);
        el.style.top    = `${vv.offsetTop}px`;
        el.style.height = `${vv.height}px`;
        el.style.bottom = 'auto';
        el.dataset.keyboard = 'open';
      } else {
        el.style.top = el.style.height = el.style.bottom = '';
        delete el.dataset.keyboard;
        delete root.dataset.keyboard;
      }
    }

    // 키보드 애니메이션 도중 값으로 멈추지 않게, 끝난 뒤 한 번 더 맞춘다
    let settle = 0;
    function onChange() {
      update();
      clearTimeout(settle);
      settle = window.setTimeout(update, 300);
    }

    // 입력창을 누르는 순간(키보드가 올라오기 전) 100vh를 먼저 풀어서
    // iOS가 페이지를 밀어 올릴 여유를 없앤다. 다른 입력창으로 옮길 땐 풀린 채로 둔다.
    const isEditable = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.matches('input, textarea') || t.isContentEditable);
    function onFocusIn(e: FocusEvent) {
      if (isEditable(e.target)) root.dataset.typing = '';
    }
    function onFocusOut() {
      setTimeout(() => {
        if (!isEditable(document.activeElement)) delete root.dataset.typing;
      }, 0);
    }

    update();
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    vv.addEventListener('resize', onChange);
    vv.addEventListener('scroll', onChange);
    window.addEventListener('scroll', onChange);
    return () => {
      clearTimeout(settle);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      vv.removeEventListener('resize', onChange);
      vv.removeEventListener('scroll', onChange);
      window.removeEventListener('scroll', onChange);
      delete root.dataset.keyboard;
      delete root.dataset.typing;
    };
  }, [shellRef]);
}
