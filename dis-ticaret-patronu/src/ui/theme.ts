import type { Mode } from '@/game/types';

/** Komuta Odası · Gece Nöbeti paleti (docs/KARARLAR.md, 2026-12-06). */
export const colors = {
  bg: '#060C16',
  panel: '#0A1424',
  card: '#0E1A2E',
  ink: '#E6EEF8',
  mute: '#7F93AD',
  line: '#1A2C46',
  sea: '#07101D',
  land: '#13233A',
  edge: '#24395A',
  gold: '#E2B65C',
  cyan: '#4FC3FF',
  depot: '#E2B65C',
  profit: '#5BE3A0',
  warn: '#FF6B5E',
  warnBg: '#2A1418',
};

export const modeColor: Record<Mode, string> = {
  gemi: '#4FC3FF',
  tir: '#E2B65C',
  tren: '#B9A7FF',
  ucak: '#5BE3A0',
  roro: '#FF8FC7',
};

export const riskLabel = { dusuk: 'Düşük risk', orta: 'Orta risk', yuksek: 'Yüksek risk' } as const;

/**
 * Oyuna özgü yazı tipleri (assets/fonts): Patron Sans (Inter türevi), Patron Başlık (Saira Semi Condensed türevi), OFL.
 * Özel yazı tipinde fontWeight kullanma: kalınlık aileden gelir.
 */
export const font = {
  body: 'PatronSans-Regular',
  semi: 'PatronSans-SemiBold',
  bold: 'PatronSans-Bold',
  /** Sıkı, düz başlık ve büyük rakamlar. */
  display: 'PatronBaslik-Bold',
  displayX: 'PatronBaslik-ExtraBold',
};

export const FONT_FILES = {
  'PatronSans-Regular': require('../../assets/fonts/PatronSans-Regular.ttf'),
  'PatronSans-SemiBold': require('../../assets/fonts/PatronSans-SemiBold.ttf'),
  'PatronSans-Bold': require('../../assets/fonts/PatronSans-Bold.ttf'),
  'PatronBaslik-Bold': require('../../assets/fonts/PatronBaslik-Bold.ttf'),
  'PatronBaslik-ExtraBold': require('../../assets/fonts/PatronBaslik-ExtraBold.ttf'),
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };
export const radius = { s: 6, m: 8, pill: 999 };
