export type LonLat = [lon: number, lat: number];

export type Mode = 'gemi' | 'tir' | 'tren' | 'ucak' | 'roro';

export type Direction = 'ithalat' | 'ihracat';

export type Risk = 'dusuk' | 'orta' | 'yuksek';

export interface City {
  id: string;
  name: string;
  pos: LonLat;
  /** Türkiye'deki şehirlerde oyuncunun deposu olabilir. */
  domestic: boolean;
}

export interface RouteDef {
  id: string;
  mode: Mode;
  from: string;
  to: string;
  path: LonLat[];
  /** Oyunda gerçek zamanlı sefer süresi (dakika). */
  minutes: number;
  /** Oyuncuya gösterilen "gerçek dünya" süresi (saat). */
  displayHours: number;
  risk: Risk;
  /** Bu rotada taşınabilecek ürünler. */
  products: string[];
  /** Gümrük/sınır incelemesi olasılığı (0–1). */
  customsChance: number;
  /** İnceleme olursa yaşandığı yer. */
  customsPlace: string;
}

export interface Product {
  id: string;
  name: string;
  /** Bir partinin ortalama alış maliyeti (TL). */
  basePrice: number;
}

export interface Offer {
  id: string;
  routeId: string;
  productId: string;
  direction: Direction;
  volume: string;
  cost: number;
  /** Teslimde beklenen satış değeri (TL). */
  value: number;
  expiresAt: number;
}

export interface CustomsEvent {
  /** Sefer ilerlemesinin hangi noktasında tetiklenir (0–1). */
  at: number;
  place: string;
  fee: number;
  waitMs: number;
  status: 'beklemede' | 'aktif' | 'bekleniyor' | 'cozuldu';
  waitUntil?: number;
}

export interface Shipment {
  id: string;
  routeId: string;
  productId: string;
  direction: Direction;
  volume: string;
  cost: number;
  value: number;
  departAt: number;
  arriveAt: number;
  customs?: CustomsEvent;
}

export interface StockItem {
  id: string;
  productId: string;
  volume: string;
  cost: number;
  value: number;
}

export interface LogEntry {
  id: string;
  at: number;
  text: string;
}

export interface GameState {
  version: 1;
  /** Oyun saati (ms). */
  clock: number;
  cash: number;
  slots: number;
  shipments: Shipment[];
  depots: Record<string, StockItem[]>;
  offers: Offer[];
  nextOffersAt: number;
  log: LogEntry[];
  seq: number;
  rng: number;
  stats: { delivered: number; profit: number };
}
