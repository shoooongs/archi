import type { AppSettings, FontFamily, FontSize } from './types';

export const DEFAULT_SETTINGS: AppSettings = {
  fontFamily: 'sans',
  fontSize:   'base',
  hideOff:    false,
  darkMode:   false,
  winter:     false,
};

export const FONT_FAMILY: Record<FontFamily, { label: string; css: string }> = {
  sans:  { label: '고딕', css: 'var(--font-pretendard), ui-sans-serif, system-ui, sans-serif' },
  serif: { label: '명조', css: '"Nanum Myeongjo", Georgia, ui-serif, serif' },
  mono:  { label: '모노', css: 'var(--font-geist-mono), ui-monospace, "Courier New", monospace' },
};

export const FONT_SIZE: Record<FontSize, { label: string; css: string }> = {
  sm:   { label: 'S',  css: '0.75rem'  }, // 12px
  base: { label: 'M',  css: '0.875rem' }, // 14px (기본값)
  lg:   { label: 'L',  css: '1rem'     }, // 16px
  xl:   { label: 'XL', css: '1.125rem' }, // 18px
};

/** 저장된 설정에서 지금 쓰는 키만 골라낸다 (예전 배경 설정 같은 키는 버림). */
export function normalizeSettings(raw: unknown): AppSettings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const isKeyOf = <T extends object>(obj: T, k: unknown): k is keyof T =>
    typeof k === 'string' && k in obj;
  return {
    fontFamily: isKeyOf(FONT_FAMILY, s.fontFamily) ? s.fontFamily : DEFAULT_SETTINGS.fontFamily,
    fontSize:   isKeyOf(FONT_SIZE, s.fontSize) ? s.fontSize : DEFAULT_SETTINGS.fontSize,
    hideOff:    typeof s.hideOff === 'boolean' ? s.hideOff : DEFAULT_SETTINGS.hideOff,
    darkMode:   typeof s.darkMode === 'boolean' ? s.darkMode : DEFAULT_SETTINGS.darkMode,
    // 예전 이름(christmas)으로 저장된 값도 이어받는다
    winter:     typeof s.winter === 'boolean' ? s.winter
              : typeof s.christmas === 'boolean' ? s.christmas : DEFAULT_SETTINGS.winter,
  };
}
