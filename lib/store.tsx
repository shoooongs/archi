'use client';

import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppSettings, Folder, MemoItem } from './types';
import { DEFAULT_SETTINGS, normalizeSettings } from './settings';
import { applyDraft, clearDraft } from './draft';

const STORAGE_KEY = 'mind-dump-v1';

interface State {
  memos: MemoItem[];
  folders: Folder[];
  settings: AppSettings;
  isHydrated: boolean;
}

type MemoPatch = Partial<Pick<MemoItem, 'text' | 'title' | 'status' | 'folderId' | 'isDeleted'>>;
type Snapshot  = Pick<State, 'memos' | 'folders' | 'settings'>;
export type ImportMode = 'overwrite' | 'merge';

type Action =
  | { type: 'ADD_MEMO';        text: string; folderId: string | null }
  | { type: 'UPDATE_MEMO';     id: string; patch: MemoPatch }
  | { type: 'DELETE_MEMO';     id: string }
  | { type: 'ADD_FOLDER';      id: string; name: string }
  | { type: 'RENAME_FOLDER';   id: string; name: string }
  | { type: 'DELETE_FOLDER';   id: string }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<AppSettings> }
  | { type: 'LOAD';            data: Snapshot };

// ─── 저장 데이터 정규화 ───────────────────────────────────────────────────────
// 예전 버전에서 저장된 데이터나 가져오기한 JSON에 빠진 필드를 기본값으로 채운다.

type Raw = Record<string, unknown>;

function normalizeMemo(raw: Raw): MemoItem {
  return {
    id:        String(raw.id ?? ''),
    text:      String(raw.text ?? ''),
    title:     raw.title != null ? String(raw.title) : null,
    status:    raw.status === 'OFF' || raw.status === 'PUBLISH' ? raw.status : 'DUMP',
    createdAt: Number(raw.createdAt ?? 0),
    folderId:  raw.folderId != null ? String(raw.folderId) : null,
    isDeleted: Boolean(raw.isDeleted),
  };
}

function normalizeFolder(raw: Raw): Folder {
  return {
    id:        String(raw.id ?? ''),
    name:      String(raw.name ?? ''),
    createdAt: Number(raw.createdAt ?? 0),
  };
}

function parseSnapshot(parsed: Raw): Snapshot {
  return {
    memos:    Array.isArray(parsed.memos)   ? (parsed.memos   as Raw[]).map(normalizeMemo)   : [],
    folders:  Array.isArray(parsed.folders) ? (parsed.folders as Raw[]).map(normalizeFolder) : [],
    settings: normalizeSettings(parsed.settings),
  };
}

/** 처음 여는 사람에게만 보여 줄 예시 메모 */
function demoSnapshot(): Snapshot {
  const now = Date.now();
  const day = 86_400_000;
  const demo = (n: number, text: string, ago: number): MemoItem =>
    ({ id: `demo-${n}`, text, title: null, status: 'DUMP', createdAt: now - ago, folderId: null, isDeleted: false });
  return {
    memos: [
      demo(1, '오늘 아침 커피를 마시며 생각했는데, 결국 중요한 건 매일 조금씩 나아지는 것 같다.', day * 3),
      demo(2, '생각을 그냥 흘려보내는 게 아니라 어딘가 잡아두는 게 필요하다. 너무 복잡하지 않게, 딱 필요한 것만.', day * 2),
      demo(3, '루틴보다는 루틴을 만들어가는 과정 자체가 나를 바꾸는 것 같다. 완벽한 루틴을 기다리지 말고 지금 당장 시작해야 한다.', day),
      demo(4, '책 읽기, 운동, 글쓰기 — 이 세 가지만 매일 해도 뭔가 달라질 것 같은데. 막상 실천하는 건 왜 이렇게 어렵지.', 3_600_000),
    ],
    folders:  [],
    settings: DEFAULT_SETTINGS,
  };
}

function loadFromStorage(): Snapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return demoSnapshot();
    const saved = parseSnapshot(JSON.parse(raw) as Raw);
    return { ...saved, memos: applyDraft(saved.memos) };
  } catch {
    return demoSnapshot();
  }
}

// HTTP 환경(폰에서 로컬 접속)엔 crypto.randomUUID가 없어서 직접 만든다.
function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_MEMO': {
      const memo: MemoItem = {
        id: newId('m'), text: action.text, title: null, status: 'DUMP',
        createdAt: Date.now(), folderId: action.folderId, isDeleted: false,
      };
      return { ...state, memos: [...state.memos, memo] };
    }
    case 'UPDATE_MEMO':
      return { ...state, memos: state.memos.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m)) };
    case 'DELETE_MEMO':
      return { ...state, memos: state.memos.filter((m) => m.id !== action.id) };
    case 'ADD_FOLDER':
      return { ...state, folders: [...state.folders, { id: action.id, name: action.name, createdAt: Date.now() }] };
    case 'RENAME_FOLDER':
      return { ...state, folders: state.folders.map((f) => (f.id === action.id ? { ...f, name: action.name } : f)) };
    case 'DELETE_FOLDER':
      return {
        ...state,
        folders: state.folders.filter((f) => f.id !== action.id),
        // 폴더가 없어지면 그 안의 메모는 '모든 메모'로 돌아간다
        memos: state.memos.map((m) => (m.folderId === action.id ? { ...m, folderId: null } : m)),
      };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'LOAD':
      return { ...action.data, isHydrated: true };
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────

interface StoreCtx {
  state: State;
  addMemo:        (text: string, folderId: string | null) => void;
  updateMemo:     (id: string, patch: MemoPatch) => void;
  deleteMemo:     (id: string) => void;
  /** 새 폴더 id를 돌려준다 (만들자마자 그 탭으로 이동하려고) */
  addFolder:      (name: string) => string;
  renameFolder:   (id: string, name: string) => void;
  deleteFolder:   (id: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  exportJson:     () => string;
  /** 잘못된 JSON이면 Error를 던진다 (메시지를 그대로 화면에 보여 줘도 됨). */
  importJson:     (json: string, mode: ImportMode) => void;
}

const StoreContext = createContext<StoreCtx | null>(null);

const INITIAL_STATE: State = { memos: [], folders: [], settings: DEFAULT_SETTINGS, isHydrated: false };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  // localStorage는 브라우저에만 있으니 마운트 뒤에 불러온다
  useEffect(() => {
    dispatch({ type: 'LOAD', data: loadFromStorage() });
  }, []);

  useEffect(() => {
    if (!state.isHydrated) return;
    const { memos, folders, settings } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ memos, folders, settings }));
    clearDraft(); // 원본이 저장된 뒤에만 임시본을 지운다
  }, [state]);

  const value = useMemo<StoreCtx>(() => ({
    state,
    addMemo:        (text, folderId) => dispatch({ type: 'ADD_MEMO', text, folderId }),
    updateMemo:     (id, patch)      => dispatch({ type: 'UPDATE_MEMO', id, patch }),
    deleteMemo:     (id)             => dispatch({ type: 'DELETE_MEMO', id }),
    addFolder: (name) => {
      const id = newId('f');
      dispatch({ type: 'ADD_FOLDER', id, name });
      return id;
    },
    renameFolder:   (id, name)       => dispatch({ type: 'RENAME_FOLDER', id, name }),
    deleteFolder:   (id)             => dispatch({ type: 'DELETE_FOLDER', id }),
    updateSettings: (patch)          => dispatch({ type: 'UPDATE_SETTINGS', patch }),
    exportJson: () => {
      const { memos, folders, settings } = state;
      return JSON.stringify({ memos, folders, settings }, null, 2);
    },
    importJson: (json, mode) => {
      let parsed: Raw;
      try {
        parsed = JSON.parse(json) as Raw;
      } catch {
        throw new Error('JSON 파싱 오류. 형식을 확인해 주세요.');
      }
      if (!Array.isArray(parsed.memos)) throw new Error('올바른 Archi JSON 형식이 아닙니다.');
      const incoming = parseSnapshot(parsed);

      if (mode === 'overwrite') {
        dispatch({ type: 'LOAD', data: incoming });
        return;
      }
      const memoIds   = new Set(state.memos.map((m) => m.id));
      const folderIds = new Set(state.folders.map((f) => f.id));
      dispatch({
        type: 'LOAD',
        data: {
          // 타임라인은 배열 순서대로 그리니까 합친 뒤 작성 시간순으로 다시 정렬
          memos:    [...state.memos, ...incoming.memos.filter((m) => !memoIds.has(m.id))]
                      .sort((a, b) => a.createdAt - b.createdAt),
          folders:  [...state.folders, ...incoming.folders.filter((f) => !folderIds.has(f.id))],
          settings: state.settings,
        },
      });
    },
  }), [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
