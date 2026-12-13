import { CITIES } from '../data/cities';
import { ARDIYE } from '../data/depots';
import {
  BILLING_SAVING,
  CAMPAIGN_DISCOUNT,
  COUNT_LOSS,
  DEPOT_ROLES,
  FIX_MUHUR,
  MIGRATION,
  ROLE_IDS,
  VENDORS,
  VENDOR_BY_ID,
  type DepotRole,
  type VendorDef,
} from '../data/depotOps';
import { PRODUCTS } from '../data/products';
import { tl } from '../format';
import type { Decision, Depot, GameState, LogEntry } from '../types';
import { DAY, MONTH_DAYS, chance, clone, dayOf, fail, id, log, news, pick, px, rand, round100, type ActionResult } from './core';
import { depotBaseCost, depotCapacity, depotStaffCost, depotUsed, opsAllowed, salaryMul, softwareWorking } from './select';

/**
 * Depo işletmesi: personel, depo yönetim yazılımı, çökme ve sayım farkı.
 * Saf kurallar; günlük adım time.ts'ten çağrılır (büyük dt gün gün işlenir).
 */

const cityName = (city: string) => CITIES[city]?.name ?? city;
const staffOf = (d: Depot, r: DepotRole) => d.staff?.[r] ?? 0;

// ---------- seçiciler ----------

/** Bir rolün aylık maaşı (bugünün TL'si). */
export const roleSalary = (s: GameState, r: DepotRole) => px(s, DEPOT_ROLES[r].salary * salaryMul(s));

/** Bu ay kampanyası olan firma mı? Ay ve firma sırasından türetilir (durum tutmaz). */
export function vendorCampaign(clock: number, vendorId: string): boolean {
  const i = VENDORS.findIndex((v) => v.id === vendorId);
  if (i < 0) return false;
  const m = Math.floor(dayOf(clock) / MONTH_DAYS);
  return (m * 7 + i * 5 + 3) % 6 === 0;
}

/** Yazılıma geçiş fiyatı ve kurulum süresi (değiştirme ise veri taşıma dahil). */
export function softwareQuote(s: GameState, city: string, vendorId: string): { price: number; days: number; campaign: boolean; switching: boolean } | null {
  const d = s.depots[city];
  const v = VENDOR_BY_ID[vendorId];
  if (!v || !opsAllowed(d)) return null;
  const campaign = vendorCampaign(s.clock, vendorId);
  const switching = !!d.software && d.software.vendor !== vendorId;
  const price = round100(px(s, v.upfront) * (campaign ? 1 - CAMPAIGN_DISCOUNT : 1) + (switching ? px(s, MIGRATION.fee) : 0));
  return { price, days: v.setupDays + (switching ? MIGRATION.days : 0), campaign, switching };
}

/** Günlük hırsızlık olasılığı (eklenti, personel ve yazılım birlikte). */
export function theftRisk(d: Depot, clock: number): number {
  let p = d.upgrades.includes('guvenlik') ? 0.0008 : 0.004;
  if (d.upgrades.includes('forklift')) p *= 0.5;
  if (!opsAllowed(d)) return p;
  if (staffOf(d, 'sef')) p *= 0.7;
  p *= Math.pow(0.6, Math.min(DEPOT_ROLES.guvenlik.max, staffOf(d, 'guvenlik')));
  if (softwareWorking(d, clock)) p *= 1 - VENDOR_BY_ID[d.software!.vendor].loss;
  return p;
}

/** Aylık sayım farkı olasılığı. Muhasebeci varsa sıfır. */
export function countLossRisk(d: Depot, clock: number): number {
  if (!opsAllowed(d) || staffOf(d, 'muhasebe') > 0) return 0;
  let p = COUNT_LOSS.monthly;
  if (d.upgrades.includes('forklift')) p *= 0.5;
  const v = d.software ? VENDOR_BY_ID[d.software.vendor] : undefined;
  if (v && softwareWorking(d, clock)) p *= (1 - v.loss) * (v.ledger ? 0.5 : 1);
  return p;
}

/** Depoya inen malın değer artışı (şef + yazılım). */
export function intakeBonus(d: Depot, clock: number): number {
  if (!opsAllowed(d)) return 0;
  return (staffOf(d, 'sef') ? 0.02 : 0) + (softwareWorking(d, clock) ? VENDOR_BY_ID[d.software!.vendor].value : 0);
}

export type SoftwareStatus = 'yok' | 'kurulum' | 'calisiyor' | 'coktu' | 'onarimda';

export function softwareStatus(d: Depot | undefined, clock: number): SoftwareStatus {
  const sw = d?.software;
  if (!sw) return 'yok';
  if (sw.crashed) return 'coktu';
  if ((sw.downUntil ?? 0) > clock) return 'onarimda';
  if (sw.readyAt > clock) return 'kurulum';
  return 'calisiyor';
}

/** Çöken yazılım pazarlığı engeller (sistem fiyat çıkaramıyor). */
export const negoBlocked = (d: Depot | undefined, clock: number) => {
  const st = softwareStatus(d, clock);
  return st === 'coktu' || st === 'onarimda';
};

/** Acil düzeltme fiyatları: Mühür her zaman, nakit yalnız firma acil destek veriyorsa. */
export function fixPrice(s: GameState, city: string): { muhur: number; cash: number | null } | null {
  const sw = s.depots[city]?.software;
  const v = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
  if (!sw || !v || !(sw.crashed || (sw.downUntil ?? 0) > s.clock)) return null;
  return { muhur: FIX_MUHUR, cash: v.urgentFix === null ? null : px(s, v.urgentFix) };
}

/** Deponun aylık dökümü: masraf ve sağladığı kazanç (tahmini). */
export function depotEconomy(s: GameState, city: string): { cost: number; gain: number; costRows: { label: string; amount: number }[]; gainRows: { label: string; amount: number }[] } {
  const d = s.depots[city];
  const costRows: { label: string; amount: number }[] = [];
  const gainRows: { label: string; amount: number }[] = [];
  if (!d || !opsAllowed(d)) return { cost: 0, gain: 0, costRows, gainRows };
  const base = depotBaseCost(s, d);
  costRows.push({ label: d.kind === 'kira' ? 'Kira' : 'Bakım ve vergi', amount: base });
  const staff = depotStaffCost(s, d);
  if (staff) costRows.push({ label: 'Personel maaşları', amount: staff });
  const v = d.software ? VENDOR_BY_ID[d.software.vendor] : undefined;
  if (v?.monthly) costRows.push({ label: `${v.name} aboneliği`, amount: px(s, v.monthly) });
  const stored = Math.min(depotUsed(s, city), depotCapacity(s, city));
  if (stored > 0) gainRows.push({ label: `Limana ödemediğin ardiye (${Math.round(stored)} TEU)`, amount: round100(stored * px(s, ARDIYE.perTeuDay) * MONTH_DAYS) });
  if (d.kind === 'mulk' && d.upgrades.includes('kiraya')) {
    const free = Math.max(0, depotCapacity(s, city) - depotUsed(s, city));
    if (free > 0) gainRows.push({ label: 'Boş alan kirası', amount: px(s, free * 2_500) });
  }
  if (staffOf(d, 'muhasebe')) gainRows.push({ label: 'Yakalanan fatura hataları', amount: round100(base * BILLING_SAVING) });
  const sum = (rows: { amount: number }[]) => rows.reduce((a, r) => a + r.amount, 0);
  return { cost: sum(costRows), gain: sum(gainRows), costRows, gainRows };
}

// ---------- eylemler ----------

export function hireDepotStaff(state: GameState, city: string, role: DepotRole): ActionResult {
  const d = state.depots[city];
  const def = DEPOT_ROLES[role];
  if (!def || !opsAllowed(d)) return fail(state, 'yok');
  if (staffOf(d, role) >= def.max) return fail(state, 'var');
  const s = clone(state);
  const dep = s.depots[city];
  dep.staff = { ...dep.staff, [role]: staffOf(dep, role) + 1 };
  log(s, `${cityName(city)} deposuna ${def.name.toLocaleLowerCase('tr')} alındı (${tl(roleSalary(s, role))}/ay)`);
  return { state: s };
}

/** İşten çıkarma: bir aylık maaş tazminat. */
export function fireDepotStaff(state: GameState, city: string, role: DepotRole): ActionResult {
  const d = state.depots[city];
  if (!d || staffOf(d, role) <= 0) return fail(state, 'yok');
  const s = clone(state);
  const pay = roleSalary(s, role);
  if (s.cash < pay) return fail(state, 'nakit');
  s.cash -= pay;
  const dep = s.depots[city];
  dep.staff = { ...dep.staff, [role]: staffOf(dep, role) - 1 };
  log(s, `${cityName(city)} deposunda ${DEPOT_ROLES[role].name.toLocaleLowerCase('tr')} işten çıkarıldı · tazminat ${tl(pay)}`);
  return { state: s };
}

/** Yazılım al ya da firmayı değiştir (veri taşıma ücreti ve ek kurulum günü). */
export function buySoftware(state: GameState, city: string, vendorId: string): ActionResult {
  const d = state.depots[city];
  if (!opsAllowed(d)) return fail(state, 'yok');
  if (d.software?.vendor === vendorId) return fail(state, 'var');
  const q = softwareQuote(state, city, vendorId);
  if (!q) return fail(state, 'yok');
  if (state.cash < q.price) return fail(state, 'nakit');
  const s = clone(state);
  s.cash -= q.price;
  s.depots[city].software = { vendor: vendorId, readyAt: s.clock + q.days * DAY };
  s.decisions = s.decisions.filter((x) => !(x.kind === 'yazilim' && x.city === city));
  const v = VENDOR_BY_ID[vendorId];
  log(s, `${cityName(city)} deposu: ${v.name} ${q.switching ? 'yazılımına geçiliyor' : 'kuruluyor'}, ${q.days} gün sürecek (${tl(q.price)})`);
  return { state: s };
}

/** Yazılımı bırak: aylık ödeme biter, etkiler kalkar; lisans iade edilmez. */
export function cancelSoftware(state: GameState, city: string): ActionResult {
  if (!state.depots[city]?.software) return fail(state, 'yok');
  const s = clone(state);
  const v = VENDOR_BY_ID[s.depots[city].software!.vendor];
  delete s.depots[city].software;
  s.decisions = s.decisions.filter((x) => !(x.kind === 'yazilim' && x.city === city));
  log(s, `${cityName(city)} deposu: ${v?.name ?? 'yazılım'} bırakıldı`);
  return { state: s };
}

/**
 * Çöken yazılım kararı: 'bekle' (destek ücretsiz düzeltir), 'acil' (nakit), 'muhur' (hemen).
 * Karar kartı ve Yazılım sekmesi bunu çağırır; ödeme kontrolü burada.
 */
export function fixSoftware(state: GameState, city: string, choice: 'bekle' | 'acil' | 'muhur'): ActionResult {
  const dec = state.decisions.find((x) => x.kind === 'yazilim' && x.city === city);
  const p = fixPrice(state, city);
  if (!p) return fail(state, 'yok');
  if (choice === 'acil' && (p.cash === null || state.cash < p.cash)) return fail(state, p.cash === null ? 'yok' : 'nakit');
  if (choice === 'muhur' && state.muhur < p.muhur) return fail(state, 'muhur');
  if (choice === 'bekle' && !dec) return fail(state, 'var');
  const s = clone(state);
  const d = s.decisions.find((x) => x.kind === 'yazilim' && x.city === city);
  resolveCrash(s, city, choice, d);
  if (d) s.decisions = s.decisions.filter((x) => x.id !== d.id);
  return { state: s };
}

/** Çökme kararını uygular (ödeme yetmezse beklemeye düşer). time.ts applyDecision da bunu kullanır. */
export function resolveCrash(s: GameState, city: string, choice: string, dec?: Decision, events?: LogEntry[]): void {
  const sw = s.depots[city]?.software;
  const v = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
  if (!sw || !v) return;
  const name = cityName(city);
  if (choice === 'muhur' && s.muhur >= FIX_MUHUR) {
    s.muhur -= FIX_MUHUR;
    sw.crashed = false;
    sw.downUntil = undefined;
    log(s, `${name} deposu: ${v.name} Mühürle hemen düzeltildi`, events);
    return;
  }
  if (choice === 'acil' && v.urgentFix !== null) {
    const fee = px(s, v.urgentFix);
    s.cash -= fee;
    sw.crashed = false;
    sw.downUntil = undefined;
    log(s, `${name} deposu: ${v.name} acil ekibi sistemi ayağa kaldırdı (${tl(fee)})`, events);
    return;
  }
  if (!sw.crashed) return;
  const from = dec?.createdAt ?? s.clock;
  sw.crashed = false;
  sw.downUntil = Math.max(s.clock, from + v.supportDays * DAY);
  log(s, `${name} deposu: ${v.name} desteği bekleniyor, ${Math.ceil((sw.downUntil - s.clock) / DAY)} gün içinde düzelir`, events);
}

// ---------- günlük adım ----------

/** Her oyun günü bir kez: kapanan depoyu temizle, mal kabul bonusu, çökme, sayım farkı, kampanya haberi. */
export function stepDepotOps(s: GameState, events: LogEntry[]): void {
  let eligible = false;
  for (const [city, d] of Object.entries(s.depots)) {
    if (!opsAllowed(d)) {
      if (d.staff || d.software) {
        delete d.staff;
        delete d.software;
        s.decisions = s.decisions.filter((x) => !(x.kind === 'yazilim' && x.city === city));
        log(s, `${cityName(city)} deposu kapandı: depo personeli ayrıldı, yazılım sözleşmesi bitti`, events);
      }
      delete d.intakeAt;
      continue;
    }
    eligible = true;
    // Mal kabulü: son işlemden sonra inen partilerin değeri bir kez artar.
    const bonus = intakeBonus(d, s.clock);
    if (d.intakeAt !== undefined && bonus > 0) {
      for (const it of d.items) if (it.arrivedAt > d.intakeAt && it.arrivedAt <= s.clock) it.value = round100(it.value * (1 + bonus));
    }
    d.intakeAt = s.clock;

    const sw = d.software;
    const v = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
    if (sw && v) {
      if (sw.downUntil !== undefined && sw.downUntil <= s.clock) {
        sw.downUntil = undefined;
        log(s, `${cityName(city)} deposu: ${v.name} yeniden çalışıyor`, events);
      }
      if (softwareWorking(d, s.clock) && chance(s, v.crash / MONTH_DAYS)) crash(s, city, v, events);
    }

    if (d.items.length && chance(s, countLossRisk(d, s.clock) / MONTH_DAYS)) {
      const it = pick(s, d.items);
      const cut = rand(s, COUNT_LOSS.min, COUNT_LOSS.max);
      it.value = round100(it.value * (1 - cut));
      log(s, `${cityName(city)} deposunda sayım farkı: ${PRODUCTS[it.productId].name} partisi %${Math.round(cut * 100)} eksik çıktı`, events);
      news(s, `${cityName(city)} deposunda sayım farkı çıktı. Depo muhasebecisi bunu önler.`, 'kotu');
    }
  }
  // Ayın ilk günü yazılım firmalarından kampanya haberi
  if (eligible && dayOf(s.clock) % MONTH_DAYS === 0) {
    for (const v of VENDORS) if (vendorCampaign(s.clock, v.id)) news(s, `${v.name} bu ay kampanyada: ${v.upfrontLabel.toLocaleLowerCase('tr')} %${Math.round(CAMPAIGN_DISCOUNT * 100)} indirimli.`, 'iyi');
  }
}

function crash(s: GameState, city: string, v: VendorDef, events: LogEntry[]): void {
  const sw = s.depots[city].software!;
  sw.crashed = true;
  log(s, `${cityName(city)} deposunda ${v.name} çöktü: pazarlık yapılamıyor, yazılımın faydası durdu`, events);
  news(s, `${cityName(city)} deposunda ${v.name} çöktü.`, 'kotu');
  if (!s.decisions.some((x) => x.kind === 'yazilim' && x.city === city)) {
    s.decisions.push({ id: id(s, 'k'), kind: 'yazilim', createdAt: s.clock, autoAt: s.clock + 2 * DAY, amount: v.urgentFix === null ? undefined : px(s, v.urgentFix), city });
  }
}

/** Depodaki kişi sayısı. */
export const depotHeadcount = (d?: Depot) => (d ? ROLE_IDS.reduce((a, r) => a + staffOf(d, r), 0) : 0);
