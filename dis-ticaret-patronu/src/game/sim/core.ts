import { nextRandom } from '../rng';
import type { GameState, LogEntry, News } from '../types';

export const MINUTE = 60_000;
/** Bir oyun günü, 1× hızda gerçek 1 dakika. */
export const DAY = MINUTE;
export const MONTH_DAYS = 30;
export const YEAR_DAYS = 360;
const LOG_LIMIT = 40;
const NEWS_LIMIT = 30;

export type ActionError = 'nakit' | 'yuva' | 'yok' | 'seviye' | 'itibar' | 'kapasite' | 'limit' | 'lisans' | 'mesgul' | 'var' | 'muhur';

export interface ActionResult {
  state: GameState;
  error?: ActionError;
}

export const fail = (state: GameState, error: ActionError): ActionResult => ({ state, error });

export function clone<T>(state: T): T {
  return JSON.parse(JSON.stringify(state));
}

export function rand(s: GameState, min = 0, max = 1): number {
  const [v, next] = nextRandom(s.rng);
  s.rng = next;
  return min + v * (max - min);
}

export function chance(s: GameState, p: number): boolean {
  return rand(s) < p;
}

export function pick<T>(s: GameState, list: readonly T[]): T {
  return list[Math.floor(rand(s) * list.length) % list.length];
}

export function id(s: GameState, prefix: string): string {
  s.seq += 1;
  return `${prefix}${s.seq}`;
}

export function log(s: GameState, text: string, events?: LogEntry[]): void {
  const entry = { id: id(s, 'l'), at: s.clock, text };
  s.log = [entry, ...s.log].slice(0, LOG_LIMIT);
  events?.push(entry);
}

export function news(s: GameState, text: string, tone: News['tone'] = 'notr'): void {
  s.news = [{ id: id(s, 'n'), at: s.clock, text, tone }, ...s.news].slice(0, NEWS_LIMIT);
}

export const round100 = (n: number) => Math.round(n / 100) * 100;
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Fiyat endeksine göre bugünün TL tutarı. */
export const px = (s: GameState, base: number) => round100(base * s.priceIndex);

/** Oyun günü (0'dan başlar). */
export const dayOf = (clock: number) => Math.floor(clock / DAY);
/** Yılın günü 0–359. */
export const yearDay = (clock: number) => dayOf(clock) % YEAR_DAYS;
/** Ay 1–12. */
export const monthOf = (clock: number) => Math.floor(yearDay(clock) / MONTH_DAYS) + 1;
export const yearOf = (clock: number) => Math.floor(dayOf(clock) / YEAR_DAYS) + 1;

export const MONTH_NAMES = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function dateText(clock: number): string {
  const yd = yearDay(clock);
  return `${(yd % MONTH_DAYS) + 1} ${MONTH_NAMES[Math.floor(yd / MONTH_DAYS)]} · ${yearOf(clock)}. yıl`;
}
