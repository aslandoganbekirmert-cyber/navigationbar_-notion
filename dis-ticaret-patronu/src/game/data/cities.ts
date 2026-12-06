import type { City } from '../types';

export const CITIES: Record<string, City> = {
  istanbul: { id: 'istanbul', name: 'İstanbul', pos: [29, 41], domestic: true },
  mersin: { id: 'mersin', name: 'Mersin', pos: [34.6, 36.8], domestic: true },
  ankara: { id: 'ankara', name: 'Ankara', pos: [32.9, 39.9], domestic: true },
  stuttgart: { id: 'stuttgart', name: 'Stuttgart', pos: [9.2, 48.8], domestic: false },
  rotterdam: { id: 'rotterdam', name: 'Rotterdam', pos: [4.5, 51.9], domestic: false },
  trieste: { id: 'trieste', name: 'Trieste', pos: [13.8, 45.6], domestic: false },
  shenzhen: { id: 'shenzhen', name: 'Shenzhen', pos: [114, 22.5], domestic: false },
  xian: { id: 'xian', name: "Xi'an", pos: [108.9, 34.3], domestic: false },
  seul: { id: 'seul', name: 'Seul', pos: [127, 37.5], domestic: false },
  dubai: { id: 'dubai', name: 'Dubai', pos: [55.3, 25.2], domestic: false },
  baku: { id: 'baku', name: 'Bakü', pos: [49.9, 40.4], domestic: false },
};

/** Oyuncunun depoları (başlangıçta açık olanlar). */
export const DEPOT_CITIES = ['istanbul', 'mersin'] as const;
