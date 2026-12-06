import type { Mode } from '../types';

export interface ModeInfo {
  name: string;
  /** Haritadaki rota çizgisi için kesik çizgi deseni. */
  dash?: string;
  color: string;
  volumes: string[];
}

export const MODES: Record<Mode, ModeInfo> = {
  gemi: { name: 'Gemi', dash: '10 7', color: '#1561A3', volumes: ["20' konteyner", "40' High Cube"] },
  tir: { name: 'Tır', color: '#C9471A', volumes: ['Parsiyel', 'Komple tır'] },
  tren: { name: 'Tren', dash: '2 6', color: '#6E42A8', volumes: ["40' High Cube"] },
  ucak: { name: 'Uçak', dash: '1 7', color: '#0B7F64', volumes: ['Hava kargo'] },
  roro: { name: 'Ro-Ro', dash: '12 4 3 4', color: '#A0306B', volumes: ['Tır dorsesi'] },
};
