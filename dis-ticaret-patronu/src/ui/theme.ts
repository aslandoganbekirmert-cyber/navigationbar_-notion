import type { Mode } from '@/game/types';

export const colors = {
  bg: '#FBF7EE',
  card: '#FFFFFF',
  ink: '#1D2B33',
  mute: '#56656C',
  line: '#E6DDC6',
  sea: '#A7D6E4',
  land: '#F1E6C8',
  edge: '#D3C190',
  depot: '#8A5A00',
  profit: '#137A3A',
  warn: '#B4261A',
  warnBg: '#FDECEA',
};

export const modeColor: Record<Mode, string> = {
  gemi: '#1561A3',
  tir: '#C9471A',
  tren: '#6E42A8',
  ucak: '#0B7F64',
  roro: '#A0306B',
};

export const riskLabel = { dusuk: 'Düşük risk', orta: 'Orta risk', yuksek: 'Yüksek risk' } as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };
export const radius = { s: 10, m: 14, pill: 999 };
