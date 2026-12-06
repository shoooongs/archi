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

export const MenuIcon = () => (
  <Icon size={18}><path d="M3 6h18M3 12h18M3 18h18" /></Icon>
);

export const DocIcon = () => (
  <Icon size={17}>
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <path d="M13 2v7h7M9 14h6M9 18h6" />
  </Icon>
);

export const ChatIcon = () => (
  <Icon size={17}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></Icon>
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

export const CloseIcon = ({ size = 15 }: { size?: number }) => (
  <Icon size={size} strokeWidth={2}><path d="M18 6 6 18M6 6l12 12" /></Icon>
);

export const CheckIcon = () => (
  <Icon size={13} strokeWidth={2.5}><path d="M20 6 9 17l-5-5" /></Icon>
);

export const PlusIcon = () => (
  <Icon size={13} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Icon>
);

export const FolderIcon = () => (
  <Icon size={14} strokeWidth={1.7}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></Icon>
);

export const TrashIcon = () => (
  <Icon size={14} strokeWidth={1.7}>
    <path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Icon>
);

export const GearIcon = () => (
  <Icon size={15} strokeWidth={1.6}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </Icon>
);

export const MoonIcon = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const SunIcon = () => (
  <Icon size={13} strokeWidth={2}>
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </Icon>
);
