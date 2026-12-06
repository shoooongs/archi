import { useEffect, type RefObject } from 'react';

/** enabled인 동안 ref 바깥을 누르면 onOutside를 부른다 (드롭다운 닫기용). */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  onOutside: () => void,
) {
  useEffect(() => {
    if (!enabled) return;
    function handle(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener('pointerdown', handle);
    return () => document.removeEventListener('pointerdown', handle);
  }, [ref, enabled, onOutside]);
}
