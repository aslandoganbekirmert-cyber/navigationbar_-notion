import { CITIES } from '../data/cities';
import { COUNTRIES, DOCS } from '../data/countries';
import { CONTAINER, VEHICLE_BY_ID } from '../data/fleet';
import { BANK } from '../data/market';
import { MODES, VOLUMES } from '../data/modes';
import { PRODUCTS } from '../data/products';
import { ROUTE_BY_ID } from '../data/routes';
import type { GameState, Offer, OrderOptions, Risk, RouteDef, Shipment } from '../types';
import { DAY, chance, clone, fail, id, log, monthOf, pick, px, rand, round100, type ActionResult } from './core';
import { availableRoutes, foreignEnd, hasBranchIn, hasDept, level, officeProvinces, routeCountry, slots, startProvince } from './select';
import { eventOn, onHoliday } from './world';

/** Teklifler 30 gerçek dakika geçerli: oyuncuyu acele ettirmez (geri bildirim 2026-12). */
export const OFFER_LIFETIME = 15 * DAY;
const OFFER_REFRESH = 2 * DAY;
const BASE_OFFERS = 9;

const MARGIN: Record<Risk, [number, number]> = {
  dusuk: [0.08, 0.15],
  orta: [0.12, 0.22],
  yuksek: [0.18, 0.32],
};
/** Toptancı depodaki malı piyasa değerinin %92'sine alır (actions.ts sellStock). */
export const WHOLESALE = 0.92;

function pctFor(s: GameState, kind: 'sellBonus' | 'buyDiscount', productId: string, r: RouteDef): number {
  const prod = PRODUCTS[productId];
  const region = COUNTRIES[routeCountry(r)].region;
  let pct = 0;
  for (const p of officeProvinces(s)) {
    const m = p.mods[kind];
    if (!m) continue;
    const regions = 'regions' in m ? m.regions : undefined;
    const hit = m.products?.includes(productId) || m.categories?.includes(prod.category) || regions?.includes(region);
    if (hit) pct = Math.max(pct, m.pct);
  }
  return pct;
}

function makeOffer(s: GameState, routes: RouteDef[], tag?: Offer['tag']): Offer | undefined {
  // Çeşitlilik: listede henüz olmayan rota ve ürünler öne çıkar.
  const shown = new Set(s.offers.map((o) => o.routeId));
  // Yön dengesi: ithalat ve ihracat aşağı yukarı yarı yarıya gelsin.
  const wantImport = chance(s, 0.45);
  const side = routes.filter((x) => !CITIES[x.from].domestic === wantImport);
  const pool0 = side.length && !tag ? side : routes;
  const fresh = pool0.filter((x) => !shown.has(x.id));
  const r = pick(s, fresh.length && chance(s, 0.8) ? fresh : pool0);
  const country = routeCountry(r);
  if (onHoliday(s, country) && tag !== 'fuar') return undefined;
  if (eventOn(s, 'yaptirim', country) || eventOn(s, 'grev', foreignEnd(r))) return undefined;
  const month = monthOf(s.clock);
  let pool = r.products.filter((p) => !PRODUCTS[p].tender || (hasDept(s, 'hukuk') && officeProvinces(s).some((x) => x.mods.tenders)));
  if (pool.length === 0) return undefined;
  const inSeason = pool.filter((p) => PRODUCTS[p].season?.includes(month));
  if (inSeason.length && chance(s, 0.5)) pool = inSeason;
  const offered = new Set(s.offers.map((o) => o.productId));
  const unseen = pool.filter((p) => !offered.has(p));
  if (unseen.length) pool = unseen;
  const productId = pick(s, pool);
  const direction = CITIES[r.from].domestic ? 'ihracat' : 'ithalat';
  if (direction === 'ihracat' && eventOn(s, 'kota', productId)) return undefined;
  const prod = PRODUCTS[productId];
  const volume = pick(s, level(s) >= 2 ? MODES[r.mode].volumes : MODES[r.mode].volumes.slice(0, 1));
  const vf = VOLUMES[volume].factor;
  let cost = prod.basePrice * vf * rand(s, 0.9, 1.1) * s.priceIndex;
  if (prod.season?.includes(month)) cost *= 0.9;
  cost *= 1 - pctFor(s, 'buyDiscount', productId, r);
  if (direction === 'ithalat' && country === 'cn' && hasBranchIn(s, 'cn')) cost *= 0.85;
  if (direction === 'ithalat' && country === 'de' && hasBranchIn(s, 'de') && prod.category === 'sanayi') cost *= 0.9;
  const [lo, hi] = MARGIN[r.risk];
  let margin = rand(s, lo, hi) + (tag === 'fuar' ? 0.15 : 0) + (prod.tender ? 0.2 : 0);
  if (direction === 'ihracat') margin += pctFor(s, 'sellBonus', productId, r);
  const region = COUNTRIES[country].region;
  const yd = s.clock / DAY % 360;
  if (direction === 'ihracat' && prod.category === 'gida' && (region === 'korfez' || region === 'ortadogu') && yd >= 40 && yd < 60) margin += 0.15;
  if (direction === 'ihracat' && prod.category === 'tekstil' && region === 'ab' && yd >= 300 && yd < 345) margin += 0.15;
  if (direction === 'ihracat' && country === 'us' && hasBranchIn(s, 'us')) margin += 0.3;
  if (direction === 'ihracat' && country === 'iq' && hasBranchIn(s, 'iq') && (prod.category === 'insaat' || prod.category === 'gida')) margin += 0.2;
  if (direction === 'ihracat' && country === 'de' && hasBranchIn(s, 'de')) margin += 0.1;
  if (s.life.includes('togu') && direction === 'ihracat' && prod.category === 'sanayi') margin += 0.03;
  // Değer, mal + kiralık navlun üzerinden hesaplanır; ihracatta aracı komisyonu ve akreditif masrafı,
  // ithalatta toptan satış iskontosu ve gümrük vergisi fiyata gömülüdür. Şube açan oyuncu komisyondan kurtulur.
  const freight = baseFreight(s, r, volume);
  const base = cost + freight;
  const value =
    direction === 'ihracat'
      ? round100((base * (1 + margin)) / (1 - 0.1 - BANK.lcFee) / (1 - COUNTRIES[country].exportDuty * 0.3))
      : round100((base * (1 + margin) * (1 + COUNTRIES[country].importDuty)) / WHOLESALE);
  const offer: Offer = {
    id: id(s, 'o'),
    routeId: r.id,
    productId,
    direction,
    volume,
    cost: round100(cost),
    freight,
    value,
    docs: direction === 'ihracat' ? COUNTRIES[country].docs(prod.category) : [],
    expiresAt: s.clock + OFFER_LIFETIME,
    tag: tag ?? (prod.tender ? 'ihale' : undefined),
  };
  if (direction === 'ihracat') {
    offer.currency = COUNTRIES[country].currency;
    offer.valueFx = Math.round(value / s.fx[offer.currency]);
  }
  if (!tag && chance(s, 0.25)) {
    offer.tag = 'kontrat';
    offer.deadline = s.clock + Math.ceil(r.days * 1.6 + 3) * DAY;
    offer.bonus = round100(value * 0.12);
  }
  return offer;
}

export function baseFreight(s: GameState, r: RouteDef, volume: string): number {
  let f = MODES[r.mode].freightPerDay * r.days * VOLUMES[volume].teu * s.priceIndex;
  if (r.mode === 'tir' || r.mode === 'roro') f *= s.fuel;
  if (r.mode === 'gemi' && eventOn(s, 'navlun')) f *= 1.6;
  if (r.via?.includes('suveys') && eventOn(s, 'suveys')) f *= 1.5;
  const region = COUNTRIES[routeCountry(r)].region;
  let disc = 0;
  for (const p of officeProvinces(s)) {
    const m = p.mods.freightDisc;
    if (m && (!m.modes || m.modes.includes(r.mode)) && (!m.regions || m.regions.includes(region))) disc = Math.max(disc, m.pct);
  }
  return round100(f * (1 - disc));
}

export function refreshOffers(s: GameState, force = false): void {
  s.offers = s.offers.filter((o) => o.expiresAt > s.clock);
  if (!force && s.clock < s.nextOffersAt) return;
  s.nextOffersAt = s.clock + OFFER_REFRESH;
  if (s.licenseUntil > s.clock) return;
  const routes = availableRoutes(s);
  const target = Math.round(BASE_OFFERS * (startProvince(s).mods.offers ?? 1) + Math.min(6, s.cityOffices.length * 2));
  let guard = 0;
  while (s.offers.filter((o) => !o.tag || o.tag === 'kontrat' || o.tag === 'ihale').length < target && guard++ < 40) {
    const o = makeOffer(s, routes);
    if (o) s.offers.push(o);
  }
}

/** Fuara katılınca o ülkeye özel kârlı teklifler gelir. */
export function fairOffers(s: GameState, country: string, n: number): void {
  const routes = availableRoutes(s).filter((r) => routeCountry(r) === country);
  for (let i = 0; i < n && routes.length; i++) {
    const o = makeOffer(s, routes, 'fuar');
    if (o) s.offers.push(o);
  }
}

export const defaultOptions = (offer: Offer): OrderOptions => ({
  docs: true,
  payment: offer.direction === 'ihracat' ? 'akreditif' : 'pesin',
  doubleDriver: false,
  ownContainer: false,
  insurance: true,
  hedge: false,
});

export interface Quote {
  goods: number;
  freight: number;
  docs: number;
  insurance: number;
  bankFee: number;
  hedgeFee: number;
  emptyReturn: number;
  /** Şimdi ödenecek toplam. */
  total: number;
  /** Teslimde beklenen gelir (ihracat) ya da depo değeri (ithalat). */
  income: number;
  commission: number;
  duty: number;
  profit: number;
  days: number;
  customsChance: number;
  notes: string[];
}

export function quote(s: GameState, offer: Offer, o: OrderOptions): Quote {
  const r = ROUTE_BY_ID[offer.routeId];
  const country = COUNTRIES[routeCountry(r)];
  const notes: string[] = [];
  let freight = baseFreight(s, r, offer.volume);
  let days = r.days;
  const vehicle = o.vehicleId ? s.fleet.find((v) => v.id === o.vehicleId) : undefined;
  if (vehicle) {
    const m = VEHICLE_BY_ID[vehicle.modelId];
    freight *= 1 - m.freightCut;
    days /= m.speed;
    if (m.frigo) notes.push('Frigo dorse: yük bozulmaz.');
  }
  if (r.mode === 'tir' && o.doubleDriver) {
    freight *= 1.4;
    days *= 0.65;
  } else if (r.mode === 'tir' && days > 2) notes.push('Tek şoför: AB kuralı gereği günde 9 saat sürer.');
  let emptyReturn = 0;
  if (r.mode === 'gemi' && o.ownContainer) {
    freight *= 1 - CONTAINER.cut;
    if (!hasBranchIn(s, country.id)) emptyReturn = round100(freight * CONTAINER.emptyReturn);
  }
  if (startProvince(s).mods.winterDelay && r.from === 'trabzon' && r.mode === 'tir' && [12, 1, 2].includes(monthOf(s.clock))) {
    days *= 1.25;
    notes.push('Kış: dağ yollarında gecikme.');
  }
  for (const kind of ['suveys', 'kapikule', 'habur'] as const) if (r.via?.includes(kind) && eventOn(s, kind)) notes.push('Güzergâhta kriz var: gecikme beklenir.');
  const docCost = offer.direction === 'ihracat' && o.docs ? offer.docs.reduce((a, d) => a + px(s, DOCS[d].cost), 0) * (hasDept(s, 'gumruk') ? 0.8 : 1) : 0;
  const insurance = o.insurance ? round100(offer.cost * BANK.insurance) : 0;
  let income = offer.value;
  let commission = 0;
  let duty = 0;
  let bankFee = 0;
  let hedgeFee = 0;
  if (offer.direction === 'ihracat') {
    if (o.payment === 'pesin') income *= 0.94;
    if (o.payment === 'mal') income *= 1.06;
    if (o.payment === 'akreditif') bankFee = round100(offer.value * BANK.lcFee);
    if (!o.docs && offer.docs.length) {
      income *= 0.92;
      notes.push('Belgesiz: gümrükte takılma riski yüksek, vergi indirimi yok.');
    }
    income *= 1 - country.exportDuty * (o.docs ? 0.3 : 1);
    if (!hasBranchIn(s, country.id)) {
      commission = round100(income * 0.1);
      notes.push('Şuben yok: yerel aracı %10 komisyon alır.');
    }
    if (o.hedge) hedgeFee = round100(offer.value * BANK.hedgeFee);
    if (o.payment === 'mal') notes.push(`Mal mukabili: alıcı 30 gün sonra öder, ödememe riski %${Math.round(country.payRisk * 100)}.`);
  } else {
    income *= WHOLESALE;
    notes.push('Gelir, depoya inince toptancıya satış (%92) varsayımıyla. Pazarlıkla daha fazlası alınabilir.');
    const freeZone = officeProvinces(s).some((p) => p.mods.freeZone && p.id === r.to);
    duty = freeZone ? 0 : round100(offer.cost * country.importDuty);
    if (freeZone) notes.push('Serbest bölge: gümrük vergisi yok.');
    else if (duty) notes.push(`${country.agreement}: gümrük vergisi %${Math.round(country.importDuty * 100)}.`);
  }
  let customsChance = r.customsChance;
  if (r.via?.some((v) => v === startProvince(s).mods.priority)) customsChance *= 0.5;
  if (hasDept(s, 'lojistik')) customsChance *= 0.8;
  if (s.staff.morale < 40) customsChance += 0.1;
  if (offer.direction === 'ihracat' && !o.docs && offer.docs.length) customsChance = Math.min(0.9, customsChance * 2.5 + 0.1);
  freight = round100(freight);
  const total = offer.cost + freight + docCost + insurance + bankFee + hedgeFee;
  income = round100(income - commission);
  const profit = income + (offer.bonus ?? 0) - total - duty - emptyReturn;
  return { goods: offer.cost, freight, docs: docCost, insurance, bankFee, hedgeFee, emptyReturn, total, income, commission, duty, profit, days: Math.max(0.5, Math.round(days * 10) / 10), customsChance, notes };
}

export function buyOffer(state: GameState, offerId: string, options?: OrderOptions): ActionResult {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return fail(state, 'yok');
  const o = options ?? defaultOptions(offer);
  if (state.shipments.length >= slots(state)) return fail(state, 'yuva');
  const q = quote(state, offer, o);
  if (state.cash < q.total + q.emptyReturn) return fail(state, 'nakit');
  const r = ROUTE_BY_ID[offer.routeId];
  if (o.vehicleId) {
    const v = state.fleet.find((x) => x.id === o.vehicleId);
    if (!v || v.busyUntil > state.clock || VEHICLE_BY_ID[v.modelId].mode !== r.mode) return fail(state, 'mesgul');
  }
  if (o.ownContainer && state.containers.owned < 1) return fail(state, 'yok');
  const s = clone(state);
  s.cash -= q.total;
  s.offers = s.offers.filter((x) => x.id !== offerId);
  const sh: Shipment = {
    id: id(s, 's'),
    routeId: offer.routeId,
    productId: offer.productId,
    direction: offer.direction,
    volume: offer.volume,
    cost: q.total + q.duty + q.emptyReturn,
    duty: q.duty || undefined,
    value: q.income,
    valueFx: offer.valueFx ? Math.round((offer.valueFx * q.income) / offer.value) : undefined,
    currency: offer.currency,
    hedgeRate: o.hedge && offer.currency ? s.fx[offer.currency] : undefined,
    payment: o.payment,
    insured: o.insurance,
    docsOk: o.docs || offer.docs.length === 0,
    vehicleId: o.vehicleId,
    ownContainer: o.ownContainer,
    departAt: s.clock,
    arriveAt: s.clock + Math.round(q.days * DAY),
    deadline: offer.deadline,
    bonus: offer.bonus,
  };
  if (o.vehicleId) {
    const v = s.fleet.find((x) => x.id === o.vehicleId)!;
    v.busyUntil = sh.arriveAt;
    v.trips += 1;
    v.condition = Math.max(0, v.condition - (r.mode === 'tir' ? 6 : 4));
  }
  if (o.ownContainer) {
    s.containers.owned -= 1;
    s.containers.away.push({ n: 1, backAt: sh.arriveAt + r.days * DAY });
    if (q.emptyReturn) s.cash -= q.emptyReturn;
  }
  if (offer.direction === 'ithalat') s.stats.importTotal += offer.cost;
  if (chance(s, q.customsChance)) {
    sh.customs = {
      at: rand(s, 0.55, 0.9),
      place: r.customsPlace,
      fee: Math.max(px(s, 2500), round100(offer.cost * (sh.docsOk ? 0.03 : 0.06))),
      // Rengır Vog: patron limana bizzat gider, bekleme %30 kısalır.
      waitMs: Math.max(DAY, r.days * DAY * 0.25) * (s.life.includes('rengir') ? 0.7 : 1),
      status: 'beklemede',
    };
  }
  s.shipments.push(sh);
  if (offer.direction === 'ithalat' && chance(s, 0.08)) {
    s.decisions.push({ id: id(s, 'k'), kind: 'kalite', createdAt: s.clock, autoAt: s.clock + 2 * DAY, amount: round100(offer.cost * 0.015), shipmentId: sh.id });
  }
  log(s, `${PRODUCTS[offer.productId].name} siparişi verildi: ${CITIES[r.from].name} → ${CITIES[r.to].name}`);
  return { state: s };
}

