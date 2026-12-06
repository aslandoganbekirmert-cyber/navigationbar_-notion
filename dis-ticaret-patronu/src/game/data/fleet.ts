import type { Mode } from '../types';

export interface VehicleModel {
  id: string;
  name: string;
  mode: Mode;
  price: number;
  level: number;
  /** Kiralık navluna göre indirim. */
  freightCut: number;
  /** Aylık sabit gider (şoför, mürettebat, sigorta). */
  upkeep: number;
  speed: number;
  note: string;
  frigo?: boolean;
  reward?: string;
}

export const VEHICLES: VehicleModel[] = [
  { id: 'fortfmaks', name: 'Fort F-Maks 500', mode: 'tir', price: 3_400_000, level: 2, freightCut: 0.55, upkeep: 85_000, speed: 1, note: 'İlk kendi tırın. Navlun yerine yakıt ve şoför maaşı ödersin.' },
  { id: 'valvofx', name: 'Valvo FX 500 · frigo', mode: 'tir', price: 5_900_000, level: 3, freightCut: 0.6, upkeep: 95_000, speed: 1.05, frigo: true, note: 'Frigorifik dorse: narenciye ve peynir bozulmaz. Az yakar.' },
  { id: 'merkanaktor', name: 'Merkan Aktor 1853', mode: 'tir', price: 7_200_000, level: 4, freightCut: 0.65, upkeep: 100_000, speed: 1.1, note: 'Limandan konteyner çeker; liman ardiyesini azaltır.' },
  { id: 'skandar', name: 'Skandar R 770 V8 · Altın Seri', mode: 'tir', price: 0, level: 1, freightCut: 0.7, upkeep: 110_000, speed: 1.12, reward: 'lig', note: 'Satılmaz, kazanılır: aylık ligde 3 kez ilk 3’e gir. +%12 hız.' },
  { id: 'boeng73f', name: 'Boeng 73F', mode: 'ucak', price: 38_000_000, level: 5, freightCut: 0.65, upkeep: 900_000, speed: 1, note: '20 ton, Avrupa ve Körfez hattı. Hava navlunu −%65.' },
  { id: 'erbusa33f', name: 'Erbus A33F', mode: 'ucak', price: 96_000_000, level: 7, freightCut: 0.7, upkeep: 1_900_000, speed: 1.05, note: '65 ton, Uzak Doğu menzili.' },
  { id: 'besleyici', name: 'Besleyici · 1.100 TEU', mode: 'gemi', price: 420_000_000, level: 8, freightCut: 0.55, upkeep: 4_500_000, speed: 1, note: 'Akdeniz ve Karadeniz limanları; kendi vinci var.' },
  { id: 'panamaks', name: 'Panamaks · 4.500 TEU', mode: 'gemi', price: 1_650_000_000, level: 9, freightCut: 0.6, upkeep: 12_000_000, speed: 1.05, note: 'Kendi gemin: TEU başı navlun −%60.' },
];

export const VEHICLE_BY_ID: Record<string, VehicleModel> = Object.fromEntries(VEHICLES.map((v) => [v.id, v]));

export const CONTAINER = { price: 160_000, cut: 0.25, emptyReturn: 0.3 };
