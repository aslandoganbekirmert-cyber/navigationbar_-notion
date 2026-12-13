import { BRANCHES, RANKS } from '../data/company';
import type { GameState, LogEntry } from '../types';
import { DAY, clone, fail, log, news, px, round100, type ActionResult } from './core';
import { refreshOffers } from './offers';
import { level, rankIndex } from './select';

/**
 * Mühür: oyunun özel parası. Görev, seviye, unvan, lig ve günlük girişle kazanılır.
 * Her Mühür harcaması nakitle de yapılabilir; nakit fiyatı bilerek ~2 kat pahalıdır.
 * Gerçek parayla Mühür satışı STORE_ENABLED kapalıyken görünmez (mağaza entegrasyonu yok).
 */
export const STORE_ENABLED = false;
export const MUHUR_PACKS = [
  { id: 'avuc', muhur: 60, label: 'Bir avuç Mühür' },
  { id: 'kese', muhur: 180, label: 'Bir kese Mühür' },
  { id: 'sandik', muhur: 500, label: 'Bir sandık Mühür' },
];

export type PayWith = 'muhur' | 'nakit';
export interface Price {
  muhur: number;
  cash: number;
}

/** Bir Mühür'ün nakit karşılığı; firma büyüdükçe artar. */
export const muhurTl = (s: GameState) => px(s, 25_000) * (1 + 0.35 * (level(s) - 1));
const cashOf = (s: GameState, muhur: number) => round100(muhur * muhurTl(s) * 2);

function spend(s: GameState, p: Price, with_: PayWith): 'muhur' | 'nakit' | undefined {
  if (with_ === 'muhur') {
    if (s.muhur < p.muhur) return 'muhur';
    s.muhur -= p.muhur;
  } else {
    if (s.cash < p.cash) return 'nakit';
    s.cash -= p.cash;
  }
  return undefined;
}

// ---------- sevkiyat hızlandırma ----------

export function rushPrice(s: GameState, shipmentId: string): Price | null {
  const sh = s.shipments.find((x) => x.id === shipmentId);
  if (!sh) return null;
  const days = Math.max(0, (sh.arriveAt - s.clock) / DAY);
  const stuck = sh.customs && (sh.customs.status === 'aktif' || sh.customs.status === 'bekleniyor');
  const muhur = Math.max(1, Math.ceil(days / 3)) + (stuck ? 2 : 0);
  return { muhur, cash: cashOf(s, muhur) };
}

/** Sevkiyatı hemen varışa getirir; gümrükte bekleyen yükü de çözer. */
export function rushShipment(state: GameState, shipmentId: string, with_: PayWith): ActionResult {
  const p = rushPrice(state, shipmentId);
  if (!p) return fail(state, 'yok');
  const s = clone(state);
  const err = spend(s, p, with_);
  if (err) return fail(state, err);
  const sh = s.shipments.find((x) => x.id === shipmentId)!;
  if (sh.customs && sh.customs.status !== 'cozuldu') sh.customs.status = 'cozuldu';
  sh.arriveAt = Math.min(sh.arriveAt, s.clock);
  log(s, `Ekspres: sevkiyat hızlandırıldı (${with_ === 'muhur' ? `${p.muhur} Mühür` : `₺${p.cash.toLocaleString('tr-TR')}`})`);
  return { state: s };
}

// ---------- şube kurulumunu bitirme ----------

export function branchRushPrice(s: GameState, branchId: string): Price | null {
  const b = s.branches[branchId];
  if (!b || b.readyAt <= s.clock) return null;
  const muhur = Math.max(2, Math.ceil((b.readyAt - s.clock) / DAY / 5));
  return { muhur, cash: cashOf(s, muhur) };
}

export function rushBranch(state: GameState, branchId: string, with_: PayWith): ActionResult {
  const p = branchRushPrice(state, branchId);
  if (!p) return fail(state, 'yok');
  const s = clone(state);
  const err = spend(s, p, with_);
  if (err) return fail(state, err);
  s.branches[branchId].readyAt = s.clock;
  log(s, `${BRANCHES.find((x) => x.id === branchId)?.name ?? 'Şube'} şubesi hemen açıldı`);
  return { state: s };
}

// ---------- ek sefer yuvası ----------

export const MAX_EXTRA_SLOTS = 3;

export function slotPrice(s: GameState): Price | null {
  const n = s.extraSlots ?? 0;
  if (n >= MAX_EXTRA_SLOTS) return null;
  const muhur = 20 * (n + 1);
  return { muhur, cash: cashOf(s, muhur) };
}

export function buySlot(state: GameState, with_: PayWith): ActionResult {
  const p = slotPrice(state);
  if (!p) return fail(state, 'var');
  const s = clone(state);
  const err = spend(s, p, with_);
  if (err) return fail(state, err);
  s.extraSlots = (s.extraSlots ?? 0) + 1;
  log(s, `Ek sefer yuvası açıldı (toplam ek: ${s.extraSlots})`);
  return { state: s };
}

// ---------- teklifleri yenile ----------

export const refreshPrice = (s: GameState): Price => ({ muhur: 2, cash: cashOf(s, 2) });

/** Pazarlık ve kontrat dışındaki tekliflerin yarısını atar, yenilerini getirir. */
export function refreshOffersNow(state: GameState, with_: PayWith): ActionResult {
  const s = clone(state);
  const err = spend(s, refreshPrice(s), with_);
  if (err) return fail(state, err);
  const plain = s.offers.filter((o) => !o.tag && !o.deadline && !o.nego);
  const drop = new Set(plain.slice(0, Math.ceil(plain.length / 2)).map((o) => o.id));
  s.offers = s.offers.filter((o) => !drop.has(o.id));
  refreshOffers(s, true);
  log(s, 'Piyasaya yeni teklifler geldi');
  return { state: s };
}

// ---------- günlük giriş ----------

const prevDay = (key: string) => new Date(Date.parse(`${key}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/** Günlük ödül: 1–5 Mühür (seri arttıkça), her 7. günde +5 ek. key: YYYY-AA-GG. */
export function dailyReward(streak: number): number {
  return Math.min(5, streak) + (streak % 7 === 0 ? 5 : 0);
}

export function claimDaily(state: GameState, key: string): ActionResult {
  if (!state.profile.started || state.daily?.key === key) return fail(state, 'var');
  const s = clone(state);
  const streak = s.daily?.key === prevDay(key) ? s.daily.streak + 1 : 1;
  s.daily = { key, streak };
  const n = dailyReward(streak);
  s.muhur += n;
  log(s, `Günlük giriş ödülü: ${n} Mühür (${streak}. gün)`);
  return { state: s };
}

// ---------- seviye ve unvan ödülleri ----------

/** Yeni seviye ve unvan basamaklarının ödülünü verir (her biri bir kez). */
export function progressRewards(s: GameState, events?: LogEntry[]): void {
  const lv = level(s);
  while ((s.rewardedLevel ?? 1) < lv) {
    s.rewardedLevel = (s.rewardedLevel ?? 1) + 1;
    const m = 4 + s.rewardedLevel;
    s.muhur += m;
    log(s, `Seviye ${s.rewardedLevel}! Ödül: ${m} Mühür`, events);
    news(s, `${s.profile.firm} ${s.rewardedLevel}. seviyeye yükseldi. Yeni imkânlar açıldı.`, 'iyi');
  }
  const r = rankIndex(s);
  while ((s.rank ?? 0) < r) {
    s.rank = (s.rank ?? 0) + 1;
    const R = RANKS[s.rank];
    s.muhur += R.muhur;
    s.cash += px(s, R.cash);
    log(s, `Yeni unvan: ${R.name}! ${R.muhur} Mühür ödül`, events);
    news(s, `${s.profile.firm} artık bir ${R.name}. ${R.desc}`, 'iyi');
  }
}
