'use client';

import { useEffect, useRef } from 'react';
import { StoreProvider, useStore } from '@/lib/store';
import { FONT_FAMILY, FONT_SIZE } from '@/lib/settings';
import { useKeyboardViewport } from '@/hooks/useKeyboardViewport';
import MemoScreen from '@/components/MemoScreen';
import WinterSky from '@/components/ui/WinterSky';

function AppShell() {
  const { settings } = useStore().state;
  const shellRef = useRef<HTMLDivElement>(null);
  useKeyboardViewport(shellRef);

  // 테마는 <html>에 class로 걸어야 화면 밖 영역(바운스·주소창 뒤)까지 같은 색이 된다.
  // 윈터는 어두운 밤하늘이라 다크 스타일을 같이 켠다.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.darkMode || settings.winter);
    root.classList.toggle('winter', settings.winter);
  }, [settings.darkMode, settings.winter]);

  // iOS 26 Safari는 theme-color를 무시하고, 화면 가장자리에 붙은 fixed 요소(=이 셸)의 배경색으로
  // 위쪽 시계 줄과 아래 주소창 뒤를 칠한다. 투명이면 라이트 모드에서 흰색이 돼서
  // 테마마다 불투명한 색을 꼭 지정한다 (윈터 하늘의 위·아래 끝 색과 같은 #0b1530).
  return (
    <div
      ref={shellRef}
      className="fixed inset-0 flex flex-col overflow-hidden bg-stone-50 dark:bg-neutral-950 winter:bg-[#0b1530]"
      style={{ fontFamily: FONT_FAMILY[settings.fontFamily].css, fontSize: FONT_SIZE[settings.fontSize].css }}
    >
      {settings.winter && <WinterSky />}
      <div className="relative flex flex-col flex-1 overflow-hidden">
        <MemoScreen />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
