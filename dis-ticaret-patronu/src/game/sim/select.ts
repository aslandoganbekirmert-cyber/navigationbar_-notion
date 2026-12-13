import { CITIES } from '../data/cities';
import { BRANCHES, DECOR, DEPARTMENTS, LEVELS, OFFICE_TIERS, RANKS, UNION } from '../data/company';
import { COUNTRIES } from '../data/countries';
import { DEPOT_SIZES } from '../data/depots';
import { BILLING_SAVING, DEPOT_ROLES, ROLE_IDS, VENDOR_BY_ID } from '../data/depotOps';
import { VEHICLE_BY_ID } from '../data/fleet';
import { LIFE_BY_ID } from '../data/life';
import { BANK } from '../data/market';
import { VOLUMES } from '../data/modes';
import { PROVINCE_BY_ID, type Province } from '../data/provinces';
import { ROUTES, ROUTE_BY_ID } from '../data/routes';
import type { Depot, GameState, RouteDef } from '../types';
import { DAY, clamp, px, round100 } from './core';

export function level(s: GameState): number {
  let lv = 1;
  for (let i = 0; i < LEVELS.length; i++) if (s.xp >= LEVELS[i]) lv = i + 1;
  return lv;
}

export function levelProgress(s: GameState): { lv: number; from: number; to: number | null } {
  const lv = level(s);
  return { lv, from: LEVELS[lv - 1], to: LEVELS[lv] ?? null };
}

export const hasDept = (s: GameState, id: string) => s.departments.includes(id);

export function reputation(s: GameState): number {
  const decor = s.office.decor.reduce((a, d) => a + (DECOR.find((x) => x.id === d)?.rep ?? 0), 0);
  const life = s.life.reduce((a, l) => a + (LIFE_BY_ID[l]?.rep ?? 0), 0);
  return Math.round(clamp(s.rep + decor + life + (s.union ? 3 : 0), 0, 100));
}

export function slots(s: GameState): number {
  return OFFICE_TIERS[s.office.tier - 1].slots + (hasDept(s, 'lojistik') ? 2 : 0) + s.cityOffices.length + (s.extraSlots ?? 0);
}

export const startProvince = (s: GameState): Province => PROVINCE_BY_ID[s.profile.province] ?? PROVINCE_BY_ID.istanbul;

/** Merkez ofisin adı, ör. "Kayseri ticaret ofisi". */
export function officeName(s: GameState, tier = s.office.tier): string {
  return `${startProvince(s).name} ${OFFICE_TIERS[tier - 1].name}`;
}

/** Ofis olan iller: başlangıç ili + açılan şehir ofisleri. */
export const officeCities = (s: GameState) => [s.profile.province, ...s.cityOffices];
export const officeProvinces = (s: GameState) => officeCities(s).map((c) => PROVINCE_BY_ID[c]).filter(Boolean);

export function domesticEnd(r: RouteDef): string {
  return CITIES[r.from].domestic ? r.from : r.to;
}
export function foreignEnd(r: RouteDef): string {
  return CITIES[r.from].domestic ? r.to : r.from;
}
export const routeCountry = (r: RouteDef) => CITIES[foreignEnd(r)].country;

export function availableRoutes(s: GameState): RouteDef[] {
  const own = new Set(officeCities(s));
  return ROUTES.filter((r) => own.has(domesticEnd(r)));
}

export const hasBranchIn = (s: GameState, country: string) =>
  BRANCHES.some((b) => b.country === country && s.branches[b.id] && s.branches[b.id].readyAt <= s.clock);

export const freeVehicles = (s: GameState, mode: string) =>
  s.fleet.filter((v) => VEHICLE_BY_ID[v.modelId].mode === mode && v.busyUntil <= s.clock && v.condition > 15);

export function depotCapacity(s: GameState, city: string): number {
  const d = s.depots[city];
  if (!d || d.kind === 'ardiye' || !d.size) return 0;
  const base = DEPOT_SIZES[d.size].teu;
  return Math.round(base * (d.upgrades.includes('raf') ? 1.4 : 1) * opsCapacityMul(d, s.clock));
}

/** Depo işletmesi açık mı (kiralık ya da kendi depo). */
export const opsAllowed = (d?: Depot) => !!d && (d.kind === 'kira' || d.kind === 'mulk') && !!d.size;

/** Yazılım kurulu, kurulumu bitmiş ve çalışıyor mu. */
export function softwareWorking(d: Depot | undefined, clock: number): boolean {
  const sw = d?.software;
  if (!sw || !opsAllowed(d) || !VENDOR_BY_ID[sw.vendor]) return false;
  return sw.readyAt <= clock && !sw.crashed && (sw.downUntil ?? 0) <= clock;
}

/** Operatör ve yazılımdan gelen kapasite çarpanı. */
export function opsCapacityMul(d: Depot, clock: number): number {
  if (!opsAllowed(d)) return 1;
  const ops = Math.min(DEPOT_ROLES.operator.max, d.staff?.operator ?? 0);
  const sw = softwareWorking(d, clock) ? VENDOR_BY_ID[d.software!.vendor].capacity : 0;
  return 1 + 0.1 * ops + sw;
}

/** Depo personelinin aylık maaş toplamı (bugünün TL'si). */
export function depotStaffCost(s: GameState, d: Depot): number {
  if (!opsAllowed(d)) return 0;
  const base = ROLE_IDS.reduce((a, r) => a + (d.staff?.[r] ?? 0) * DEPOT_ROLES[r].salary, 0);
  return base ? px(s, base * salaryMul(s)) : 0;
}

/** Deponun kendi kira ya da bakım gideri. */
export function depotBaseCost(s: GameState, d: Depot): number {
  if (d.kind === 'kira') return d.rent ?? 0;
  if (d.kind === 'mulk' && d.size) return px(s, DEPOT_SIZES[d.size].upkeep * (d.upgrades.includes('gunes') ? 0.4 : 1));
  return 0;
}

export function depotUsed(s: GameState, city: string): number {
  return (s.depots[city]?.items ?? []).reduce((a, i) => a + (VOLUMES[i.volume]?.teu ?? 1), 0);
}

export const salaryMul = (s: GameState) => (startProvince(s).mods.salary ?? 1) * s.staff.raiseMul;
export const rentMul = (s: GameState) => startProvince(s).mods.rent ?? 1;

/** Aylık sabit giderlerin dökümü (TL, bugünün fiyatıyla; gelirler eksi). */
export function monthlyCosts(s: GameState): { label: string; amount: number }[] {
  const rows: { label: string; amount: number }[] = [];
  const central = 1 + 0.08 * s.cityOffices.length;
  const tier = OFFICE_TIERS[s.office.tier - 1];
  rows.push({ label: `Merkez ofis kirası · ${tier.name}`, amount: px(s, tier.rent * rentMul(s) * central) });
  for (const c of s.cityOffices) {
    const p = PROVINCE_BY_ID[c];
    const cls = { A: [420_000, 95_000], B: [180_000, 70_000], C: [70_000, 55_000], D: [30_000, 45_000] }[p.cls];
    rows.push({ label: `${p.name} ofisi · kira ve bölge müdürü`, amount: px(s, cls[0] * (p.mods.rent ?? 1) + cls[1] * salaryMul(s)) });
  }
  const dept = s.departments.reduce((a, d) => a + (DEPARTMENTS.find((x) => x.id === d)?.salary ?? 0), 0);
  if (dept) rows.push({ label: 'Departman maaşları', amount: px(s, dept * salaryMul(s) * central) });
  for (const b of BRANCHES) {
    const br = s.branches[b.id];
    if (!br || br.readyAt > s.clock) continue;
    const support = (s.yearExportByCountry[b.country] ?? 0) >= px(s, 20_000_000) ? 0.5 : 1;
    rows.push({ label: `${b.name} şubesi kirası${support < 1 ? ' (%50 devlet desteği)' : ''}`, amount: px(s, b.rent * support) });
    if (br.distributorUntil && br.distributorUntil > s.clock) rows.push({ label: `${b.name} distribütörlük geliri`, amount: -px(s, b.cost * 0.012) });
  }
  for (const [city, d] of Object.entries(s.depots)) {
    const name = CITIES[city]?.name ?? city;
    if (d.kind === 'kira' && d.rent) rows.push({ label: `${name} kiralık depo`, amount: d.rent });
    if (d.kind === 'mulk' && d.size) rows.push({ label: `${name} depo bakım ve vergi`, amount: px(s, DEPOT_SIZES[d.size].upkeep * (d.upgrades.includes('gunes') ? 0.4 : 1)) });
    if (d.kind === 'mulk' && d.upgrades.includes('kiraya')) {
      const free = Math.max(0, depotCapacity(s, city) - depotUsed(s, city));
      if (free > 0) rows.push({ label: `${name} boş alan kirası`, amount: -px(s, free * 2_500) });
    }
    if (opsAllowed(d)) {
      const staffCost = depotStaffCost(s, d);
      const n = ROLE_IDS.reduce((a, r) => a + (d.staff?.[r] ?? 0), 0);
      if (staffCost) rows.push({ label: `${name} depo personeli (${n} kişi)`, amount: staffCost });
      const v = d.software ? VENDOR_BY_ID[d.software.vendor] : undefined;
      if (v?.monthly) rows.push({ label: `${name} depo yazılımı · ${v.name}`, amount: px(s, v.monthly) });
      if ((d.staff?.muhasebe ?? 0) > 0) rows.push({ label: `${name} muhasebe: yakalanan fatura hataları`, amount: -round100(depotBaseCost(s, d) * BILLING_SAVING) });
    }
  }
  const fleet = s.fleet.reduce((a, v) => a + VEHICLE_BY_ID[v.modelId].upkeep, 0);
  if (fleet) rows.push({ label: 'Filo giderleri (şoför, mürettebat, sigorta)', amount: px(s, fleet * (s.fuel > 1.15 ? 1.1 : 1)) });
  for (const l of s.life) {
    const it = LIFE_BY_ID[l];
    if (it?.income) rows.push({ label: `${it.name} kira geliri`, amount: -px(s, it.income) });
  }
  for (const loan of s.bank.loans) rows.push({ label: `Kredi taksiti (${loan.kind === 'ihracat' ? 'ihracat kredisi' : 'ticari kredi'})`, amount: Math.round(loan.payment) });
  if (s.bank.deposit > 0) rows.push({ label: 'Mevduat faizi', amount: -Math.round(s.bank.deposit * BANK.deposit) });
  return rows;
}

export function assetsValue(s: GameState): number {
  let v = 0;
  for (const d of Object.values(s.depots)) if (d.kind === 'mulk' && d.size) v += px(s, DEPOT_SIZES[d.size].price);
  for (const veh of s.fleet) v += px(s, VEHICLE_BY_ID[veh.modelId].price * 0.6);
  for (const l of s.life) v += px(s, (LIFE_BY_ID[l]?.price ?? 0) * 0.8);
  return v;
}

/** Net varlık: nakit + mevduat + döviz + alacak + mülk/araç/yaşam + depodaki mal − borç. */
export function netWorth(s: GameState): number {
  const fx = s.fxHold.usd * s.fx.usd + s.fxHold.eur * s.fx.eur;
  const debt = s.bank.loans.reduce((a, l) => a + l.principal, 0);
  const recv = s.receivables.reduce((a, r) => a + r.amount, 0);
  let stock = 0;
  for (const d of Object.values(s.depots)) for (const it of d.items) stock += (it.value * s.priceIndex) / it.pi;
  return Math.round(s.cash + s.bank.deposit + fx + recv + assetsValue(s) + stock - debt);
}

/** Ulaşılan unvan basamağı (0 = Esnaf). Eşikler bugünün fiyatıyla. */
export function rankIndex(s: GameState): number {
  const w = netWorth(s);
  let r = 0;
  for (let i = 0; i < RANKS.length; i++) if (w >= px(s, RANKS[i].worth)) r = i;
  return r;
}

/** Vadeye göre aylık faiz farkı: 12 ay taban; kısa vade ucuz, uzun vade pahalı. */
export const termPremium = (months: number) => ((months - 12) / 12) * 0.003;

/** Aylık kredi faizi (oyuncunun durumuna göre). */

export function loanRate(s: GameState, kind: 'ticari' | 'ihracat', months = 12): number {
  let annualDelta = startProvince(s).mods.loanRate ?? 0;
  if (hasDept(s, 'finans')) annualDelta -= 1;
  if (s.life.includes('pasar')) annualDelta -= 1;
  const scoreAdj = (1100 - s.bank.score) / 1100 / 100;
  return Math.max(0.008, BANK[kind] + annualDelta / 1200 + scoreAdj + termPremium(months));
}

export function creditLimit(s: GameState, kind: 'ticari' | 'ihracat'): number {
  const used = s.bank.loans.filter((l) => l.kind === kind).reduce((a, l) => a + l.principal, 0);
  const base =
    kind === 'ihracat'
      ? s.stats.yearExport * 0.5
      : (px(s, 300_000) + reputation(s) * px(s, 60_000) + level(s) * px(s, 400_000) + assetsValue(s) * 0.5) * (s.bank.score / 1100);
  return Math.max(0, Math.round(base - used));
}

export const unionFee = (s: GameState) => px(s, UNION.fee);

export function countryOf(cityId: string) {
  return COUNTRIES[CITIES[cityId].country];
}

export const route = (id: string) => ROUTE_BY_ID[id];

/** Seferin 0–1 arası ilerlemesi. */
export function progress(sh: { departAt: number; arriveAt: number }, clock: number): number {
  const d = sh.arriveAt - sh.departAt;
  return d <= 0 ? 1 : clamp((clock - sh.departAt) / d, 0, 1);
}

/** Varışa kalan oyun saati (1 oyun günü = 24 oyun saati). */
export function remainingHours(sh: { arriveAt: number }, clock: number): number {
  return Math.max(0, ((sh.arriveAt - clock) / DAY) * 24);
}
