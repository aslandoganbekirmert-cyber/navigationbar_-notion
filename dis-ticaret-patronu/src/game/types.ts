export type LonLat = [lon: number, lat: number];

export type Mode = 'gemi' | 'tir' | 'tren' | 'ucak' | 'roro';
export type Direction = 'ithalat' | 'ihracat';
export type Risk = 'dusuk' | 'orta' | 'yuksek';
export type Currency = 'usd' | 'eur';
export type Region = 'tr' | 'ab' | 'kafkas' | 'ortadogu' | 'iran' | 'korfez' | 'uzakdogu' | 'amerika' | 'karadeniz';
export type Category = 'elektronik' | 'sanayi' | 'tarim' | 'gida' | 'tekstil' | 'insaat' | 'mobilya';
export type Via = 'suveys' | 'kapikule' | 'habur' | 'kafkas' | 'cebelitarik' | 'atlantik' | 'kapikoy';
export type DocId = 'mense' | 'eur1' | 'atr' | 'ce' | 'helal' | 'bitki';
export type Payment = 'pesin' | 'akreditif' | 'mal';
export type CityClass = 'A' | 'B' | 'C' | 'D';

export interface City {
  id: string;
  name: string;
  pos: LonLat;
  country: string;
  /** Türkiye'deki şehirler: oyuncunun ofis ve deposu olabilir. */
  domestic: boolean;
}

export interface RouteDef {
  id: string;
  mode: Mode;
  from: string;
  to: string;
  path: LonLat[];
  /** Oyun günü cinsinden yol süresi. */
  days: number;
  risk: Risk;
  products: string[];
  customsChance: number;
  customsPlace: string;
  via?: Via[];
}

export interface Product {
  id: string;
  name: string;
  basePrice: number;
  category: Category;
  /** Depoda bozulmadan kaç gün durur; yoksa bozulmaz. */
  shelfDays?: number;
  /** Hasat/sezon ayları (1–12): bu aylarda teklif bol ve alış ucuz. */
  season?: number[];
  /** Yalnızca hukuk departmanı olan firmalara açılan büyük ihale ürünü. */
  tender?: boolean;
}

export interface Offer {
  id: string;
  routeId: string;
  productId: string;
  direction: Direction;
  volume: string;
  /** Mal bedeli (TL). */
  cost: number;
  /** Taşıma bedeli, kiralık araçla (TL). */
  freight: number;
  /** İthalatta yurt içi satış değeri (TL); ihracatta teslimdeki döviz karşılığının bugünkü TL değeri. */
  value: number;
  /** İhracatta alıcının ödediği döviz tutarı. */
  valueFx?: number;
  currency?: Currency;
  docs: DocId[];
  expiresAt: number;
  /** Süreli kontrat: teslim son günü (oyun saati, ms) ve zamanında teslim primi. */
  deadline?: number;
  bonus?: number;
  /** Fuar ya da şube gibi özel kaynaktan gelen teklif. */
  tag?: 'fuar' | 'ihale' | 'distributor' | 'kontrat';
  /** Pazarlık yapıldıysa elde edilen çarpan (tekrar pazarlık edilemez). */
  nego?: number;
}

export interface OrderOptions {
  docs: boolean;
  payment: Payment;
  /** Tırda çift şoför: süre kısa, navlun pahalı. */
  doubleDriver: boolean;
  vehicleId?: string;
  ownContainer: boolean;
  insurance: boolean;
  /** Vadeli döviz ile kuru sabitle (ihracat). */
  hedge: boolean;
}

export interface CustomsEvent {
  at: number;
  place: string;
  fee: number;
  waitMs: number;
  status: 'beklemede' | 'aktif' | 'bekleniyor' | 'cozuldu';
  waitUntil?: number;
  /** Oyuncu bu saate kadar karar vermezse yük kendiliğinden beklemeye alınır. */
  autoAt?: number;
}

export interface Shipment {
  id: string;
  routeId: string;
  productId: string;
  direction: Direction;
  volume: string;
  cost: number;
  value: number;
  valueFx?: number;
  currency?: Currency;
  hedgeRate?: number;
  payment: Payment;
  insured: boolean;
  docsOk: boolean;
  vehicleId?: string;
  ownContainer: boolean;
  departAt: number;
  arriveAt: number;
  deadline?: number;
  bonus?: number;
  /** İthalatta varışta ödenecek gümrük vergisi. */
  duty?: number;
  customs?: CustomsEvent;
  /** Olay kaynaklı ek gecikme uygulandı mı (aynı olay iki kez geciktirmesin). */
  delayedBy?: string[];
}

export interface StockItem {
  id: string;
  productId: string;
  volume: string;
  cost: number;
  value: number;
  arrivedAt: number;
  /** Değerin belirlendiği andaki fiyat endeksi (enflasyonla değer artar). */
  pi: number;
  /** Gümrük vergisi antrepo sayesinde ertelendi (TL). */
  dutyDue?: number;
}

export type DepotKind = 'ardiye' | 'kira' | 'mulk';
export type DepotSize = 'kucuk' | 'orta' | 'buyuk';
export type DepotUpgrade = 'raf' | 'soguk' | 'antrepo' | 'forklift' | 'guvenlik' | 'gunes' | 'kiraya';

export interface Depot {
  kind: DepotKind;
  size?: DepotSize;
  upgrades: DepotUpgrade[];
  items: StockItem[];
  /** Kiralık depo: sözleşme bitişi ve aylık kira. */
  leaseUntil?: number;
  rent?: number;
  /** Depo işletmesi (yalnız kira/mülk): rol → kişi sayısı. */
  staff?: Partial<Record<'sef' | 'operator' | 'guvenlik' | 'muhasebe', number>>;
  /** Depo yönetim yazılımı. */
  software?: DepotSoftware;
  /** Mal kabul bonusunun en son işlendiği an (aynı parti iki kez artmasın). */
  intakeAt?: number;
}

export interface DepotSoftware {
  vendor: string;
  /** Kurulum bitişi; öncesinde yazılım çalışmaz. */
  readyAt: number;
  /** Çöktü ve henüz karar verilmedi. */
  crashed?: boolean;
  /** Destek bu saatte düzeltecek. */
  downUntil?: number;
}

export interface Vehicle {
  id: string;
  modelId: string;
  /** 0–100 bakım durumu. */
  condition: number;
  busyUntil: number;
  trips: number;
}

export interface Loan {
  id: string;
  kind: 'ticari' | 'ihracat' | 'kmh';
  principal: number;
  /** Aylık faiz oranı (0.03 = %3). */
  rate: number;
  monthsLeft: number;
  payment: number;
}

export interface Receivable {
  id: string;
  amount: number;
  dueAt: number;
  country: string;
  text: string;
}

export interface WorldEvent {
  id: string;
  kind: EventKind;
  /** Haber bandına düştüğü an (uyarı). */
  announceAt: number;
  startAt: number;
  endAt: number;
  target?: string;
  announced: boolean;
  started: boolean;
}

export type EventKind = 'suveys' | 'grev' | 'navlun' | 'kur' | 'firtina' | 'kapikule' | 'kota' | 'yaptirim' | 'yakit' | 'habur';

export interface News {
  id: string;
  at: number;
  text: string;
  tone: 'iyi' | 'kotu' | 'notr';
}

export type DecisionKind = 'kacak' | 'vergi' | 'zam' | 'kalite' | 'kaza' | 'distributor' | 'yazilim';

export interface Decision {
  id: string;
  kind: DecisionKind;
  createdAt: number;
  /** Karar verilmezse bu saatte varsayılan seçenek uygulanır. */
  autoAt: number;
  amount?: number;
  shipmentId?: string;
  country?: string;
  /** Depo kararları (ör. yazılım çökmesi) için şehir. */
  city?: string;
}

export interface Holding {
  qty: number;
  avg: number;
}

export interface Forward {
  id: string;
  commodity: string;
  qty: number;
  price: number;
  settleAt: number;
}

export interface Rival {
  name: string;
  province: string;
  month: number;
  year: number;
  /** Günlük ortalama ihracat (TL, fiyat endeksinden önce). */
  power: number;
}

export interface GameState {
  version: 3;
  clock: number;
  profile: { firm: string; color: string; province: string; started: boolean };
  cash: number;
  xp: number;
  rep: number;
  shipments: Shipment[];
  depots: Record<string, Depot>;
  offers: Offer[];
  nextOffersAt: number;

  office: { tier: number; decor: string[] };
  cityOffices: string[];
  branches: Record<string, { partner: boolean; readyAt: number; distributorUntil?: number }>;
  departments: string[];
  staff: { morale: number; raiseMul: number; trainedUntil: number };
  union: boolean;
  fairs: Record<string, number>;
  tradeCount: Record<string, number>;
  yearExportByCountry: Record<string, number>;

  fleet: Vehicle[];
  containers: { owned: number; away: { n: number; backAt: number }[] };
  life: string[];

  fx: { usd: number; eur: number; usdHist: number[] };
  fxHold: { usd: number; eur: number };
  keepFx: boolean;
  priceIndex: number;
  fuel: number;
  bank: { loans: Loan[]; deposit: number; score: number; missed: number };
  receivables: Receivable[];
  commodities: Record<string, { price: number; hist: number[] }>;
  holdings: Record<string, Holding>;
  forwards: Forward[];

  events: WorldEvent[];
  news: News[];
  decisions: Decision[];
  licenseUntil: number;

  quests: string[];
  awards: string[];
  rivals: Rival[];
  stats: {
    delivered: number;
    profit: number;
    onTime: number;
    late: number;
    yearExport: number;
    monthExport: number;
    exportTotal: number;
    importTotal: number;
    negotiations: number;
  };

  /** Özel para: görev, seviye, unvan, lig ve günlük girişle kazanılır. */
  muhur: number;
  /** Ödülü verilmiş en yüksek seviye. */
  rewardedLevel: number;
  /** Ulaşılan en yüksek unvan basamağı (RANKS sırası). */
  rank: number;
  /** Mühür ya da nakitle açılan ek sefer yuvası. */
  extraSlots: number;
  /** Günlük giriş ödülü: son alınan gün (YYYY-AA-GG) ve seri. */
  daily: { key: string; streak: number };

  /** Bir sonraki günlük/aylık işlemler. */
  nextDayAt: number;
  day: number;
  log: LogEntry[];
  seq: number;
  rng: number;
}

export interface LogEntry {
  id: string;
  at: number;
  text: string;
}
