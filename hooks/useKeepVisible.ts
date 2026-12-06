import { useCallback, useEffect, type RefObject } from 'react';

const MARGIN_PX        = 32;  // 입력창과 편집 중인 메모 사이에 남길 여유 (가장자리 흐림 28px보다 조금 더)
const KEYBOARD_ANIM_MS = 350; // iOS 키보드가 다 올라오는 시간

/**
 * ref 요소가 자기를 감싼 스크롤 영역(타임라인) 안에서 다 보이게 스크롤한다.
 * 타임라인은 하단 입력창 바로 위에서 끝나니까, 여기 안에 보이면 입력창에 가리지 않는다.
 *
 * 다시 맞추는 때:
 * - 처음 열 때, 그리고 키보드가 다 올라온 뒤 한 번 더
 * - 키보드 때문에 보이는 영역 크기가 바뀔 때
 * - 반환하는 reveal()을 부를 때 (예: 줄이 늘어날 때)
 *
 * scrollIntoView는 iOS에서 바깥 페이지까지 움직여 버려서 scrollTop을 직접 계산한다.
 */
export function useKeepVisible(ref: RefObject<HTMLElement | null>, enabled = true) {
  const reveal = useCallback(() => {
    // 메모 한 줄 안에 있으면 날짜까지 포함한 줄 전체를 기준으로 맞춘다
    const el = ref.current?.closest<HTMLElement>('[data-memo-row]') ?? ref.current;
    const scroller = el?.closest<HTMLElement>('[data-scroll-area]');
    if (!el || !scroller) return;
    const box  = el.getBoundingClientRect();
    const area = scroller.getBoundingClientRect();
    const overBottom = box.bottom + MARGIN_PX - area.bottom;
    const overTop    = area.top - (box.top - MARGIN_PX);
    if (overBottom > 0 && box.height + MARGIN_PX * 2 <= area.height) scroller.scrollTop += overBottom;
    else if (overTop > 0) scroller.scrollTop -= overTop;
    else if (overBottom > 0) scroller.scrollTop += overBottom; // 영역보다 크면 아랫부분(커서 쪽) 우선
  }, [ref]);

  useEffect(() => {
    if (!enabled) return;
    reveal();
    const timer = setTimeout(reveal, KEYBOARD_ANIM_MS);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', reveal);
    return () => {
      clearTimeout(timer);
      vv?.removeEventListener('resize', reveal);
    };
  }, [enabled, reveal]);

  return reveal;
}
