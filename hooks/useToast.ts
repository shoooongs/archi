import { useEffect, useRef, useState } from 'react';

const SHOW_MS = 2000;
const FADE_MS = 300;

/** 잠깐 떴다 사라지는 안내 문구. message가 있으면 렌더하고 visible로 페이드한다. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clear() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function show(msg: string) {
    clear();
    setMessage(msg);
    setVisible(false);
    // 다음 프레임에 visible을 켜야 페이드 인 transition이 걸린다
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    timers.current.push(
      setTimeout(() => setVisible(false), SHOW_MS),
      setTimeout(() => setMessage(null), SHOW_MS + FADE_MS),
    );
  }

  useEffect(() => clear, []);

  return { message, visible, show };
}
