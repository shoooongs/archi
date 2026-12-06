'use client';

import { useEffect } from 'react';
import { StoreProvider, useStore } from '@/lib/store';
import { FONT_FAMILY, FONT_SIZE } from '@/lib/settings';
import MemoScreen from '@/components/MemoScreen';

function AppShell() {
  const { settings } = useStore().state;

  // 다크 모드는 <html>에 class로 걸어야 화면 밖 영역(바운스·주소창 뒤)까지 같은 색이 된다
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden bg-stone-100 dark:bg-neutral-950 transition-colors duration-200"
      style={{ fontFamily: FONT_FAMILY[settings.fontFamily].css, fontSize: FONT_SIZE[settings.fontSize].css }}
    >
      <div className="flex flex-col flex-1 overflow-hidden bg-white/55 dark:bg-neutral-950/80">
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
