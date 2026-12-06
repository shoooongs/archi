export type MemoStatus = 'DUMP' | 'OFF' | 'PUBLISH';

export interface MemoItem {
  id: string;
  text: string;
  title: string | null;
  status: MemoStatus;
  createdAt: number;
  folderId: string | null;
  isDeleted: boolean;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export type FontFamily = 'sans' | 'serif' | 'mono';
export type FontSize = 'sm' | 'base' | 'lg' | 'xl';

export interface AppSettings {
  fontFamily: FontFamily;
  fontSize: FontSize;
  hideOff: boolean;
  darkMode: boolean;
}

/** 'all' = 모든 메모, 'trash' = 휴지통, 그 밖의 문자열 = 폴더 id */
export type ViewId = string;
