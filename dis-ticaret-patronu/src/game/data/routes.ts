import type { LonLat, RouteDef } from '../types';

// Ortak deniz yolları (boylam, enlem)
const SUEZ_N: LonLat[] = [[32.4, 31.4], [32.5, 30], [32.6, 29.5], [33.4, 28.2], [33.8, 27.5], [36.5, 24], [40, 18], [43.3, 12.7], [46, 12.2], [52, 13.6]];
const INDIAN: LonLat[] = [[66, 10], [80, 5.5], [88, 6], [95.5, 6.4], [97.5, 5.8], [99, 5], [100.5, 3.3], [101.5, 2.5], [103.6, 1.1], [104.6, 1.4], [106.5, 5], [110, 10], [112, 15], [114, 22.2]];
const MED_W: LonLat[] = [[28, 35.8], [23, 36], [16, 36.3], [12.2, 37.2], [11, 37.55], [9.6, 37.75], [5, 37.6], [-2, 36.2], [-5.6, 35.95], [-9.8, 36.6]];
const N_EU: LonLat[] = [[-10.5, 43.5], [-5.5, 48.6], [-1, 50.1], [2, 51.2]];
const rev = (a: LonLat[]) => [...a].reverse();

const r = (
  id: string, mode: RouteDef['mode'], days: number, risk: RouteDef['risk'], products: string[],
  customsChance: number, customsPlace: string, path: LonLat[], via?: RouteDef['via'],
): RouteDef => {
  const [from, to] = id.split('-');
  return { id, mode, from, to, days, risk, products, customsChance, customsPlace, path, via };
};

export const ROUTES: RouteDef[] = [
  // İthalat
  r('shenzhen-mersin', 'gemi', 28, 'orta', ['kulaklik', 'telefonAksesuar', 'akilliSaat'], 0.15, 'Mersin Limanı', [[114, 22.5], ...rev(INDIAN).slice(1), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('sanghay-mersin', 'gemi', 32, 'orta', ['makine', 'kulaklik', 'seramik'], 0.15, 'Mersin Limanı', [[121.5, 31.2], [122.3, 30.8], [122.6, 29], [121, 26.5], [119.5, 24.8], [117, 23], ...rev(INDIAN), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('shenzhen-izmir', 'gemi', 27, 'orta', ['kulaklik', 'akilliSaat'], 0.15, 'Alsancak Limanı', [[114, 22.5], ...rev(INDIAN).slice(1), ...rev(SUEZ_N), [28.6, 35.7], [27.2, 36.5], [26.3, 37.6], [26.25, 38.2], [26.25, 38.7], [26.65, 38.85], [26.75, 38.6], [27.1, 38.45]], ['suveys']),
  r('stuttgart-istanbul', 'tir', 4, 'orta', ['yedekParca', 'makine'], 0.45, 'Kapıkule', [[9.2, 48.8], [13, 48.5], [16.4, 48.2], [19, 47.5], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41]], ['kapikule']),
  r('stuttgart-kocaeli', 'tir', 4, 'orta', ['makine'], 0.45, 'Kapıkule', [[9.2, 48.8], [16.4, 48.2], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41], [29.9, 40.8]], ['kapikule']),
  r('xian-istanbul', 'tren', 15, 'orta', ['seramik', 'makine'], 0.2, 'Kars Gümrüğü (BTK)', [[108.9, 34.3], [100, 37], [87.6, 43.8], [76.9, 43.2], [66, 42.5], [56, 43], [51.2, 43.6], [49.9, 40.4], [44.8, 41.7], [43.1, 40.6], [39, 40], [32.9, 39.9], [29, 41]], ['kafkas']),
  r('seul-istanbul', 'ucak', 1, 'dusuk', ['akilliSaat', 'telefonAksesuar'], 0.05, 'İstanbul Havalimanı', [[127, 37.5], [112, 44], [95, 48], [75, 48.5], [55, 45.5], [40, 42.5], [29, 41]]),
  r('seul-ankara', 'ucak', 1, 'dusuk', ['kulaklik', 'akilliSaat'], 0.05, 'Esenboğa Kargo', [[127, 37.5], [112, 44], [95, 48], [75, 48.5], [55, 45], [40, 41.5], [32.9, 39.9]]),
  r('tahran-van', 'tir', 2, 'orta', ['safran', 'fistik'], 0.3, 'Kapıköy', [[51.4, 35.7], [48.5, 37.5], [46.3, 38.1], [44.5, 38.3], [43.4, 38.5]], ['kapikoy']),
  // İhracat
  r('mersin-rotterdam', 'gemi', 12, 'orta', ['findik', 'kayisi', 'mermer'], 0.1, 'Rotterdam Limanı', [[34.65, 36.75], [34.2, 36.2], [32, 35.6], [30, 35.2], ...MED_W, ...N_EU, [4.5, 51.9]], ['cebelitarik']),
  r('mersin-erbil', 'tir', 3, 'orta', ['cimento', 'narenciye'], 0.4, 'Habur', [[34.6, 36.8], [36.2, 37], [37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('mersin-dubai', 'gemi', 9, 'orta', ['narenciye', 'cimento', 'zeytinyagi'], 0.12, 'Jebel Ali Limanı', [[34.65, 36.75], [35.3, 35.6], [34.3, 33], ...SUEZ_N, [57, 17], [60.3, 21], [60.3, 22.8], [58.8, 24.2], [57, 25.6], [56.6, 26.55], [55.8, 26.2], [55, 25.3]], ['suveys']),
  r('istanbul-trieste', 'roro', 3, 'dusuk', ['hazirGiyim', 'beyazEsya'], 0.1, 'Trieste Limanı', [[29, 41], [27.5, 40.6], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('istanbul-baku', 'tir', 5, 'orta', ['beyazEsya', 'hazirGiyim'], 0.35, 'Sarp Sınır Kapısı', [[29, 41], [32.9, 39.9], [36.5, 40.5], [39.7, 41], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('istanbul-dubai', 'ucak', 1, 'dusuk', ['hali', 'hazirGiyim'], 0.05, 'Dubai Havalimanı', [[29, 41], [36, 36.5], [45, 31], [55.3, 25.2]]),
  r('izmir-hamburg', 'gemi', 13, 'orta', ['incir', 'uzum', 'zeytinyagi'], 0.1, 'Hamburg Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), ...N_EU, [4, 52.5], [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('izmir-newyork', 'gemi', 18, 'orta', ['zeytinyagi', 'mermer', 'incir'], 0.12, 'New York Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), [-20, 37], [-40, 38.5], [-60, 40], [-74, 40.7]], ['cebelitarik', 'atlantik']),
  r('izmir-trieste', 'roro', 3, 'dusuk', ['uzum', 'havlu'], 0.1, 'Trieste Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('kocaeli-stuttgart', 'tir', 4, 'orta', ['yedekParca', 'beyazEsya'], 0.35, 'Kapıkule', [[29.9, 40.8], [29, 41], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [9.2, 48.8]], ['kapikule']),
  r('kocaeli-trieste', 'roro', 3, 'dusuk', ['yedekParca'], 0.1, 'Trieste Limanı', [[29.9, 40.8], [28, 40.7], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('gaziantep-erbil', 'tir', 2, 'orta', ['hali', 'fistik', 'aycicek'], 0.35, 'Habur', [[37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('gaziantep-bagdat', 'tir', 3, 'yuksek', ['fistik', 'beyazEsya', 'cimento'], 0.4, 'Habur', [[37.4, 37.1], [40, 37.3], [42.4, 37.1], [43.1, 36.3], [43.7, 35], [44.4, 33.3]], ['habur']),
  r('edirne-stuttgart', 'tir', 3, 'dusuk', ['aycicek', 'hazirGiyim'], 0.3, 'Kapıkule', [[26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [19, 47.5], [16.4, 48.2], [13, 48.5], [9.2, 48.8]], ['kapikule']),
  r('edirne-rotterdam', 'tir', 4, 'dusuk', ['aycicek', 'havlu'], 0.3, 'Kapıkule', [[26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [11, 50.5], [7, 51.3], [4.5, 51.9]], ['kapikule']),
  r('trabzon-baku', 'tir', 3, 'orta', ['findik'], 0.3, 'Sarp Sınır Kapısı', [[39.7, 41], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('trabzon-novorossiysk', 'gemi', 3, 'orta', ['findik', 'narenciye'], 0.15, 'Novorossiysk Limanı', [[39.7, 41], [38.5, 42.2], [37.8, 43.6], [37.8, 44.7]]),
  r('ankara-dubai', 'ucak', 1, 'dusuk', ['savunma', 'makine'], 0.05, 'Dubai Havalimanı', [[32.9, 39.9], [38, 35.5], [46, 30.5], [55.3, 25.2]]),
  r('kayseri-erbil', 'tir', 3, 'orta', ['mobilya'], 0.35, 'Habur', [[35.5, 38.7], [37.4, 37.4], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('kayseri-baku', 'tir', 4, 'orta', ['mobilya'], 0.3, 'Sarp Sınır Kapısı', [[35.5, 38.7], [38.5, 39.9], [40.5, 40.9], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('denizli-stuttgart', 'tir', 4, 'dusuk', ['havlu', 'hazirGiyim'], 0.3, 'Kapıkule', [[29.1, 37.8], [28.8, 39.5], [29, 41], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [9.2, 48.8]], ['kapikule']),
  r('denizli-hamburg', 'gemi', 14, 'orta', ['havlu'], 0.1, 'Hamburg Limanı', [[29.1, 37.8], [27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), ...N_EU, [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('van-tahran', 'tir', 2, 'orta', ['peynir'], 0.3, 'Kapıköy', [[43.4, 38.5], [44.5, 38.3], [46.3, 38.1], [48.5, 37.5], [51.4, 35.7]], ['kapikoy']),
  r('sirnak-erbil', 'tir', 1, 'orta', ['beyazEsya', 'cimento'], 0.3, 'Habur', [[42.45, 37.2], [43.2, 36.8], [44, 36.2]], ['habur']),
  r('sirnak-bagdat', 'tir', 2, 'yuksek', ['cimento', 'aycicek'], 0.35, 'Habur', [[42.45, 37.2], [43.1, 36.3], [43.7, 35], [44.4, 33.3]], ['habur']),
];

export const ROUTE_BY_ID: Record<string, RouteDef> = Object.fromEntries(ROUTES.map((x) => [x.id, x]));
