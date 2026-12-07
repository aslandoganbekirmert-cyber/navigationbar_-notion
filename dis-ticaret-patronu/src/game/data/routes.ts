import type { LonLat, RouteDef } from '../types';

import { CITIES } from './cities';

// Ortak deniz yolları (boylam, enlem)
const SUEZ_N: LonLat[] = [[32.4, 31.4], [32.5, 30], [32.6, 29.5], [33.4, 28.2], [33.8, 27.5], [36.5, 24], [40, 18], [43.3, 12.7], [46, 12.2], [52, 13.6]];
const INDIAN: LonLat[] = [[66, 10], [80, 5.5], [88, 6], [95.5, 6.4], [97.5, 5.8], [99, 5], [100.5, 3.3], [101.5, 2.5], [103.6, 1.1], [104.6, 1.4], [106.5, 5], [110, 10], [112, 15], [114, 22.2]];
const MED_W: LonLat[] = [[28, 35.8], [23, 36], [16, 36.3], [12.2, 37.2], [11, 37.55], [9.6, 37.75], [5, 37.6], [-2, 36.2], [-5.6, 35.95], [-9.8, 36.6]];
const N_EU: LonLat[] = [[-10.5, 43.5], [-5.5, 48.6], [-1, 50.1], [2, 51.2]];
const rev = (a: LonLat[]) => [...a].reverse();
/** İzmir körfezinden Ege'ye çıkış (MED_W.slice(1) ile devam eder). */
const IZMIR_OUT: LonLat[] = [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5]];
/** Marmara'dan Çanakkale ve Ege üzerinden Mora'nın güneyine (MED_W.slice(2) ile devam eder). */
const MARMARA_OUT: LonLat[] = [[27.5, 40.6], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1]];
/** Süveyş'ten kuzeye, Ege adaları arasından Çanakkale'ye ve İstanbul'a. */
const AEGEAN_N: LonLat[] = [[28.6, 35.7], [27.2, 36.5], [25.8, 37.35], [25.5, 38], [25.3, 38.8], [26.4, 40.1], [27.5, 40.6], [29, 41]];
/** Doğu Karadeniz'den (Samsun açığı) batıya, İstanbul Boğazı'na. */
const BLACK_W: LonLat[] = [[35.2, 42.35], [33.3, 42.25], [31, 41.55], [29.6, 41.35], [29.1, 41.22]];
/** Boğaz'dan kuzeye Köstence'ye. */
const BLACK_N: LonLat[] = [[29.5, 42], [29.6, 43.3], [28.75, 44.1]];
/** İskenderun körfezinden batıya, Kıbrıs'ın kuzeyinden (MED_W ile devam eder). */
const HATAY_W: LonLat[] = [[36.17, 36.59], [35.6, 36.3], [34.2, 36.1], [32, 35.6], [30, 35.2]];
const MERSIN_W: LonLat[] = [[34.65, 36.75], [34.2, 36.2], [32, 35.6], [30, 35.2]];
/** Mersin'den güneye, Süveyş'e (SUEZ_N ile devam eder). */
const MERSIN_S: LonLat[] = [[34.65, 36.75], [35.3, 35.6], [34.3, 33]];
/** Kızıldeniz'den Cidde'ye (SUEZ_N.slice(0, 6) sonrası). */
const JEDDAH: LonLat[] = [[38.2, 22], [39.1, 21.5]];
/** Aden körfezinden Umman denizi üzerinden Mumbai'ye. */
const ARABIAN: LonLat[] = [[60, 16], [68, 18.5], [72.7, 18.9]];
/** Doğu Akdeniz'den İskenderiye'ye. */
const ALEX: LonLat[] = [[34.3, 33.2], [31.5, 32.1], [29.95, 31.3]];
/** Cebelitarık'tan Kazablanka'ya. */
const CASA: LonLat[] = [[-6.4, 35.8], [-7.3, 34.8], [-7.65, 33.65]];
/** Sardunya'nın batısından Marsilya'ya (MED_W.slice(0, 6) sonrası). */
const MARS: LonLat[] = [[7.5, 39], [6, 42.5], [5.4, 43.2]];
/** Balear adalarının doğusundan Barselona'ya (MED_W.slice(0, 7) sonrası). */
const BCN: LonLat[] = [[4.8, 40.3], [2.5, 41.2]];
/** Cebelitarık'tan Atlantik ve Florida boğazı üzerinden Houston'a. */
const ATL_HOU: LonLat[] = [[-20, 36], [-40, 35], [-72, 28.5], [-79.6, 28], [-79.7, 25.5], [-80.3, 24.2], [-83, 24.3], [-87, 26.5], [-93.5, 28.6], [-94.7, 29.2], [-95.3, 29.7]];
/** Cebelitarık'tan Kanarya ve Yeşil Burun'un batısından Santos'a. */
const ATL_BR: LonLat[] = [[-14, 34], [-19.5, 29.5], [-20, 20], [-20.5, 12], [-30, -2], [-33.5, -7], [-36.5, -13], [-37.5, -18], [-39.5, -21.5], [-42, -23.5], [-45.5, -24.3], [-46.3, -23.95]];
/** Tokyo körfezinden Ryukyu'nun güneyinden Luzon boğazına (rev(INDIAN).slice(1) ile devam eder). */
const PACIFIC_JP: LonLat[] = [[139.7, 35.6], [139.75, 35.2], [139.9, 34.85], [138, 33.6], [134.5, 32.2], [131, 27], [127, 24], [121.3, 21.5], [116, 19.5]];
const EU_ROAD: LonLat[] = [[29, 41], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [19, 47.5], [16.4, 48.2]];
const KAFKAS_RU: LonLat[] = [[41.55, 41.52], [44.8, 41.7], [44.6, 42.7], [44.7, 43.05], [41.9, 45], [39.7, 47.2], [39.2, 51.7], [37.6, 55.75]];
const BTK: LonLat[] = [[108.9, 34.3], [100, 37], [87.6, 43.8], [76.9, 43.2], [66, 42.5], [56, 43], [51.2, 43.6], [49.9, 40.4], [44.8, 41.7], [43.1, 40.6]];

const r = (
  id: string, mode: RouteDef['mode'], days: number, risk: RouteDef['risk'], products: string[],
  customsChance: number, customsPlace: string, path: LonLat[], via?: RouteDef['via'],
): RouteDef => {
  const [from, to] = id.split('-');
  return { id, mode, from, to, days, risk, products, customsChance, customsPlace, path, via };
};

const BASE_ROUTES: RouteDef[] = [
  // İthalat
  r('shenzhen-mersin', 'gemi', 28, 'orta', ['kulaklik', 'telefonAksesuar', 'akilliSaat', 'gunesPaneli', 'batarya'], 0.15, 'Mersin Limanı', [[114, 22.5], ...rev(INDIAN).slice(1), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('sanghay-mersin', 'gemi', 32, 'orta', ['makine', 'kulaklik', 'seramik', 'gunesPaneli', 'celikSac'], 0.15, 'Mersin Limanı', [[121.5, 31.2], [122.3, 30.8], [122.6, 29], [121, 26.5], [119.5, 24.8], [117, 23], ...rev(INDIAN), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('shenzhen-izmir', 'gemi', 27, 'orta', ['kulaklik', 'akilliSaat', 'telefonAksesuar', 'gunesPaneli'], 0.15, 'Alsancak Limanı', [[114, 22.5], ...rev(INDIAN).slice(1), ...rev(SUEZ_N), [28.6, 35.7], [27.2, 36.5], [26.3, 37.6], [26.25, 38.2], [26.25, 38.7], [26.65, 38.85], [26.75, 38.6], [27.1, 38.45]], ['suveys']),
  r('stuttgart-istanbul', 'tir', 4, 'orta', ['yedekParca', 'makine', 'tibbiCihaz', 'evParca'], 0.45, 'Kapıkule', [[9.2, 48.8], [13, 48.5], [16.4, 48.2], [19, 47.5], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41]], ['kapikule']),
  r('stuttgart-kocaeli', 'tir', 4, 'orta', ['makine', 'yedekParca', 'evParca'], 0.45, 'Kapıkule', [[9.2, 48.8], [16.4, 48.2], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41], [29.9, 40.8]], ['kapikule']),
  r('xian-istanbul', 'tren', 15, 'orta', ['seramik', 'makine', 'gunesPaneli', 'batarya'], 0.2, 'Kars Gümrüğü (BTK)', [[108.9, 34.3], [100, 37], [87.6, 43.8], [76.9, 43.2], [66, 42.5], [56, 43], [51.2, 43.6], [49.9, 40.4], [44.8, 41.7], [43.1, 40.6], [39, 40], [32.9, 39.9], [29, 41]], ['kafkas']),
  r('seul-istanbul', 'ucak', 1, 'dusuk', ['akilliSaat', 'telefonAksesuar', 'batarya'], 0.05, 'İstanbul Havalimanı', [[127, 37.5], [112, 44], [95, 48], [75, 48.5], [55, 45.5], [40, 42.5], [29, 41]]),
  r('seul-ankara', 'ucak', 1, 'dusuk', ['kulaklik', 'akilliSaat', 'tibbiCihaz'], 0.05, 'Esenboğa Kargo', [[127, 37.5], [112, 44], [95, 48], [75, 48.5], [55, 45], [40, 41.5], [32.9, 39.9]]),
  r('tahran-van', 'tir', 2, 'orta', ['safran', 'fistik', 'granul'], 0.3, 'Kapıköy', [[51.4, 35.7], [48.5, 37.5], [46.3, 38.1], [44.5, 38.3], [43.4, 38.5]], ['kapikoy']),
  // İhracat
  r('mersin-rotterdam', 'gemi', 12, 'orta', ['findik', 'kayisi', 'mermer', 'makarna'], 0.1, 'Rotterdam Limanı', [[34.65, 36.75], [34.2, 36.2], [32, 35.6], [30, 35.2], ...MED_W, ...N_EU, [4.5, 51.9]], ['cebelitarik']),
  r('mersin-erbil', 'tir', 3, 'orta', ['cimento', 'narenciye', 'un', 'makarna', 'insaatDemiri'], 0.4, 'Habur', [[34.6, 36.8], [36.2, 37], [37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('mersin-dubai', 'gemi', 9, 'orta', ['narenciye', 'cimento', 'zeytinyagi', 'un', 'tavuk'], 0.12, 'Jebel Ali Limanı', [[34.65, 36.75], [35.3, 35.6], [34.3, 33], ...SUEZ_N, [57, 17], [60.3, 21], [60.3, 22.8], [58.8, 24.2], [57, 25.6], [56.6, 26.55], [55.8, 26.2], [55, 25.3]], ['suveys']),
  r('istanbul-trieste', 'roro', 3, 'dusuk', ['hazirGiyim', 'beyazEsya', 'kumas', 'ayakkabi'], 0.1, 'Trieste Limanı', [[29, 41], [27.5, 40.6], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('istanbul-baku', 'tir', 5, 'orta', ['beyazEsya', 'hazirGiyim', 'cikolata', 'ilac'], 0.35, 'Sarp Sınır Kapısı', [[29, 41], [32.9, 39.9], [36.5, 40.5], [39.7, 41], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('istanbul-dubai', 'ucak', 1, 'dusuk', ['hali', 'hazirGiyim', 'lokum', 'ayakkabi', 'ilac'], 0.05, 'Dubai Havalimanı', [[29, 41], [36, 36.5], [45, 31], [55.3, 25.2]]),
  r('izmir-hamburg', 'gemi', 13, 'orta', ['incir', 'uzum', 'zeytinyagi'], 0.1, 'Hamburg Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), ...N_EU, [4, 52.5], [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('izmir-newyork', 'gemi', 18, 'orta', ['zeytinyagi', 'mermer', 'incir'], 0.12, 'New York Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), [-20, 37], [-40, 38.5], [-60, 40], [-74, 40.7]], ['cebelitarik', 'atlantik']),
  r('izmir-trieste', 'roro', 3, 'dusuk', ['uzum', 'havlu', 'zeytinyagi', 'mermer'], 0.1, 'Trieste Limanı', [[27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('kocaeli-stuttgart', 'tir', 4, 'orta', ['yedekParca', 'beyazEsya', 'evParca', 'duzCam'], 0.35, 'Kapıkule', [[29.9, 40.8], [29, 41], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [9.2, 48.8]], ['kapikule']),
  r('kocaeli-trieste', 'roro', 3, 'dusuk', ['yedekParca', 'otomobil', 'evParca'], 0.1, 'Trieste Limanı', [[29.9, 40.8], [28, 40.7], [26.4, 40.1], [25.3, 38.8], [24.8, 37], [22, 36.1], [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('gaziantep-erbil', 'tir', 2, 'orta', ['hali', 'fistik', 'aycicek', 'makarna', 'un'], 0.35, 'Habur', [[37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('gaziantep-bagdat', 'tir', 3, 'yuksek', ['fistik', 'beyazEsya', 'cimento', 'makarna'], 0.4, 'Habur', [[37.4, 37.1], [40, 37.3], [42.4, 37.1], [43.1, 36.3], [43.7, 35], [44.4, 33.3]], ['habur']),
  r('edirne-stuttgart', 'tir', 3, 'dusuk', ['aycicek', 'hazirGiyim', 'makarna'], 0.3, 'Kapıkule', [[26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [19, 47.5], [16.4, 48.2], [13, 48.5], [9.2, 48.8]], ['kapikule']),
  r('edirne-rotterdam', 'tir', 4, 'dusuk', ['aycicek', 'havlu', 'makarna'], 0.3, 'Kapıkule', [[26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [11, 50.5], [7, 51.3], [4.5, 51.9]], ['kapikule']),
  r('trabzon-baku', 'tir', 3, 'orta', ['findik', 'cay', 'beyazEsya'], 0.3, 'Sarp Sınır Kapısı', [[39.7, 41], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('trabzon-novorossiysk', 'gemi', 3, 'orta', ['findik', 'narenciye', 'cay'], 0.15, 'Novorossiysk Limanı', [[39.7, 41], [38.5, 42.2], [37.8, 43.6], [37.8, 44.7]]),
  r('ankara-dubai', 'ucak', 1, 'dusuk', ['savunma', 'makine', 'ilac', 'tibbiCihaz'], 0.05, 'Dubai Havalimanı', [[32.9, 39.9], [38, 35.5], [46, 30.5], [55.3, 25.2]]),
  r('kayseri-erbil', 'tir', 3, 'orta', ['mobilya', 'hali', 'celikSac', 'pamukIplik'], 0.35, 'Habur', [[35.5, 38.7], [37.4, 37.4], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('kayseri-baku', 'tir', 4, 'orta', ['mobilya', 'hali', 'beyazEsya', 'kumas'], 0.3, 'Sarp Sınır Kapısı', [[35.5, 38.7], [38.5, 39.9], [40.5, 40.9], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('denizli-stuttgart', 'tir', 4, 'dusuk', ['havlu', 'hazirGiyim', 'mermer'], 0.3, 'Kapıkule', [[29.1, 37.8], [28.8, 39.5], [29, 41], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16.4, 48.2], [9.2, 48.8]], ['kapikule']),
  r('denizli-hamburg', 'gemi', 14, 'orta', ['havlu', 'mermer', 'hazirGiyim'], 0.1, 'Hamburg Limanı', [[29.1, 37.8], [27.1, 38.45], [26.75, 38.6], [26.65, 38.85], [26.25, 38.7], [26.25, 38.2], [25.5, 37.5], ...MED_W.slice(1), ...N_EU, [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('van-tahran', 'tir', 2, 'orta', ['peynir', 'un', 'hijyenKagit', 'aycicek'], 0.3, 'Kapıköy', [[43.4, 38.5], [44.5, 38.3], [46.3, 38.1], [48.5, 37.5], [51.4, 35.7]], ['kapikoy']),
  r('sirnak-erbil', 'tir', 1, 'orta', ['beyazEsya', 'cimento', 'insaatDemiri', 'un'], 0.3, 'Habur', [[42.45, 37.2], [43.2, 36.8], [44, 36.2]], ['habur']),
  r('sirnak-bagdat', 'tir', 2, 'yuksek', ['cimento', 'aycicek', 'insaatDemiri', 'tavuk'], 0.35, 'Habur', [[42.45, 37.2], [43.1, 36.3], [43.7, 35], [44.4, 33.3]], ['habur']),
  // — Genişleme: yeni iller —
  // Bursa
  r('bursa-paris', 'tir', 5, 'orta', ['yedekParca', 'evParca', 'kumas', 'hazirGiyim'], 0.35, 'Kapıkule', [[29.06, 40.18], [29.9, 40.8], ...EU_ROAD, [13, 48.5], [11.6, 48.15], [7.75, 48.58], [2.35, 48.85]], ['kapikule']),
  r('bursa-barselona', 'roro', 5, 'dusuk', ['otomobil', 'yedekParca', 'kumas', 'evParca'], 0.1, 'Barselona Limanı', [[29.06, 40.18], [29.1, 40.42], [28.3, 40.6], ...MARMARA_OUT, ...MED_W.slice(2, 7), ...BCN]),
  r('bursa-varsova', 'tir', 4, 'orta', ['otomobil', 'kumas', 'evParca', 'beyazEsya'], 0.35, 'Kapıkule', [[29.06, 40.18], [29.9, 40.8], [29, 41], [26.6, 41.7], [25.9, 43.85], [26.1, 44.4], [21.9, 47], [19.9, 50.05], [21, 52.23]], ['kapikule']),
  // Konya
  r('konya-erbil', 'tir', 3, 'orta', ['traktor', 'un', 'makarna', 'celikSac'], 0.35, 'Habur', [[32.5, 37.87], [35.32, 37], [37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('konya-cidde', 'gemi', 8, 'orta', ['un', 'makarna', 'traktor', 'aycicek'], 0.12, 'Cidde İslami Limanı', [[32.5, 37.87], ...MERSIN_S, ...SUEZ_N.slice(0, 6), ...JEDDAH], ['suveys']),
  r('konya-baku', 'tir', 5, 'orta', ['traktor', 'un', 'beyazEsya'], 0.3, 'Sarp Sınır Kapısı', [[32.5, 37.87], [35.5, 38.7], [38.5, 39.9], [40.5, 40.9], [41.6, 41.6], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  // Adana
  r('adana-bagdat', 'tir', 3, 'yuksek', ['narenciye', 'un', 'makarna', 'pamukIplik'], 0.4, 'Habur', [[35.32, 37], [37.4, 37.1], [40, 37.3], [42.4, 37.1], [43.1, 36.3], [43.7, 35], [44.4, 33.3]], ['habur']),
  r('adana-iskenderiye', 'roro', 2, 'orta', ['pamukIplik', 'un', 'makarna', 'narenciye'], 0.15, 'İskenderiye Limanı', [[35.32, 37], [34.65, 36.75], [35.1, 35.9], ...ALEX]),
  r('santos-adana', 'gemi', 25, 'orta', ['pamuk', 'soya', 'kahve'], 0.15, 'Mersin Limanı', [...rev(ATL_BR), ...rev(MED_W), ...rev(MERSIN_W), [35.32, 37]], ['atlantik', 'cebelitarik']),
  // Hatay
  r('hatay-iskenderiye', 'gemi', 2, 'orta', ['celikSac', 'insaatDemiri', 'narenciye'], 0.15, 'İskenderiye Limanı', [[36.17, 36.59], [35.8, 36.3], [35.3, 35.6], ...ALEX]),
  r('hatay-kazablanka', 'gemi', 9, 'orta', ['insaatDemiri', 'celikSac', 'duzCam'], 0.12, 'Kazablanka Limanı', [...HATAY_W, ...MED_W.slice(0, 9), ...CASA], ['cebelitarik']),
  r('hatay-barselona', 'gemi', 8, 'dusuk', ['celikSac', 'insaatDemiri', 'narenciye'], 0.1, 'Barselona Limanı', [...HATAY_W, ...MED_W.slice(0, 7), ...BCN]),
  r('newyork-hatay', 'gemi', 20, 'orta', ['hurda', 'bakir', 'kereste'], 0.12, 'İskenderun Limanı', [[-74, 40.7], [-60, 40], [-40, 38.5], [-20, 37], ...rev(MED_W), ...rev(HATAY_W)], ['atlantik', 'cebelitarik']),
  // Antalya
  r('antalya-moskova', 'ucak', 1, 'dusuk', ['domates', 'kiraz', 'narenciye'], 0.08, 'Vnukovo Kargo', [[30.7, 36.89], [31.5, 42], [34.5, 50], [37.6, 55.75]]),
  r('antalya-novorossiysk', 'gemi', 5, 'orta', ['domates', 'narenciye', 'cikolata'], 0.15, 'Novorossiysk Limanı', [[30.7, 36.89], [30.6, 36.3], [29, 35.6], ...AEGEAN_N, [29.1, 41.22], [31, 41.7], [35, 42.6], [37.5, 44.3], [37.8, 44.7]]),
  r('antalya-stuttgart', 'tir', 5, 'orta', ['domates', 'narenciye', 'mermer'], 0.35, 'Kapıkule', [[30.7, 36.89], [30.5, 37.8], [30.52, 39.78], [29.9, 40.8], ...EU_ROAD, [13, 48.5], [9.2, 48.8]], ['kapikule']),
  r('antalya-kostence', 'gemi', 4, 'dusuk', ['domates', 'narenciye', 'mermer'], 0.1, 'Köstence Limanı', [[30.7, 36.89], [30.6, 36.3], [29, 35.6], ...AEGEAN_N, [29.1, 41.22], ...BLACK_N]),
  // Samsun
  r('samsun-novorossiysk', 'roro', 2, 'orta', ['hazirGiyim', 'beyazEsya', 'tavuk', 'cikolata'], 0.15, 'Novorossiysk Limanı', [[36.33, 41.29], [36.8, 41.8], [37.5, 43.5], [37.8, 44.65]]),
  r('novorossiysk-samsun', 'gemi', 2, 'orta', ['bugday', 'kereste', 'aycicek'], 0.15, 'Samsun Limanı', [[37.8, 44.7], [37.6, 43.5], [36.6, 41.7], [36.33, 41.29]]),
  r('samsun-kostence', 'gemi', 3, 'dusuk', ['findik', 'tavuk', 'hijyenKagit', 'beyazEsya'], 0.1, 'Köstence Limanı', [[36.33, 41.29], [36.2, 42], [34.5, 42.6], [30, 43.3], [28.75, 44.1]]),
  r('samsun-tiflis', 'tir', 2, 'orta', ['tavuk', 'un', 'beyazEsya', 'hijyenKagit'], 0.3, 'Sarp Sınır Kapısı', [[36.33, 41.29], [39.7, 41], [41.55, 41.52], [42.7, 42.2], [44.8, 41.7]], ['kafkas']),
  // Manisa
  r('manisa-londra', 'tir', 5, 'orta', ['beyazEsya', 'uzum', 'kiraz'], 0.35, 'Kapıkule', [[27.43, 38.61], [27.5, 40.4], [29, 41], ...EU_ROAD.slice(1), [13, 48.5], [8.4, 49], [3, 50.6], [1.85, 50.95], [1.3, 51.1], [-0.1, 51.5]], ['kapikule']),
  r('manisa-moskova', 'tir', 6, 'yuksek', ['beyazEsya', 'uzum', 'kiraz'], 0.4, 'Sarp Sınır Kapısı', [[27.43, 38.61], [32.9, 39.9], [36.5, 40.5], [39.7, 41], ...KAFKAS_RU], ['kafkas']),
  r('manisa-kazablanka', 'gemi', 8, 'orta', ['beyazEsya', 'uzum', 'porselen'], 0.12, 'Kazablanka Limanı', [[27.43, 38.61], ...IZMIR_OUT, ...MED_W.slice(1, 9), ...CASA], ['cebelitarik']),
  // Tekirdağ
  r('tekirdag-marsilya', 'roro', 5, 'dusuk', ['hazirGiyim', 'kumas', 'cikolata', 'duzCam'], 0.1, 'Marsilya Limanı', [[27.5, 40.97], [27.2, 40.7], ...MARMARA_OUT.slice(1), ...MED_W.slice(2, 6), ...MARS]),
  r('tekirdag-trieste', 'roro', 3, 'dusuk', ['hazirGiyim', 'makarna', 'hijyenKagit', 'duzCam'], 0.1, 'Trieste Limanı', [[27.5, 40.97], [27.2, 40.7], ...MARMARA_OUT.slice(1), [19.8, 38.2], [18.8, 40.2], [16.5, 42.5], [13.8, 45.6]]),
  r('tekirdag-milano', 'tir', 4, 'orta', ['kumas', 'hazirGiyim', 'cikolata', 'makarna'], 0.3, 'Kapıkule', [[27.5, 40.97], [26.6, 41.7], [23.3, 42.7], [20.5, 44.8], [16, 45.8], [14.5, 46.05], [13.8, 45.65], [11.9, 45.4], [9.19, 45.46]], ['kapikule']),
  // Eskişehir
  r('eskisehir-varsova', 'tren', 6, 'dusuk', ['beyazEsya', 'yedekParca', 'porselen', 'un'], 0.25, 'Kapıkule (Halkalı)', [[30.52, 39.78], [29.9, 40.8], [29, 41], [26.6, 41.7], [25.9, 43.85], [26.1, 44.4], [21.9, 47], [19.9, 50.05], [21, 52.23]], ['kapikule']),
  r('eskisehir-baku', 'tren', 6, 'orta', ['beyazEsya', 'un', 'porselen'], 0.2, 'Kars Gümrüğü (BTK)', [[30.52, 39.78], [32.9, 39.9], [37, 39.75], [39, 40], [41.3, 39.9], ...rev(BTK).slice(0, 3)], ['kafkas']),
  r('xian-eskisehir', 'tren', 16, 'orta', ['gunesPaneli', 'batarya', 'makine'], 0.2, 'Kars Gümrüğü (BTK)', [...BTK, [41.3, 39.9], [39, 40], [32.9, 39.9], [30.52, 39.78]], ['kafkas']),
  // Malatya
  r('malatya-hamburg', 'gemi', 14, 'orta', ['kayisi', 'pamukIplik', 'hazirGiyim'], 0.1, 'Hamburg Limanı', [[38.31, 38.35], ...MERSIN_W, ...MED_W, ...N_EU, [4, 52.5], [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('malatya-erbil', 'tir', 3, 'orta', ['kayisi', 'un', 'pamukIplik', 'mobilya'], 0.35, 'Habur', [[38.31, 38.35], [39.2, 37.75], [40.2, 37.9], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('malatya-tahran', 'tir', 3, 'orta', ['kayisi', 'pamukIplik', 'beyazEsya'], 0.3, 'Kapıköy', [[38.31, 38.35], [39.2, 38.7], [41.5, 38.75], [43.4, 38.5], [44.5, 38.3], [46.3, 38.1], [48.5, 37.5], [51.4, 35.7]], ['kapikoy']),
  // Kahramanmaraş
  r('kahramanmaras-erbil', 'tir', 3, 'orta', ['hazirGiyim', 'pamukIplik', 'kumas', 'un'], 0.35, 'Habur', [[36.94, 37.58], [37.4, 37.1], [40, 37.3], [42.4, 37.1], [44, 36.2]], ['habur']),
  r('kahramanmaras-iskenderiye', 'gemi', 3, 'orta', ['pamukIplik', 'kumas', 'hazirGiyim'], 0.15, 'İskenderiye Limanı', [[36.94, 37.58], [36.05, 36.62], [35.8, 36.3], [35.3, 35.6], ...ALEX]),
  r('kahramanmaras-kazablanka', 'gemi', 10, 'orta', ['pamukIplik', 'kumas', 'hazirGiyim'], 0.12, 'Kazablanka Limanı', [[36.94, 37.58], [36.05, 36.62], ...HATAY_W.slice(1), ...MED_W.slice(0, 9), ...CASA], ['cebelitarik']),
  // Rize
  r('rize-tiflis', 'tir', 1, 'dusuk', ['cay', 'findik', 'hijyenKagit'], 0.25, 'Sarp Sınır Kapısı', [[40.52, 41.02], [41.55, 41.52], [42.7, 42.2], [44.8, 41.7]], ['kafkas']),
  r('rize-baku', 'tir', 3, 'orta', ['cay', 'findik', 'beyazEsya'], 0.3, 'Sarp Sınır Kapısı', [[40.52, 41.02], [41.55, 41.52], [44.8, 41.7], [47.5, 41.2], [49.9, 40.4]], ['kafkas']),
  r('rize-novorossiysk', 'roro', 3, 'orta', ['cay', 'findik', 'narenciye'], 0.15, 'Novorossiysk Limanı', [[40.52, 41.02], [40.3, 41.6], [38.5, 42.5], [37.8, 43.6], [37.8, 44.65]]),
  // Kars
  r('xian-kars', 'tren', 13, 'orta', ['gunesPaneli', 'batarya', 'telefonAksesuar'], 0.2, 'Kars Gümrüğü (BTK)', [...BTK], ['kafkas']),
  r('kars-baku', 'tren', 2, 'orta', ['peynir', 'un', 'beyazEsya'], 0.2, 'Kars Gümrüğü (BTK)', [...rev(BTK).slice(0, 3)], ['kafkas']),
  r('kars-tiflis', 'tren', 1, 'dusuk', ['peynir', 'un', 'insaatDemiri'], 0.2, 'Kars Gümrüğü (BTK)', [[43.1, 40.6], [43.5, 41.4], [44.8, 41.7]], ['kafkas']),

  // — Genişleme: mevcut iller —
  r('edirne-varsova', 'tir', 3, 'dusuk', ['aycicek', 'hazirGiyim', 'un'], 0.3, 'Kapıkule', [[26.6, 41.7], [25.9, 43.85], [26.1, 44.4], [21.9, 47], [19.9, 50.05], [21, 52.23]], ['kapikule']),
  r('edirne-paris', 'tir', 4, 'dusuk', ['aycicek', 'hazirGiyim', 'makarna'], 0.3, 'Kapıkule', [...EU_ROAD.slice(1), [13, 48.5], [11.6, 48.15], [7.75, 48.58], [2.35, 48.85]], ['kapikule']),
  r('trabzon-tiflis', 'tir', 1, 'dusuk', ['findik', 'hazirGiyim', 'un'], 0.25, 'Sarp Sınır Kapısı', [[39.7, 41], [41.55, 41.52], [42.7, 42.2], [44.8, 41.7]], ['kafkas']),
  r('trabzon-hamburg', 'gemi', 15, 'orta', ['findik', 'cay', 'kayisi'], 0.1, 'Hamburg Limanı', [[39.7, 41], [39.6, 41.4], [37, 41.6], ...BLACK_W, [29, 41], ...MARMARA_OUT, ...MED_W.slice(2), ...N_EU, [4, 52.5], [6, 53.8], [8.5, 54], [10, 53.55]], ['cebelitarik']),
  r('ankara-riyad', 'ucak', 1, 'dusuk', ['savunma', 'ilac', 'tibbiCihaz'], 0.06, 'Kral Halid Havalimanı', [[32.9, 39.9], [36.5, 35], [42, 30], [46.7, 24.7]]),
  r('ankara-londra', 'ucak', 1, 'dusuk', ['ilac', 'savunma', 'hali'], 0.05, 'Heathrow Kargo', [[32.9, 39.9], [25, 43.5], [14, 48.5], [5, 51], [-0.1, 51.5]]),
  r('losangeles-ankara', 'ucak', 1, 'dusuk', ['tibbiCihaz', 'batarya', 'ilac'], 0.06, 'Esenboğa Kargo', [[-118.25, 34], [-105, 48], [-80, 60], [-45, 66], [-10, 64], [15, 52], [32.9, 39.9]]),
  r('kayseri-cidde', 'gemi', 8, 'orta', ['mobilya', 'hali', 'celikSac', 'makarna'], 0.12, 'Cidde İslami Limanı', [[35.5, 38.7], ...MERSIN_S, ...SUEZ_N.slice(0, 6), ...JEDDAH], ['suveys']),
  r('kayseri-tahran', 'tir', 4, 'orta', ['mobilya', 'hali', 'beyazEsya', 'kumas'], 0.3, 'Gürbulak', [[35.5, 38.7], [38.3, 38.35], [41.3, 39.9], [44.1, 39.4], [46.3, 38.1], [48.5, 36.7], [51.4, 35.7]]),
  r('kayseri-varsova', 'tir', 5, 'orta', ['mobilya', 'pamukIplik', 'kumas'], 0.35, 'Kapıkule', [[35.5, 38.7], [32.9, 39.9], [29.9, 40.8], [29, 41], [26.6, 41.7], [25.9, 43.85], [26.1, 44.4], [21.9, 47], [19.9, 50.05], [21, 52.23]], ['kapikule']),
  r('denizli-newyork', 'gemi', 19, 'orta', ['havlu', 'mermer', 'hazirGiyim'], 0.12, 'New York Limanı', [[29.1, 37.8], ...IZMIR_OUT, ...MED_W.slice(1), [-20, 37], [-40, 38.5], [-60, 40], [-74, 40.7]], ['cebelitarik', 'atlantik']),
  r('denizli-londra', 'tir', 5, 'orta', ['havlu', 'hazirGiyim', 'mermer'], 0.35, 'Kapıkule', [[29.1, 37.8], [28.8, 39.5], ...EU_ROAD, [13, 48.5], [8.4, 49], [3, 50.6], [1.85, 50.95], [1.3, 51.1], [-0.1, 51.5]], ['kapikule']),
  r('van-erbil', 'tir', 2, 'orta', ['peynir', 'un', 'aycicek', 'hijyenKagit'], 0.35, 'Habur', [[43.4, 38.5], [42.9, 37.9], [42.45, 37.2], [43.2, 36.8], [44, 36.2]], ['habur']),
  r('sirnak-riyad', 'tir', 5, 'yuksek', ['insaatDemiri', 'un', 'makarna', 'beyazEsya'], 0.4, 'Habur', [[42.45, 37.2], [43.1, 36.3], [43.7, 35], [44.4, 33.3], [43.2, 31.8], [41, 31.1], [43.5, 27.5], [46.7, 24.7]], ['habur']),
  r('gaziantep-cidde', 'gemi', 7, 'orta', ['makarna', 'fistik', 'hali', 'un'], 0.12, 'Cidde İslami Limanı', [[37.4, 37.1], ...MERSIN_S, ...SUEZ_N.slice(0, 6), ...JEDDAH], ['suveys']),
  r('gaziantep-riyad', 'tir', 5, 'yuksek', ['makarna', 'fistik', 'hali', 'lokum'], 0.4, 'Öncüpınar', [[37.4, 37.1], [37.1, 36.65], [37.15, 36.2], [36.7, 34.75], [36.3, 33.5], [36.1, 32.5], [36, 31.95], [37.2, 31.4], [38.3, 30.2], [43.9, 26.3], [46.7, 24.7]]),
  r('istanbul-paris', 'ucak', 1, 'dusuk', ['hazirGiyim', 'ayakkabi', 'lokum'], 0.05, 'Charles de Gaulle Kargo', [[29, 41], [20, 45.5], [10, 48.5], [2.35, 48.85]]),
  r('istanbul-mumbai', 'ucak', 1, 'dusuk', ['ilac', 'lokum', 'tibbiCihaz'], 0.06, 'Mumbai Havalimanı', [[29, 41], [40, 35], [52, 28], [62, 24], [72.85, 18.95]]),
  r('istanbul-singapur', 'ucak', 1, 'dusuk', ['lokum', 'cikolata', 'ilac', 'balik'], 0.05, 'Changi Kargo', [[29, 41], [45, 32], [65, 22], [80, 12], [95, 6], [103.85, 1.27]]),
  r('istanbul-losangeles', 'ucak', 1, 'dusuk', ['hali', 'ayakkabi', 'hazirGiyim', 'lokum'], 0.06, 'LAX Kargo', [[29, 41], [15, 52], [-10, 64], [-45, 66], [-80, 60], [-105, 48], [-118.25, 34]]),
  r('tokyo-istanbul', 'ucak', 1, 'dusuk', ['tibbiCihaz', 'batarya', 'yedekParca'], 0.05, 'İstanbul Havalimanı', [[139.7, 35.6], [125, 42], [105, 48], [80, 50], [55, 46], [40, 42.5], [29, 41]]),
  r('sanghay-istanbul', 'gemi', 34, 'orta', ['gunesPaneli', 'batarya', 'kulaklik', 'kumas'], 0.15, 'Ambarlı Limanı', [[121.5, 31.2], [122.3, 30.8], [122.6, 29], [121, 26.5], [119.5, 24.8], [117, 23], ...rev(INDIAN), ...rev(SUEZ_N), ...AEGEAN_N], ['suveys']),
  r('milano-istanbul', 'tir', 4, 'orta', ['makine', 'tibbiCihaz', 'kumas'], 0.4, 'Kapıkule', [[9.19, 45.46], [11.9, 45.4], [13.8, 45.65], [14.5, 46.05], [16, 45.8], [20.5, 44.8], [23.3, 42.7], [26.6, 41.7], [29, 41]], ['kapikule']),
  r('izmir-marsilya', 'roro', 4, 'dusuk', ['uzum', 'incir', 'kumas', 'porselen'], 0.1, 'Marsilya Limanı', [...IZMIR_OUT, ...MED_W.slice(1, 6), ...MARS]),
  r('houston-izmir', 'gemi', 22, 'orta', ['hurda', 'granul', 'pamuk', 'soya'], 0.12, 'Aliağa Limanı', [...rev(ATL_HOU), ...rev(MED_W.slice(1)), ...rev(IZMIR_OUT)], ['atlantik', 'cebelitarik']),
  r('santos-izmir', 'gemi', 24, 'orta', ['kahve', 'soya', 'pamuk'], 0.12, 'Alsancak Limanı', [...rev(ATL_BR), ...rev(MED_W.slice(1)), ...rev(IZMIR_OUT)], ['atlantik', 'cebelitarik']),
  r('kocaeli-houston', 'gemi', 23, 'orta', ['celikSac', 'yedekParca', 'duzCam'], 0.12, 'Houston Limanı', [[29.9, 40.8], [29.4, 40.75], [28.3, 40.7], ...MARMARA_OUT, ...MED_W.slice(2), ...ATL_HOU], ['cebelitarik', 'atlantik']),
  r('tokyo-kocaeli', 'gemi', 38, 'orta', ['yedekParca', 'makine', 'evParca', 'tibbiCihaz'], 0.15, 'Körfez Limanları', [...PACIFIC_JP, ...rev(INDIAN).slice(1), ...rev(SUEZ_N), ...AEGEAN_N, [29.4, 40.75], [29.85, 40.76]], ['suveys']),
  r('mersin-mumbai', 'gemi', 15, 'orta', ['mermer', 'findik', 'duzCam', 'kayisi'], 0.15, 'Nhava Sheva Limanı', [...MERSIN_S, ...SUEZ_N, ...ARABIAN], ['suveys']),
  r('mumbai-mersin', 'gemi', 16, 'orta', ['pamukIplik', 'ilac', 'granul', 'kahve'], 0.15, 'Mersin Limanı', [...rev(ARABIAN), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('singapur-mersin', 'gemi', 22, 'orta', ['granul', 'batarya', 'tibbiCihaz'], 0.12, 'Mersin Limanı', [[103.85, 1.27], ...rev(INDIAN.slice(0, 9)), ...rev(SUEZ_N), [35.3, 35.3], [34.65, 36.75]], ['suveys']),
  r('mersin-cidde', 'gemi', 6, 'orta', ['narenciye', 'tavuk', 'un', 'insaatDemiri'], 0.12, 'Cidde İslami Limanı', [...MERSIN_S, ...SUEZ_N.slice(0, 6), ...JEDDAH], ['suveys']),
];

const GENERIC_IMPORTS = ['makine', 'yedekParca', 'granul', 'tibbiCihaz'];

/** Yabancı şehrin bize sattığı ürünler: önce o şehirden, sonra aynı ülkeden gelen ithalat rotaları. */
function importsFrom(city: string): string[] {
  const own = BASE_ROUTES.filter((x) => x.from === city && CITIES[x.to]?.domestic).flatMap((x) => x.products);
  if (own.length) return [...new Set(own)].slice(0, 5);
  const country = CITIES[city]?.country;
  const same = BASE_ROUTES.filter((x) => CITIES[x.from]?.country === country && !CITIES[x.from]?.domestic && CITIES[x.to]?.domestic).flatMap((x) => x.products);
  return same.length ? [...new Set(same)].slice(0, 5) : GENERIC_IMPORTS;
}

/**
 * Her il hem ihracat hem ithalat görsün: ithalat rotası 2'den az olan ilin ihracat rotalarının
 * tersi (aynı yol, aynı süre) ithalat rotası olarak eklenir.
 */
function reverseImports(base: RouteDef[]): RouteDef[] {
  const ids = new Set(base.map((x) => x.id));
  const out: RouteDef[] = [];
  const domestic = [...new Set(base.flatMap((x) => [x.from, x.to]).filter((c) => CITIES[c]?.domestic))];
  for (const city of domestic) {
    const imports = base.filter((x) => x.to === city && !CITIES[x.from]?.domestic).length;
    const exports = base.filter((x) => x.from === city && !CITIES[x.to]?.domestic);
    const seen = new Set<string>();
    for (const x of exports) {
      if (imports + out.filter((o) => o.to === city).length >= 2) break;
      const id = `${x.to}-${x.from}`;
      if (ids.has(id) || seen.has(x.to)) continue;
      seen.add(x.to);
      ids.add(id);
      out.push({ ...x, id, from: x.to, to: x.from, path: rev(x.path), products: importsFrom(x.to), customsPlace: `${CITIES[city].name} Gümrük Müdürlüğü` });
    }
  }
  return out;
}

export const ROUTES: RouteDef[] = [...BASE_ROUTES, ...reverseImports(BASE_ROUTES)];

export const ROUTE_BY_ID: Record<string, RouteDef> = Object.fromEntries(ROUTES.map((x) => [x.id, x]));
