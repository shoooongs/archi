'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useStore, type ImportMode } from '@/lib/store';
import { FONT_FAMILY, FONT_SIZE } from '@/lib/settings';
import { copyText, downloadText } from '@/lib/file';
import type { FontFamily, FontSize } from '@/lib/types';

// 메모 목록과 같은 결: 모서리 없이, 글자와 얇은 구분선만으로.
// 고른 값은 진하게, 나머지는 흐리게.
const option = (on: boolean) =>
  `py-1 text-[0.8rem] transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${on
    ? 'font-semibold text-black/85 dark:text-white/90'
    : 'text-black/30 hover:text-black/60 dark:text-white/35 dark:hover:text-white/65'}`;
const textBtn = option(false);

interface SettingsModalProps {
  onClose: () => void;
  /** 휴지통 보기로 전환 (모달은 닫힌다) */
  onOpenTrash: () => void;
  /** 폴더를 지운 뒤 — 지금 보던 폴더면 '모든 메모'로 돌아가게 */
  onFolderDeleted: (id: string) => void;
}

/** ⋯ 버튼으로 여는 설정: 화면 · 폴더 · 휴지통 · 데이터 */
export default function SettingsModal({ onClose, onOpenTrash, onFolderDeleted }: SettingsModalProps) {
  const { state, updateSettings } = useStore();
  const { settings } = state;
  const theme = settings.winter ? 'winter' : settings.darkMode ? 'dark' : 'light';
  const trashCount = state.memos.filter((m) => m.isDeleted).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5 bg-black/45" onClick={onClose}>
      <div
        role="dialog"
        aria-label="설정"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[360px] max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden bg-white dark:bg-neutral-950 winter:bg-[#0f1d42]"
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0">
          <span className="font-semibold text-black/85 dark:text-white/90">설정</span>
          <button onClick={onClose} className={textBtn}>닫기</button>
        </div>
        <Divider />

        <div className="overflow-y-auto pb-2">
          <Row label="모드">
            <button onClick={() => updateSettings({ darkMode: false, winter: false })} className={option(theme === 'light')}>라이트</button>
            <button onClick={() => updateSettings({ darkMode: true, winter: false })} className={option(theme === 'dark')}>다크</button>
            <button onClick={() => updateSettings({ winter: true })} className={option(theme === 'winter')}>윈터</button>
          </Row>

          <Row label="서체">
            {(Object.keys(FONT_FAMILY) as FontFamily[]).map((f) => (
              <button key={f} onClick={() => updateSettings({ fontFamily: f })} className={option(settings.fontFamily === f)}>
                {FONT_FAMILY[f].label}
              </button>
            ))}
          </Row>

          <Row label="크기">
            {(Object.keys(FONT_SIZE) as FontSize[]).map((s) => (
              <button key={s} onClick={() => updateSettings({ fontSize: s })} className={option(settings.fontSize === s)}>
                {FONT_SIZE[s].label}
              </button>
            ))}
          </Row>

          <Row label="OFF 메모">
            <button onClick={() => updateSettings({ hideOff: false })} className={option(!settings.hideOff)}>보이기</button>
            <button onClick={() => updateSettings({ hideOff: true })} className={option(settings.hideOff)}>숨기기</button>
          </Row>

          <FolderSection onDeleted={onFolderDeleted} />

          <SectionTitle>휴지통</SectionTitle>
          <button
            onClick={() => { onOpenTrash(); onClose(); }}
            className="w-full flex items-center justify-between px-5 py-3.5 text-left text-[0.85rem] transition-colors text-black/75 hover:bg-black/[0.03] dark:text-white/80 dark:hover:bg-white/[0.04]"
          >
            <span>휴지통 보기</span>
            <span className="text-[0.8rem] text-black/30 dark:text-white/35">{trashCount}개 ›</span>
          </button>
          <Divider />

          <DataSection />
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="mx-5 h-px bg-black/[0.06] dark:bg-white/[0.08]" />;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="px-5 pt-6 pb-1 text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-black/25 dark:text-white/30">
      {children}
    </p>
  );
}

/** 왼쪽 이름, 오른쪽 고를 수 있는 값들. 아래엔 메모처럼 얇은 선. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-4 px-5 py-3">
        <span className="text-[0.85rem] shrink-0 text-black/75 dark:text-white/80">{label}</span>
        <div className="flex items-center gap-3.5 flex-wrap justify-end">{children}</div>
      </div>
      <Divider />
    </>
  );
}

/** 폴더 목록과 삭제. 추가는 상단 탭 끝의 + 에서, 이름 수정은 탭을 한 번 더 눌러서. */
function FolderSection({ onDeleted }: { onDeleted: (id: string) => void }) {
  const { state, deleteFolder } = useStore();
  const { folders } = state;

  return (
    <>
      <SectionTitle>폴더</SectionTitle>
      {folders.length === 0 ? (
        <>
          <p className="px-5 py-3.5 text-[0.8rem] text-black/35 dark:text-white/40">아직 폴더가 없어요. 상단 탭의 + 로 만들 수 있어요.</p>
          <Divider />
        </>
      ) : folders.map((f) => (
        <div key={f.id}>
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <span className="text-[0.85rem] truncate text-black/75 dark:text-white/80">{f.name}</span>
            <button
              onClick={() => {
                if (!confirm(`'${f.name}' 폴더를 지울까요? 안의 메모는 '모든 메모'로 옮겨져요.`)) return;
                deleteFolder(f.id);
                onDeleted(f.id);
              }}
              aria-label={`${f.name} 폴더 삭제`}
              className={`${textBtn} hover:!text-red-500`}
            >
              삭제
            </button>
          </div>
          <Divider />
        </div>
      ))}
    </>
  );
}

/** JSON 백업(복사·파일)과 가져오기(덮어쓰기·병합) */
function DataSection() {
  const { exportJson, importJson } = useStore();
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [pasted, setPasted] = useState('');

  async function copy() {
    await copyText(exportJson());
    setNotice({ text: '복사했어요.' });
  }

  function saveFile() {
    downloadText(`archi-${new Date().toISOString().slice(0, 10)}.json`, exportJson(), 'application/json');
  }

  function runImport(mode: ImportMode) {
    if (mode === 'overwrite' && !confirm('지금 메모를 모두 지우고 붙여넣은 데이터로 바꿀까요?')) return;
    try {
      importJson(pasted.trim(), mode);
      setPasted('');
      setNotice({ text: mode === 'overwrite' ? '덮어썼어요.' : '합쳤어요.' });
    } catch (err) {
      setNotice({ text: (err as Error).message, error: true });
    }
  }

  return (
    <>
      <SectionTitle>데이터</SectionTitle>
      <Row label="백업">
        <button onClick={copy} className={textBtn}>JSON 복사</button>
        <button onClick={saveFile} className={textBtn}>파일 저장</button>
      </Row>

      <div className="px-5 pt-3 pb-2">
        <span className="text-[0.85rem] text-black/75 dark:text-white/80">가져오기</span>
        <textarea
          value={pasted}
          onChange={(e) => { setPasted(e.target.value); setNotice(null); }}
          placeholder="백업한 JSON을 붙여넣으세요..."
          rows={3}
          spellCheck={false}
          className="mt-2 w-full text-xs p-2.5 resize-none outline-none font-mono leading-relaxed bg-black/[0.03] text-black/60 placeholder:text-black/25 dark:bg-white/[0.05] dark:text-white/65 dark:placeholder:text-white/25"
        />
        <div className="flex justify-end gap-3.5">
          <button onClick={() => runImport('overwrite')} disabled={!pasted.trim()} className={textBtn}>덮어쓰기</button>
          <button onClick={() => runImport('merge')} disabled={!pasted.trim()} className={textBtn}>합치기</button>
        </div>
        {notice && (
          <p className={`mt-1 text-[0.72rem] leading-snug ${notice.error ? 'text-red-500 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {notice.text}
          </p>
        )}
      </div>
    </>
  );
}
