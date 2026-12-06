import type { RouteDef } from '../types';

export const ROUTES: RouteDef[] = [
  {
    id: 'shenzhen-mersin', mode: 'gemi', from: 'shenzhen', to: 'mersin', minutes: 30, displayHours: 600, risk: 'orta',
    products: ['kulaklik', 'telefonAksesuar'], customsChance: 0.15, customsPlace: 'Mersin Limanı',
    path: [[114, 22.5], [112, 15], [106, 6], [104.3, 1.2], [98, 5.5], [88, 6], [80, 5], [66, 10], [52, 13], [44, 12.3], [40, 18], [36.5, 24], [33.8, 27.5], [32.5, 30], [32.4, 31.4], [34.6, 36.8]],
  },
  {
    id: 'stuttgart-istanbul', mode: 'tir', from: 'stuttgart', to: 'istanbul', minutes: 8, displayHours: 96, risk: 'orta',
    products: ['yedekParca', 'makine'], customsChance: 0.5, customsPlace: 'Kapıkule',
    path: [[9.2, 48.8], [13, 48.5], [16.4, 48.2], [19, 47.5], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41]],
  },
  {
    id: 'xian-istanbul', mode: 'tren', from: 'xian', to: 'istanbul', minutes: 20, displayHours: 360, risk: 'orta',
    products: ['seramik', 'makine'], customsChance: 0.2, customsPlace: 'Kars Gümrüğü',
    path: [[108.9, 34.3], [100, 37], [87.6, 43.8], [76.9, 43.2], [66, 42.5], [56, 43], [51.2, 43.6], [49.9, 40.4], [44.8, 41.7], [43.1, 40.6], [39, 40], [32.9, 39.9], [29, 41]],
  },
  {
    id: 'seul-istanbul', mode: 'ucak', from: 'seul', to: 'istanbul', minutes: 3, displayHours: 14, risk: 'dusuk',
    products: ['akilliSaat', 'telefonAksesuar'], customsChance: 0.05, customsPlace: 'İstanbul Havalimanı',
    path: [[127, 37.5], [112, 44], [95, 48], [75, 48.5], [55, 45.5], [40, 42.5], [29, 41]],
  },
  {
    id: 'mersin-rotterdam', mode: 'gemi', from: 'mersin', to: 'rotterdam', minutes: 25, displayHours: 290, risk: 'orta',
    products: ['findik', 'kayisi', 'mermer'], customsChance: 0.1, customsPlace: 'Rotterdam Limanı',
    path: [[34.6, 36.8], [30, 34], [20, 34.5], [12, 37.3], [5, 37.6], [-2, 36.2], [-5.6, 35.95], [-9.8, 36.6], [-10.5, 43.5], [-5.5, 48.6], [-1, 50.1], [2, 51.2], [4.5, 51.9]],
  },
  {
    id: 'istanbul-trieste', mode: 'roro', from: 'istanbul', to: 'trieste', minutes: 10, displayHours: 72, risk: 'dusuk',
    products: ['hazirGiyim', 'beyazEsya'], customsChance: 0.1, customsPlace: 'Trieste Limanı',
    path: [[29, 41], [27.5, 40.6], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]],
  },
  {
    id: 'istanbul-baku', mode: 'tir', from: 'istanbul', to: 'baku', minutes: 9, displayHours: 110, risk: 'orta',
    products: ['beyazEsya', 'hazirGiyim'], customsChance: 0.35, customsPlace: 'Sarp Sınır Kapısı',
    path: [[29, 41], [32.9, 39.9], [36.5, 40.5], [39.7, 41], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]],
  },
  {
    id: 'istanbul-dubai', mode: 'ucak', from: 'istanbul', to: 'dubai', minutes: 2, displayHours: 5, risk: 'dusuk',
    products: ['hali'], customsChance: 0.05, customsPlace: 'Dubai Havalimanı',
    path: [[29, 41], [36, 36.5], [45, 31], [55.3, 25.2]],
  },
];

export const ROUTE_BY_ID: Record<string, RouteDef> = Object.fromEntries(ROUTES.map((r) => [r.id, r]));
