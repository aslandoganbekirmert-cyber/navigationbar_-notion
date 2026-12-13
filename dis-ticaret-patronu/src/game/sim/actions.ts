import { CITIES } from '../data/cities';
import { BRANCHES, DECOR, DEPARTMENTS, FAIRS, OFFICE_TIERS, UNION } from '../data/company';
import { COUNTRIES } from '../data/countries';
import { DEPOT_SIZES, DEPOT_UPGRADES } from '../data/depots';
import { CONTAINER, VEHICLE_BY_ID } from '../data/fleet';
import { LIFE_BY_ID } from '../data/life';
import { BANK, COMMODITIES } from '../data/market';
import { PRODUCTS } from '../data/products';
import { CITY_CLASS, PROVINCES, PROVINCE_BY_ID } from '../data/provinces';
import { tl } from '../format';
import type { DepotSize, DepotUpgrade, GameState, Rival } from '../types';
import { DAY, MONTH_DAYS, clone, fail, id, log, news, px, rand, round100, yearDay, type ActionResult } from './core';
import { fairOffers, refreshOffers } from './offers';
import { creditLimit, depotCapacity, depotUsed, hasDept, level, loanRate, reputation } from './select';
import { applyDecision } from './time';

const ok = (state: GameState): ActionResult => ({ state });

// ---------- başlangıç ----------

const RIVAL_NAMES = ['Boğaziçi Lojistik', 'Ege Ticaret', 'Anadolu Export', 'Kervan Dış Tic.', 'Marmara Global', 'Toros Ticaret', 'Karadeniz Exim', 'Mezopotamya Ticaret', 'Kapıkule Transit', 'Hazar Tic.', 'Akdeniz Holding', 'İpekyolu A.Ş.'];

export function createInitialState(seed: number): GameState {
  const s: GameState = {
    version: 3,
    muhur: 15,
    rewardedLevel: 1,
    rank: 0,
    extraSlots: 0,
    daily: { key: '', streak: 0 },
    clock: 0,
    profile: { firm: '', color: '#E2B65C', province: 'istanbul', started: false },
    cash: 0,
    xp: 0,
    rep: 5,
    shipments: [],
    depots: {},
    offers: [],
    nextOffersAt: 0,
    office: { tier: 1, decor: [] },
    cityOffices: [],
    branches: {},
    departments: [],
    staff: { morale: 70, raiseMul: 1, trainedUntil: 0 },
    union: false,
    fairs: {},
    tradeCount: {},
    yearExportByCountry: {},
    fleet: [],
    containers: { owned: 0, away: [] },
    life: [],
    fx: { usd: 42.18, eur: 49.06, usdHist: [42.18] },
    fxHold: { usd: 0, eur: 0 },
    keepFx: false,
    priceIndex: 1,
    fuel: 1,
    bank: { loans: [], deposit: 0, score: 1100, missed: 0 },
    receivables: [],
    commodities: Object.fromEntries(COMMODITIES.map((c) => [c.id, { price: c.start, hist: [c.start] }])),
    holdings: {},
    forwards: [],
    events: [],
    news: [],
    decisions: [],
    licenseUntil: 0,
    quests: [],
    awards: [],
    rivals: [],
    stats: { delivered: 0, profit: 0, onTime: 0, late: 0, yearExport: 0, monthExport: 0, exportTotal: 0, importTotal: 0, negotiations: 0 },
    nextDayAt: DAY,
    day: 0,
    log: [],
    seq: 0,
    rng: seed | 0,
  };
  return s;
}

/** Firma adı, renk ve başlangıç ili seçilince oyun başlar. */
export function startGame(state: GameState, firm: string, color: string, province: string): ActionResult {
  const p = PROVINCE_BY_ID[province];
  if (!p || !firm.trim()) return fail(state, 'yok');
  const s = clone(state);
  s.profile = { firm: firm.trim().slice(0, 28), color, province, started: true };
  s.cash = round100(600_000 * (1 + p.support));
  s.depots[province] = { kind: 'ardiye', upgrades: [], items: [] };
  s.rivals = RIVAL_NAMES.map(
    (name, i): Rival => ({ name, province: i < 4 ? province : PROVINCES[(i * 5) % PROVINCES.length].id, month: 0, year: 0, power: round100(rand(s, 15_000, 140_000)) }),
  );
  refreshOffers(s, true);
  log(s, `${s.profile.firm} ${p.name}’da kuruldu. Piyasadan ilk siparişini ver.`);
  news(s, `${p.name} merkezli yeni bir dış ticaret firması kuruldu: ${s.profile.firm}.`, 'iyi');
  if (p.support) log(s, `Küçük il desteği: başlangıç sermayene %${Math.round(p.support * 100)} eklendi.`);
  return ok(s);
}

export function renameFirm(state: GameState, firm: string): ActionResult {
  if (!firm.trim()) return fail(state, 'yok');
  const s = clone(state);
  s.profile.firm = firm.trim().slice(0, 28);
  return ok(s);
}

// ---------- satış ----------

export function stockValue(s: GameState, city: string, itemId: string): number {
  const it = s.depots[city]?.items.find((i) => i.id === itemId);
  return it ? round100((it.value * s.priceIndex) / it.pi) : 0;
}

/** Toptancıya hemen satış: değerin %92'si. */
export function sellStock(state: GameState, city: string, itemId: string, price?: number): ActionResult {
  const d = state.depots[city];
  const it = d?.items.find((i) => i.id === itemId);
  if (!it) return fail(state, 'yok');
  const s = clone(state);
  const got = round100((price ?? stockValue(s, city, itemId) * 0.92) - (it.dutyDue ?? 0));
  s.depots[city].items = s.depots[city].items.filter((i) => i.id !== itemId);
  s.cash += got;
  s.stats.profit += got - it.cost;
  if (price !== undefined) s.stats.negotiations += 1;
  s.xp += 3;
  log(s, `${PRODUCTS[it.productId].name} satıldı: ${tl(got)}${it.dutyDue ? ' (antrepo vergisi düşüldü)' : ''}`);
  return ok(s);
}

/** Antrepodaki malı Türkiye’ye sokmadan yurt dışına sat: vergi yok, +%5. */
export function transitSell(state: GameState, city: string, itemId: string): ActionResult {
  const d = state.depots[city];
  const it = d?.items.find((i) => i.id === itemId);
  if (!it || !d.upgrades.includes('antrepo')) return fail(state, 'yok');
  const s = clone(state);
  const got = round100(stockValue(s, city, itemId) * 1.05);
  s.depots[city].items = s.depots[city].items.filter((i) => i.id !== itemId);
  s.cash += got;
  s.stats.profit += got - it.cost + (it.dutyDue ?? 0);
  s.stats.exportTotal += got;
  s.stats.yearExport += got;
  s.stats.monthExport += got;
  log(s, `Transit satış: ${PRODUCTS[it.productId].name} ${tl(got)}, gümrük vergisi ödenmedi`);
  return ok(s);
}

export function resolveCustoms(state: GameState, shipmentId: string, choice: 'ode' | 'bekle'): ActionResult {
  const sh = state.shipments.find((x) => x.id === shipmentId);
  if (!sh?.customs || sh.customs.status !== 'aktif') return fail(state, 'yok');
  if (choice === 'ode' && state.cash < sh.customs.fee) return fail(state, 'nakit');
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
  return ok(s);
}

export function decide(state: GameState, decisionId: string, choice: string): ActionResult {
  const d = state.decisions.find((x) => x.id === decisionId);
  if (!d) return fail(state, 'yok');
  if (['musavir', 'tamir', 'denetim'].includes(choice) && state.cash < (d.amount ?? 0)) return fail(state, 'nakit');
  const s = clone(state);
  applyDecision(s, decisionId, choice);
  return ok(s);
}

// ---------- şirket ----------

function pay(s: GameState, amount: number): boolean {
  if (s.cash < amount) return false;
  s.cash -= amount;
  return true;
}

export function upgradeOffice(state: GameState): ActionResult {
  const next = OFFICE_TIERS[state.office.tier];
  if (!next) return fail(state, 'yok');
  if (level(state) < next.level) return fail(state, 'seviye');
  if (reputation(state) < next.rep) return fail(state, 'itibar');
  const s = clone(state);
  if (!pay(s, px(s, next.cost))) return fail(state, 'nakit');
  s.office.tier = next.tier;
  log(s, `Merkez ofis taşındı: ${next.name}`);
  news(s, `${s.profile.firm} yeni ofisine taşındı: ${next.name}.`, 'iyi');
  return ok(s);
}

export function buyDecor(state: GameState, decorId: string): ActionResult {
  const d = DECOR.find((x) => x.id === decorId);
  if (!d || state.office.decor.includes(decorId)) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, px(s, d.cost))) return fail(state, 'nakit');
  s.office.decor.push(decorId);
  if (decorId === 'kitap') s.staff.morale = Math.min(100, s.staff.morale + 5);
  if (decorId === 'bitki') s.staff.morale = Math.min(100, s.staff.morale + 3);
  log(s, `Ofise alındı: ${d.name}`);
  return ok(s);
}

export function openCityOffice(state: GameState, provinceId: string): ActionResult {
  const p = PROVINCE_BY_ID[provinceId];
  if (!p || provinceId === state.profile.province || state.cityOffices.includes(provinceId)) return fail(state, 'var');
  const cls = CITY_CLASS[p.cls];
  if (level(state) < cls.level) return fail(state, 'seviye');
  if (reputation(state) < cls.rep) return fail(state, 'itibar');
  const s = clone(state);
  if (!pay(s, px(s, cls.open))) return fail(state, 'nakit');
  s.cityOffices.push(provinceId);
  s.depots[provinceId] ??= { kind: 'ardiye', upgrades: [], items: [] };
  refreshOffers(s, true);
  log(s, `${p.name} ofisi açıldı: yeni rotalar ve yerel kontratlar geldi`);
  return ok(s);
}

/** Yurt dışı şube: fuar indirimi, yerel ortak ve ticaret geçmişi açılışı kolaylaştırır. */
export function branchPrice(s: GameState, branchId: string, partner: boolean): { price: number; days: number; notes: string[] } {
  const b = BRANCHES.find((x) => x.id === branchId)!;
  let price = px(s, b.cost);
  const notes: string[] = [];
  if ((s.fairs[b.country] ?? -1) > s.clock - 360 * DAY) {
    price *= 0.7;
    notes.push('Fuar katılımı: −%30');
  }
  if (partner) {
    price *= 0.5;
    notes.push('Yerel ortak: yarı fiyat, kârın %30’u ortağın');
  }
  const history = (s.tradeCount[b.country] ?? 0) >= 10;
  if (history) notes.push('Ticaret geçmişi: kuruluş 15 gün');
  return { price: round100(price), days: history ? 15 : 60, notes };
}

export function openBranch(state: GameState, branchId: string, partner: boolean): ActionResult {
  const b = BRANCHES.find((x) => x.id === branchId);
  if (!b || state.branches[branchId]) return fail(state, 'var');
  if (level(state) < b.level) return fail(state, 'seviye');
  const s = clone(state);
  const { price, days } = branchPrice(s, branchId, partner);
  if (!pay(s, price)) return fail(state, 'nakit');
  s.branches[branchId] = { partner, readyAt: s.clock + days * DAY };
  s.decisions.push({ id: id(s, 'k'), kind: 'distributor', createdAt: s.clock, autoAt: s.clock + (days + 3) * DAY, country: b.country });
  log(s, `${b.name} şubesi kuruluyor: ${days} gün sonra açılacak`);
  news(s, `${s.profile.firm} ${COUNTRIES[b.country].name}’da şube açıyor.`, 'iyi');
  return ok(s);
}

export function hireDepartment(state: GameState, deptId: string): ActionResult {
  const d = DEPARTMENTS.find((x) => x.id === deptId);
  if (!d || state.departments.includes(deptId)) return fail(state, 'var');
  if (level(state) < d.level) return fail(state, 'seviye');
  const s = clone(state);
  if (!pay(s, px(s, d.cost))) return fail(state, 'nakit');
  s.departments.push(deptId);
  log(s, `${d.name} kuruldu`);
  return ok(s);
}

export function closeDepartment(state: GameState, deptId: string): ActionResult {
  if (!state.departments.includes(deptId)) return fail(state, 'yok');
  const s = clone(state);
  s.departments = s.departments.filter((x) => x !== deptId);
  s.staff.morale = Math.max(0, s.staff.morale - 10);
  log(s, `${DEPARTMENTS.find((x) => x.id === deptId)?.name} kapatıldı; personel tedirgin`);
  return ok(s);
}

export const trainingCost = (s: GameState) => px(s, hasDept(s, 'ik') ? 100_000 : 200_000);

export function trainStaff(state: GameState): ActionResult {
  const s = clone(state);
  if (!pay(s, trainingCost(s))) return fail(state, 'nakit');
  s.staff.morale = Math.min(100, s.staff.morale + 25);
  s.staff.trainedUntil = s.clock + MONTH_DAYS * DAY;
  log(s, 'Personele eğitim verildi: memnuniyet ve verim arttı');
  return ok(s);
}

export function joinUnion(state: GameState): ActionResult {
  if (state.union) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, px(s, UNION.fee))) return fail(state, 'nakit');
  s.union = true;
  log(s, `${UNION.name} üyesi oldun`);
  return ok(s);
}

export function activeFair(s: GameState) {
  const yd = yearDay(s.clock);
  return FAIRS.find((f) => yd >= f.day && yd < f.day + f.length);
}

export const fairFee = (s: GameState, fairId: string) => px(s, (FAIRS.find((f) => f.id === fairId)?.fee ?? 0) * (s.union ? 0.7 : 1));

export function attendFair(state: GameState): ActionResult {
  const f = activeFair(state);
  if (!f) return fail(state, 'yok');
  if ((state.fairs[f.country] ?? -1) > state.clock - 30 * DAY) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, fairFee(s, f.id))) return fail(state, 'nakit');
  s.fairs[f.country] = s.clock;
  fairOffers(s, f.country, 3 + (s.life.includes('bavyera') ? 1 : 0));
  s.rep = Math.min(100, s.rep + 1);
  log(s, `${f.name}’na katıldın: özel teklifler piyasada, bu ülkede şube açılışı bir yıl %30 indirimli`);
  return ok(s);
}

// ---------- depo ----------

export function rentDepot(state: GameState, city: string, size: DepotSize, months: number): ActionResult {
  const d = state.depots[city];
  if (!d) return fail(state, 'yok');
  if (d.kind !== 'ardiye') return fail(state, 'var');
  const s = clone(state);
  const disc = months >= 12 ? 0.85 : months >= 6 ? 0.92 : 1;
  const rent = round100(px(s, DEPOT_SIZES[size].rent) * disc * ((PROVINCE_BY_ID[city]?.mods.rent ?? 1) > 1 ? 1.3 : 1));
  if (!pay(s, rent)) return fail(state, 'nakit');
  Object.assign(s.depots[city], { kind: 'kira', size, rent, leaseUntil: s.clock + months * MONTH_DAYS * DAY, upgrades: [] });
  log(s, `${CITIES[city].name}: ${DEPOT_SIZES[size].name} ${months} aylığına kiralandı (ilk ay peşin)`);
  return ok(s);
}

export function endLease(state: GameState, city: string): ActionResult {
  const d = state.depots[city];
  if (d?.kind !== 'kira') return fail(state, 'yok');
  const s = clone(state);
  const early = (d.leaseUntil ?? 0) > s.clock + MONTH_DAYS * DAY;
  if (early) s.cash -= (d.rent ?? 0) * 2;
  Object.assign(s.depots[city], { kind: 'ardiye', size: undefined, rent: undefined, leaseUntil: undefined, upgrades: [] });
  log(s, `${CITIES[city].name} depo sözleşmesi bitti${early ? ' (erken çıkış: 2 aylık ceza)' : ''}; mallar liman ardiyesinde`);
  return ok(s);
}

export function buyDepot(state: GameState, city: string, size: DepotSize): ActionResult {
  const d = state.depots[city];
  if (!d) return fail(state, 'yok');
  if (d.kind === 'mulk' && d.size && DEPOT_SIZES[d.size].teu >= DEPOT_SIZES[size].teu) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, px(s, DEPOT_SIZES[size].price))) return fail(state, 'nakit');
  const keep = d.kind === 'mulk' ? d.upgrades : [];
  Object.assign(s.depots[city], { kind: 'mulk', size, rent: undefined, leaseUntil: undefined, upgrades: keep });
  log(s, `${CITIES[city].name}: ${DEPOT_SIZES[size].name} satın alındı`);
  return ok(s);
}

export function addDepotUpgrade(state: GameState, city: string, up: DepotUpgrade): ActionResult {
  const d = state.depots[city];
  if (d?.kind !== 'mulk') return fail(state, 'seviye');
  if (d.upgrades.includes(up)) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, px(s, DEPOT_UPGRADES[up].cost))) return fail(state, 'nakit');
  s.depots[city].upgrades.push(up);
  log(s, `${CITIES[city].name} deposu: ${DEPOT_UPGRADES[up].name}`);
  return ok(s);
}

export function depotFree(s: GameState, city: string) {
  return depotCapacity(s, city) - depotUsed(s, city);
}

// ---------- filo ----------

export function buyVehicle(state: GameState, modelId: string): ActionResult {
  const m = VEHICLE_BY_ID[modelId];
  if (!m || m.reward) return fail(state, 'yok');
  if (level(state) < m.level) return fail(state, 'seviye');
  const s = clone(state);
  if (!pay(s, px(s, m.price))) return fail(state, 'nakit');
  s.fleet.push({ id: id(s, 'v'), modelId, condition: 100, busyUntil: 0, trips: 0 });
  log(s, `Filoya katıldı: ${m.name}`);
  return ok(s);
}

export function sellVehicle(state: GameState, vehicleId: string): ActionResult {
  const v = state.fleet.find((x) => x.id === vehicleId);
  if (!v || v.busyUntil > state.clock) return fail(state, 'mesgul');
  const m = VEHICLE_BY_ID[v.modelId];
  if (m.reward) return fail(state, 'yok');
  const s = clone(state);
  const got = round100(px(s, m.price) * 0.6 * (0.5 + v.condition / 200));
  s.fleet = s.fleet.filter((x) => x.id !== vehicleId);
  s.cash += got;
  log(s, `${m.name} satıldı: ${tl(got)}`);
  return ok(s);
}

export const maintenanceCost = (s: GameState, vehicleId: string) => {
  const v = s.fleet.find((x) => x.id === vehicleId);
  if (!v) return 0;
  const m = VEHICLE_BY_ID[v.modelId];
  return round100(Math.max(px(s, 20_000), (px(s, m.price || 6_000_000) * (100 - v.condition)) / 100 * 0.04));
};

export function maintainVehicle(state: GameState, vehicleId: string): ActionResult {
  const v = state.fleet.find((x) => x.id === vehicleId);
  if (!v || v.busyUntil > state.clock) return fail(state, 'mesgul');
  const s = clone(state);
  if (!pay(s, maintenanceCost(s, vehicleId))) return fail(state, 'nakit');
  s.fleet.find((x) => x.id === vehicleId)!.condition = 100;
  log(s, `${VEHICLE_BY_ID[v.modelId].name} bakımdan çıktı`);
  return ok(s);
}

export function buyContainers(state: GameState, n: number): ActionResult {
  const s = clone(state);
  if (!pay(s, px(s, CONTAINER.price) * n)) return fail(state, 'nakit');
  s.containers.owned += n;
  log(s, `${n} konteyner satın alındı`);
  return ok(s);
}

// ---------- yaşam ----------

export function buyLife(state: GameState, itemId: string): ActionResult {
  const it = LIFE_BY_ID[itemId];
  if (!it || it.reward || state.life.includes(itemId)) return fail(state, 'var');
  const s = clone(state);
  if (!pay(s, px(s, it.price))) return fail(state, 'nakit');
  s.life.push(itemId);
  log(s, `Patron aldı: ${it.name}`);
  return ok(s);
}

export function sellLife(state: GameState, itemId: string): ActionResult {
  const it = LIFE_BY_ID[itemId];
  if (!it || it.reward || !state.life.includes(itemId)) return fail(state, 'yok');
  const s = clone(state);
  const got = round100(px(s, it.price) * (it.kind === 'konut' ? 1.05 : 0.8));
  s.life = s.life.filter((x) => x !== itemId);
  s.cash += got;
  log(s, `${it.name} satıldı: ${tl(got)}`);
  return ok(s);
}

// ---------- banka ----------

export function takeLoan(state: GameState, kind: 'ticari' | 'ihracat', amount: number, months: number): ActionResult {
  if (amount <= 0 || amount > creditLimit(state, kind)) return fail(state, 'limit');
  const s = clone(state);
  if (months < 3 || months > 48) return fail(state, 'yok');
  const rate = loanRate(s, kind, months);
  const payment = (amount * rate) / (1 - Math.pow(1 + rate, -months));
  s.bank.loans.push({ id: id(s, 'b'), kind, principal: amount, rate, monthsLeft: months, payment: Math.round(payment) });
  s.cash += amount;
  log(s, `${kind === 'ihracat' ? 'İhracat kredisi' : 'Ticari kredi'} çekildi: ${tl(amount)}, ${months} ay, aylık ${tl(payment)}`);
  return ok(s);
}

export function repayLoan(state: GameState, loanId: string): ActionResult {
  const l = state.bank.loans.find((x) => x.id === loanId);
  if (!l) return fail(state, 'yok');
  const s = clone(state);
  const due = Math.round(l.principal * 1.01);
  if (!pay(s, due)) return fail(state, 'nakit');
  s.bank.loans = s.bank.loans.filter((x) => x.id !== loanId);
  s.bank.score = Math.min(1900, s.bank.score + 30);
  log(s, `Kredi erken kapatıldı: ${tl(due)}`);
  return ok(s);
}

export function moveDeposit(state: GameState, amount: number): ActionResult {
  const s = clone(state);
  if (amount > 0 && s.cash < amount) return fail(state, 'nakit');
  if (amount < 0 && s.bank.deposit < -amount) return fail(state, 'nakit');
  s.cash -= amount;
  s.bank.deposit += amount;
  return ok(s);
}

/** Döviz al (amount > 0, TL harcar) ya da sat (amount < 0, döviz miktarı). */
export function tradeFx(state: GameState, cur: 'usd' | 'eur', fxAmount: number): ActionResult {
  const s = clone(state);
  const rate = s.fx[cur];
  if (fxAmount > 0) {
    const cost = Math.round(fxAmount * rate * (1 + BANK.fxSpread));
    if (!pay(s, cost)) return fail(state, 'nakit');
    s.fxHold[cur] += fxAmount;
  } else {
    if (s.fxHold[cur] < -fxAmount) return fail(state, 'nakit');
    s.fxHold[cur] += fxAmount;
    s.cash += Math.round(-fxAmount * rate * (1 - BANK.fxSpread));
  }
  return ok(s);
}

export function setKeepFx(state: GameState, on: boolean): ActionResult {
  const s = clone(state);
  s.keepFx = on;
  return ok(s);
}

export function factorReceivable(state: GameState, recId: string): ActionResult {
  const r = state.receivables.find((x) => x.id === recId);
  if (!r) return fail(state, 'yok');
  const s = clone(state);
  const got = round100(r.amount * (1 - BANK.factoring));
  s.receivables = s.receivables.filter((x) => x.id !== recId);
  s.cash += got;
  log(s, `Faktoring: ${r.text} alacağı bankaya satıldı, ${tl(got)} hesapta`);
  return ok(s);
}

// ---------- emtia borsası ----------

export function tradeCommodity(state: GameState, cid: string, qty: number): ActionResult {
  const m = state.commodities[cid];
  if (!m || qty === 0) return fail(state, 'yok');
  const s = clone(state);
  const h = (s.holdings[cid] ??= { qty: 0, avg: 0 });
  if (qty > 0) {
    const cost = Math.round(m.price * qty * 1.005);
    if (!pay(s, cost)) return fail(state, 'nakit');
    h.avg = (h.avg * h.qty + cost) / (h.qty + qty);
    h.qty += qty;
  } else {
    if (h.qty < -qty) return fail(state, 'yok');
    s.cash += Math.round(m.price * -qty * 0.995);
    h.qty += qty;
    if (h.qty === 0) delete s.holdings[cid];
  }
  return ok(s);
}

export function openForward(state: GameState, cid: string, qty: number, months: number): ActionResult {
  const m = state.commodities[cid];
  if (!m || qty <= 0) return fail(state, 'yok');
  const s = clone(state);
  const fee = Math.round(m.price * qty * 0.01);
  if (!pay(s, fee)) return fail(state, 'nakit');
  const price = Math.round(m.price * (1 + 0.012 * months));
  s.forwards.push({ id: id(s, 'f'), commodity: cid, qty, price, settleAt: s.clock + months * MONTH_DAYS * DAY });
  log(s, `Vadeli alım: ${qty} ${COMMODITIES.find((c) => c.id === cid)?.unit} ${COMMODITIES.find((c) => c.id === cid)?.name}, ${months} ay sonra ${tl(price)} fiyattan`);
  return ok(s);
}
