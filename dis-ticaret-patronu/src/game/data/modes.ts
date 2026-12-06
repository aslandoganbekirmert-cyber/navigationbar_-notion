import type { Mode } from '../types';

export interface ModeInfo {
  name: string;
  dash?: string;
  color: string;
  volumes: string[];
  /** 1 TEU (ya da 1 tır) başına günlük kiralık navlun (TL). */
  freightPerDay: number;
}

export const MODES: Record<Mode, ModeInfo> = {
  gemi: { name: 'Gemi', dash: '10 7', color: '#4FC3FF', volumes: ["20' konteyner", "40' High Cube"], freightPerDay: 1_900 },
  tir: { name: 'Tır', color: '#E2B65C', volumes: ['Parsiyel', 'Komple tır'], freightPerDay: 9_500 },
  tren: { name: 'Tren', dash: '2 6', color: '#B9A7FF', volumes: ["40' High Cube"], freightPerDay: 3_400 },
  ucak: { name: 'Uçak', dash: '1 7', color: '#5BE3A0', volumes: ['Hava kargo'], freightPerDay: 60_000 },
  roro: { name: 'Ro-Ro', dash: '12 4 3 4', color: '#FF8FC7', volumes: ['Tır dorsesi'], freightPerDay: 14_000 },
};

/** Hacmin mal bedeline etkisi ve depoda kapladığı yer (TEU). */
export const VOLUMES: Record<string, { factor: number; teu: number }> = {
  Parsiyel: { factor: 0.5, teu: 0.5 },
  'Komple tır': { factor: 1, teu: 1 },
  "20' konteyner": { factor: 1, teu: 1 },
  "40' High Cube": { factor: 1.8, teu: 2 },
  'Hava kargo': { factor: 0.6, teu: 0.3 },
  'Tır dorsesi': { factor: 1, teu: 1 },
};
