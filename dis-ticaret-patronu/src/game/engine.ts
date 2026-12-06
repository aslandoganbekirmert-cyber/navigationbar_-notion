import { CITIES, DEPOT_CITIES } from './data/cities';
import { MODES } from './data/modes';
import { PRODUCTS } from './data/products';
import { ROUTES, ROUTE_BY_ID } from './data/routes';
import { signedTl } from './format';
import { nextRandom } from './rng';
import type { GameState, LogEntry, Offer, Risk, Shipment } from './types';

export const MINUTE = 60_000;
const OFFER_COUNT = 6;
const OFFER_LIFETIME = 10 * MINUTE;
const OFFER_REFRESH = 2 * MINUTE;
const LOG_LIMIT = 30;

const VOLUME_FACTOR: Record<string, number> = {
  Parsiyel: 0.5,
  'Komple tır': 1,
  "20' konteyner": 1,
  "40' High Cube": 1.8,
  'Hava kargo': 0.6,
  'Tır dorsesi': 1,
};

const MARGIN: Record<Risk, [number, number]> = {
  dusuk: [0.1, 0.16],
  orta: [0.16, 0.26],
  yuksek: [0.24, 0.36],
};

export type ActionError = 'nakit' | 'yuva' | 'yok';

export interface ActionResult {
  state: GameState;
  error?: ActionError;
}

// ---------- yardımcılar ----------

function clone(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state));
}

function rand(s: GameState, min = 0, max = 1): number {
  const [v, next] = nextRandom(s.rng);
  s.rng = next;
  return min + v * (max - min);
}

function pick<T>(s: GameState, list: readonly T[]): T {
  return list[Math.floor(rand(s) * list.length) % list.length];
}

function id(s: GameState, prefix: string): string {
  s.seq += 1;
  return `${prefix}${s.seq}`;
}

function log(s: GameState, text: string, events?: LogEntry[]): void {
  const entry = { id: id(s, 'l'), at: s.clock, text };
  s.log = [entry, ...s.log].slice(0, LOG_LIMIT);
  events?.push(entry);
}

const round100 = (n: number) => Math.round(n / 100) * 100;

export function progress(sh: Shipment, clock: number): number {
  const dur = sh.arriveAt - sh.departAt;
  return dur <= 0 ? 1 : Math.min(1, Math.max(0, (clock - sh.departAt) / dur));
}

/** Oyuncuya gösterilen kalan "gerçek dünya" süresi (saat). */
export function remainingHours(sh: Shipment, clock: number): number {
  return (1 - progress(sh, clock)) * ROUTE_BY_ID[sh.routeId].displayHours;
}

export function directionOf(routeId: string) {
  return CITIES[ROUTE_BY_ID[routeId].from].domestic ? 'ihracat' : 'ithalat';
}

// ---------- teklifler ----------

function makeOffer(s: GameState): Offer {
  const route = pick(s, ROUTES);
  const product = PRODUCTS[pick(s, route.products)];
  const volume = pick(s, MODES[route.mode].volumes);
  const cost = round100(product.basePrice * (VOLUME_FACTOR[volume] ?? 1) * rand(s, 0.9, 1.1));
  const [lo, hi] = MARGIN[route.risk];
  return {
    id: id(s, 'o'),
    routeId: route.id,
    productId: product.id,
    direction: directionOf(route.id),
    volume,
    cost,
    value: round100(cost * (1 + rand(s, lo, hi))),
    expiresAt: s.clock + OFFER_LIFETIME,
  };
}

function refreshOffers(s: GameState): void {
  s.offers = s.offers.filter((o) => o.expiresAt > s.clock);
  if (s.clock >= s.nextOffersAt || s.offers.length === 0) {
    while (s.offers.length < OFFER_COUNT) s.offers.push(makeOffer(s));
    s.nextOffersAt = s.clock + OFFER_REFRESH;
  }
}

// ---------- başlangıç ----------

export function createInitialState(seed: number): GameState {
  const s: GameState = {
    version: 1,
    clock: 0,
    cash: 600_000,
    slots: 3,
    shipments: [],
    depots: Object.fromEntries(DEPOT_CITIES.map((c) => [c, []])),
    offers: [],
    nextOffersAt: 0,
    log: [],
    seq: 0,
    rng: seed | 0,
    stats: { delivered: 0, profit: 0 },
  };
  // Haritanın boş açılmaması için yolda bir başlangıç seferi.
  const route = ROUTE_BY_ID['stuttgart-istanbul'];
  s.shipments.push({
    id: id(s, 's'),
    routeId: route.id,
    productId: 'yedekParca',
    direction: 'ithalat',
    volume: 'Parsiyel',
    cost: 70_000,
    value: 86_000,
    departAt: -route.minutes * MINUTE * 0.3,
    arriveAt: route.minutes * MINUTE * 0.7,
  });
  refreshOffers(s);
  log(s, 'Mahmutpaşa ofisine hoş geldin. Piyasadan ilk siparişini ver.');
  return s;
}

// ---------- eylemler ----------

export function buyOffer(state: GameState, offerId: string): ActionResult {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return { state, error: 'yok' };
  if (state.shipments.length >= state.slots) return { state, error: 'yuva' };
  if (state.cash < offer.cost) return { state, error: 'nakit' };

  const s = clone(state);
  const route = ROUTE_BY_ID[offer.routeId];
  s.cash -= offer.cost;
  s.offers = s.offers.filter((o) => o.id !== offerId);
  const shipment: Shipment = {
    id: id(s, 's'),
    routeId: offer.routeId,
    productId: offer.productId,
    direction: offer.direction,
    volume: offer.volume,
    cost: offer.cost,
    value: offer.value,
    departAt: s.clock,
    arriveAt: s.clock + route.minutes * MINUTE,
  };
  if (rand(s) < route.customsChance) {
    shipment.customs = {
      at: rand(s, 0.55, 0.9),
      place: route.customsPlace,
      fee: Math.max(2500, round100(offer.cost * 0.03)),
      waitMs: route.minutes * MINUTE * 0.25,
      status: 'beklemede',
    };
  }
  s.shipments.push(shipment);
  log(s, `${PRODUCTS[offer.productId].name} siparişi verildi: ${CITIES[route.from].name} → ${CITIES[route.to].name}`);
  return { state: s };
}

export function sellStock(state: GameState, depotId: string, itemId: string): ActionResult {
  const item = state.depots[depotId]?.find((i) => i.id === itemId);
  if (!item) return { state, error: 'yok' };
  const s = clone(state);
  s.depots[depotId] = s.depots[depotId].filter((i) => i.id !== itemId);
  s.cash += item.value;
  s.stats.profit += item.value - item.cost;
  log(s, `${PRODUCTS[item.productId].name} toptan satıldı`);
  return { state: s };
}

export function resolveCustoms(state: GameState, shipmentId: string, choice: 'ode' | 'bekle'): ActionResult {
  const sh = state.shipments.find((x) => x.id === shipmentId);
  if (!sh?.customs || sh.customs.status !== 'aktif') return { state, error: 'yok' };
  if (choice === 'ode' && state.cash < sh.customs.fee) return { state, error: 'nakit' };
  const s = clone(state);
  const c = s.shipments.find((x) => x.id === shipmentId)!.customs!;
  if (choice === 'ode') {
    s.cash -= c.fee;
    c.status = 'cozuldu';
    log(s, `${c.place}: müşavir halletti, yük yolda`);
  } else {
    c.status = 'bekleniyor';
    c.waitUntil = s.clock + c.waitMs;
    log(s, `${c.place}: inceleme bekleniyor`);
  }
  return { state: s };
}

// ---------- zaman ----------

/** Seferi gümrük noktasında, şu anki saatte sabit tutar. */
function holdAt(sh: Shipment, at: number, time: number): void {
  const dur = sh.arriveAt - sh.departAt;
  sh.departAt = time - at * dur;
  sh.arriveAt = sh.departAt + dur;
}

function arrive(s: GameState, sh: Shipment, events: LogEntry[]): void {
  const route = ROUTE_BY_ID[sh.routeId];
  const product = PRODUCTS[sh.productId].name;
  s.stats.delivered += 1;
  if (sh.direction === 'ihracat') {
    s.cash += sh.value;
    s.stats.profit += sh.value - sh.cost;
    log(s, `${product} ${CITIES[route.to].name} alıcısına teslim edildi. Kâr ${signedTl(sh.value - sh.cost)}`, events);
  } else {
    (s.depots[route.to] ??= []).push({ id: id(s, 'd'), productId: sh.productId, volume: sh.volume, cost: sh.cost, value: sh.value });
    log(s, `${product} ${CITIES[route.to].name} deposuna indi`, events);
  }
}

/**
 * Oyun saatini dtMs kadar ilerletir. Büyük dt (çevrimdışı dönüş) de doğru işlenir:
 * gümrük beklemeleri ve varışlar zamanlarına göre çözülür.
 */
export function advance(state: GameState, dtMs: number): { state: GameState; events: LogEntry[] } {
  if (dtMs <= 0) return { state, events: [] };
  const s = clone(state);
  const events: LogEntry[] = [];
  s.clock += dtMs;
  const remaining: Shipment[] = [];
  for (const sh of s.shipments) {
    const c = sh.customs;
    if (c) {
      if (c.status === 'beklemede') {
        const trigger = sh.departAt + c.at * (sh.arriveAt - sh.departAt);
        if (s.clock >= trigger) {
          c.status = 'aktif';
          log(s, `${c.place}: ${PRODUCTS[sh.productId].name} incelemeye alındı`, events);
        }
      }
      if (c.status === 'aktif') holdAt(sh, c.at, s.clock);
      if (c.status === 'bekleniyor') {
        if (s.clock < (c.waitUntil ?? 0)) holdAt(sh, c.at, s.clock);
        else {
          holdAt(sh, c.at, c.waitUntil ?? s.clock);
          c.status = 'cozuldu';
        }
      }
    }
    if (s.clock >= sh.arriveAt) arrive(s, sh, events);
    else remaining.push(sh);
  }
  s.shipments = remaining;
  refreshOffers(s);
  return { state: s, events };
}
