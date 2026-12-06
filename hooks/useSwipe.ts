import { useRef, type PointerEvent } from 'react';

const AXIS_LOCK_PX = 8;   // 이만큼 움직여야 가로/세로 방향을 판단
const TRIGGER_PX   = 40;  // 이 이상 밀고 놓으면 동작 실행
const MAX_PX       = 120; // 최대로 밀리는 거리
const TAP_PX       = 10;  // 이보다 덜 움직이면 탭으로 본다
const EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

interface SwipeOptions {
  disabled?: boolean;
  canSwipeRight: boolean;
  onTap: () => void;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

/**
 * 메모 한 줄을 좌우로 미는 제스처.
 * 매 프레임 리렌더를 피하려고 state 대신 ref로 DOM 스타일을 바로 바꾼다.
 * - contentRef: 손가락을 따라 움직이는 본문
 * - leftRef / rightRef: 밀면 드러나는 왼쪽(오른쪽으로 밀 때)·오른쪽(왼쪽으로 밀 때) 배경
 */
export function useSwipe({ disabled, canSwipeRight, onTap, onSwipeLeft, onSwipeRight }: SwipeOptions) {
  const contentRef = useRef<HTMLDivElement>(null);
  const leftRef    = useRef<HTMLDivElement>(null);
  const rightRef   = useRef<HTMLDivElement>(null);
  const gesture    = useRef({ active: false, swiping: false, startX: 0, startY: 0 });

  function setPanel(el: HTMLDivElement | null, width: number) {
    if (!el) return;
    el.style.width   = `${width}px`;
    el.style.opacity = width > 0 ? '1' : '0';
  }

  function setTransition(value: string) {
    if (contentRef.current) contentRef.current.style.transition = value && `transform ${value}`;
    for (const el of [leftRef.current, rightRef.current]) {
      if (el) el.style.transition = value && `width ${value}, opacity ${value}`;
    }
  }

  function moveTo(offset: number) {
    if (contentRef.current) contentRef.current.style.transform = `translateX(${offset}px)`;
    setPanel(rightRef.current, Math.max(0, -offset));
    setPanel(leftRef.current,  Math.max(0, offset));
  }

  function springBack() {
    setTransition(`0.28s ${EASE}`);
    moveTo(0);
  }

  function onPointerDown(e: PointerEvent) {
    // 다른 메모를 제자리 편집 중이면 첫 탭은 편집 종료(blur)에만 쓴다.
    // (아래 입력창에 포커스가 있는 건 상관없이 바로 탭이 먹혀야 한다)
    if (document.activeElement?.closest('[data-inline-editor]')) return;
    gesture.current = { active: true, swiping: false, startX: e.clientX, startY: e.clientY };
    setTransition('');
  }

  function onPointerMove(e: PointerEvent) {
    const g = gesture.current;
    if (!g.active) return;
    const dx = e.clientX - g.startX;
    if (!g.swiping) {
      const absDx = Math.abs(dx);
      const absDy = Math.abs(e.clientY - g.startY);
      if (absDx < AXIS_LOCK_PX && absDy < AXIS_LOCK_PX) return;
      // 확실히 세로 방향이면 스크롤에 양보
      if (absDy > absDx * 1.5) { g.active = false; return; }
      g.swiping = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    moveTo(Math.max(-MAX_PX, Math.min(canSwipeRight ? MAX_PX : 0, dx)));
  }

  function onPointerUp(e: PointerEvent) {
    const g = gesture.current;
    if (!g.active) return;
    g.active = false;
    const dx = e.clientX - g.startX;
    if (!g.swiping && Math.abs(dx) < TAP_PX) { onTap(); return; }
    if (dx <= -TRIGGER_PX) onSwipeLeft();
    else if (dx >= TRIGGER_PX && canSwipeRight) onSwipeRight();
    springBack();
  }

  function onPointerCancel() {
    gesture.current.active = false;
    springBack();
  }

  const handlers = disabled ? {} : { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
  return { contentRef, leftRef, rightRef, handlers };
}
