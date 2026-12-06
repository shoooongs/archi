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

    function update() {
      if (!vv || !el) return;
      const open = window.innerHeight - vv.height > KEYBOARD_MIN_PX;
      if (open) {
        el.style.top    = `${vv.offsetTop}px`;
        el.style.height = `${vv.height}px`;
        el.style.bottom = 'auto';
        el.dataset.keyboard = 'open';
      } else {
        el.style.top = el.style.height = el.style.bottom = '';
        delete el.dataset.keyboard;
      }
    }

    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [shellRef]);
}
