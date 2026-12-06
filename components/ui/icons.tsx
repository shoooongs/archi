// 앱 전체에서 쓰는 선 아이콘. 색은 부모의 text 색(currentColor)을 따른다.

import type { ReactNode } from 'react';

function Icon({ size, strokeWidth = 1.8, children }: { size: number; strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden
    >
      {children}
    </svg>
  );
}

export const DotsIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
  </svg>
);

export const SendIcon = () => (
  <Icon size={15} strokeWidth={2}><path d="M12 19V5M5 12l7-7 7 7" /></Icon>
);

export const BackIcon = () => (
  <Icon size={18}><path d="M19 12H5M12 19l-7-7 7-7" /></Icon>
);

export const ExportIcon = () => (
  <Icon size={15} strokeWidth={1.9}><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 10l5 5 5-5M12 15V3" /></Icon>
);

export const PlusIcon = () => (
  <Icon size={13} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Icon>
);
