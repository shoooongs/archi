'use client';

import { useState, type ReactNode } from 'react';
import { useStore, type ImportMode } from '@/lib/store';
import { FONT_FAMILY, FONT_SIZE } from '@/lib/settings';
import { copyText, downloadText } from '@/lib/file';
import type { FontFamily, FontSize } from '@/lib/types';
import { CloseIcon, MoonIcon, SunIcon } from '@/components/ui/icons';

const pill     = 'px-3 py-1 text-xs rounded-full border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
const active   = 'bg-black/80 text-white border-black/80 dark:bg-white/90 dark:text-neutral-900 dark:border-white/90';
const inactive = 'text-black/50 border-black/15 hover:border-black/35 hover:text-black/70 dark:text-white/45 dark:border-white/15 dark:hover:border-white/35 dark:hover:text-white/70';

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { state, updateSettings } = useStore();
  const { settings } = state;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5 bg-black/45" onClick={onClose}>
      <div
        role="dialog"
        aria-label="설정"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] max-h-[calc(100dvh-3rem)] flex flex-col rounded-2xl overflow-hidden shadow-2xl bg-white border border-black/8 dark:bg-neutral-900 dark:border-white/12"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0 border-black/6 dark:border-white/8">
          <span className="text-sm font-semibold text-black/75 dark:text-white/80">설정</span>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-full transition-colors text-black/35 hover:text-black/65 hover:bg-black/6 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/10"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="px-5 py-5 flex flex-col gap-4 overflow-y-auto">
          <Row label="모드">
            <button onClick={() => updateSettings({ darkMode: !settings.darkMode })} className={`flex items-center gap-1.5 ${pill} ${active}`}>
              {settings.darkMode ? <SunIcon /> : <MoonIcon />}
              <span>{settings.darkMode ? '라이트 모드' : '다크 모드'}</span>
            </button>
          </Row>

          <Row label="서체">
            {(Object.keys(FONT_FAMILY) as FontFamily[]).map((f) => (
              <button key={f} onClick={() => updateSettings({ fontFamily: f })}
                className={`${pill} ${settings.fontFamily === f ? active : inactive}`}>
                {FONT_FAMILY[f].label}
              </button>
            ))}
          </Row>

          <Row label="크기">
            {(Object.keys(FONT_SIZE) as FontSize[]).map((s) => (
              <button key={s} onClick={() => updateSettings({ fontSize: s })}
                className={`${pill} ${settings.fontSize === s ? active : inactive}`}>
                {FONT_SIZE[s].label}
              </button>
            ))}
          </Row>

          <Row label="표시">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.hideOff}
                onChange={(e) => updateSettings({ hideOff: e.target.checked })}
                className="w-3.5 h-3.5 cursor-pointer accent-black dark:accent-white"
              />
              <span className="text-xs text-black/50 dark:text-white/50">OFF 된 메모 숨기기</span>
            </label>
          </Row>

          <DataSection />
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-xs w-10 shrink-0 tracking-wide text-black/35 dark:text-white/40">{label}</span>
      <div className="flex items-center gap-1.5 flex-wrap">{children}</div>
    </div>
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
    <div className="border-t pt-4 flex flex-col gap-3 border-black/6 dark:border-white/8">
      <span className="text-[0.6rem] font-semibold tracking-[0.18em] uppercase text-black/20 dark:text-white/25">
        데이터 관리
      </span>

      <Row label="백업">
        <button onClick={copy} className={`${pill} ${inactive}`}>JSON 복사</button>
        <button onClick={saveFile} className={`${pill} ${inactive}`}>파일 저장</button>
      </Row>

      <div className="flex flex-col gap-2">
        <span className="text-xs tracking-wide text-black/35 dark:text-white/40">가져오기</span>
        <textarea
          value={pasted}
          onChange={(e) => { setPasted(e.target.value); setNotice(null); }}
          placeholder="백업한 JSON을 붙여넣으세요..."
          rows={3}
          spellCheck={false}
          className="w-full text-xs p-2.5 rounded-xl border resize-none outline-none font-mono leading-relaxed transition-colors bg-black/[0.03] border-black/10 text-black/60 placeholder:text-black/20 focus:border-black/22 dark:bg-white/[0.04] dark:border-white/10 dark:text-white/65 dark:placeholder:text-white/22 dark:focus:border-white/22"
        />
        <div className="flex gap-2">
          <button onClick={() => runImport('overwrite')} disabled={!pasted.trim()} className={`${pill} ${inactive} flex-1`}>덮어쓰기</button>
          <button onClick={() => runImport('merge')} disabled={!pasted.trim()} className={`${pill} ${inactive} flex-1`}>합치기</button>
        </div>
      </div>

      {notice && (
        <p className={`text-[0.72rem] leading-snug ${notice.error ? 'text-red-500 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
          {notice.text}
        </p>
      )}
    </div>
  );
}
