import { COUNTRIES } from '../data/countries';
import type { EventKind, GameState, RouteDef, WorldEvent } from '../types';
import { yearDay } from './core';

export const activeEvents = (s: GameState) => s.events.filter((e) => e.started && e.endAt > s.clock);

export function eventOn(s: GameState, kind: EventKind, target?: string): WorldEvent | undefined {
  return activeEvents(s).find((e) => e.kind === kind && (target === undefined || e.target === target));
}

export function onHoliday(s: GameState, country: string): string | undefined {
  const h = COUNTRIES[country]?.holiday;
  if (!h) return undefined;
  const d = yearDay(s.clock);
  return d >= h.from && d <= h.to ? h.name : undefined;
}

/** Rotanın güzergâhı bu olaydan etkileniyor mu? */
export function routeHit(r: RouteDef, e: WorldEvent): boolean {
  switch (e.kind) {
    case 'suveys':
      return !!r.via?.includes('suveys');
    case 'kapikule':
      return !!r.via?.includes('kapikule');
    case 'habur':
      return !!r.via?.includes('habur');
    case 'firtina':
      return r.mode === 'gemi' || r.mode === 'roro';
    case 'grev':
      return r.from === e.target || r.to === e.target;
    default:
      return false;
  }
}

/** Olayın rotaya eklediği gecikme (gün). */
export const EVENT_DELAY: Partial<Record<EventKind, number>> = { suveys: 8, kapikule: 2, habur: 2, firtina: 2, grev: 4 };
