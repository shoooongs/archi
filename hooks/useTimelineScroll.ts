import { useEffect, useRef, type RefObject } from 'react';

const PANEL_SLIDE_MS = 340; // 타임라인 ↔ Published 슬라이드 시간보다 살짝 길게

interface Options {
  ready: boolean;          // 저장 데이터를 다 불러왔는지
  count: number;           // 보이는 메모 수
  viewKey: string;         // 폴더·휴지통 전환 감지용
  timelineVisible: boolean;
}

/** 타임라인은 채팅처럼 최신 메모(맨 아래)에 붙어 있게 한다. */
export function useTimelineScroll(listRef: RefObject<HTMLDivElement | null>, opts: Options) {
  const { ready, count, viewKey, timelineVisible } = opts;
  const prev = useRef({ count, viewKey, ready });

  // 첫 진입·폴더 전환: 레이아웃이 확정된 다음 프레임에 맨 아래로 (double rAF)
  useEffect(() => {
    if (!ready) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => jump(listRef.current));
    });
    return () => cancelAnimationFrame(id);
  }, [listRef, ready, viewKey]);

  // 새 메모 등록: 부드럽게 맨 아래로.
  // 처음 불러올 때나 폴더를 바꿔서 개수가 늘어난 건 위 effect가 맡으니 제외한다.
  useEffect(() => {
    const p = prev.current;
    const added = ready && p.ready && p.viewKey === viewKey && count > p.count;
    prev.current = { count, viewKey, ready };
    if (!added) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
      });
    });
    return () => cancelAnimationFrame(id);
  }, [listRef, count, viewKey, ready]);

  // Published에서 돌아올 때: 슬라이드가 끝난 뒤 맨 아래로
  useEffect(() => {
    if (!timelineVisible) return;
    const id = setTimeout(() => jump(listRef.current), PANEL_SLIDE_MS);
    return () => clearTimeout(id);
  }, [listRef, timelineVisible]);
}

function jump(el: HTMLDivElement | null) {
  if (el) el.scrollTop = el.scrollHeight;
}
