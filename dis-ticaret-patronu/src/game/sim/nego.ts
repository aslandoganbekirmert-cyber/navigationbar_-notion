import { CITIES } from '../data/cities';
import { tl } from '../format';
import { COUNTRIES } from '../data/countries';
import { ROUTE_BY_ID } from '../data/routes';
import type { GameState } from '../types';
import { clamp, clone, rand, round100, type ActionResult } from './core';
import { hasDept, reputation } from './select';
import { sellStock, stockValue } from './actions';

export type NegoTarget = { kind: 'offer'; id: string } | { kind: 'stock'; city: string; id: string };
export type NegoMove = 'kabul' | 'artir' | 'cay' | 'blof' | 'ayril';

export interface Nego {
  target: NegoTarget;
  /** sat: fiyat yükselsin istiyoruz; al: düşsün. */
  side: 'sat' | 'al';
  country: string;
  buyer: string;
  hint: string;
  base: number;
  /** Karşı tarafın şu anki teklif çarpanı (1 = başlangıç). */
  mult: number;
  /** Karşı tarafın gizli sınırı. */
  limit: number;
  mood: number;
  rounds: number;
  tea: number;
  teaUsed: number;
  bluffResist: number;
  lines: string[];
  status: 'masada' | 'anlasma' | 'kalkti';
}

export const negoPrice = (n: Nego, mult = n.mult) => round100(n.side === 'sat' ? n.base * mult : n.base * (2 - mult));

export function startNego(state: GameState, target: NegoTarget): { state: GameState; nego?: Nego } {
  const s = clone(state);
  let country = 'tr';
  let side: Nego['side'] = 'sat';
  let base = 0;
  if (target.kind === 'offer') {
    const o = s.offers.find((x) => x.id === target.id);
    if (!o || o.nego) return { state };
    const r = ROUTE_BY_ID[o.routeId];
    const foreign = CITIES[r.from].domestic ? r.to : r.from;
    country = CITIES[foreign].country;
    side = o.direction === 'ihracat' ? 'sat' : 'al';
    base = side === 'sat' ? o.value : o.cost;
  } else {
    // Depo yazılımı çöktüyse stok pazarlığa çıkamaz.
    const sw = s.depots[target.city]?.software;
    if (sw?.crashed) return { state };
    base = round100(stockValue(s, target.city, target.id) * 0.92);
    if (!base) return { state };
  }
  const c = COUNTRIES[country]?.culture ?? COUNTRIES.tr.culture;
  const extra = (s.office.decor.includes('koltuk') ? 1 : 0) + (s.life.includes('merkans') ? 1 : 0) + (hasDept(s, 'satis') ? 1 : 0);
  const limit = 1 + rand(s, 0.04, 0.1) + reputation(s) / 2000;
  const nego: Nego = {
    target,
    side,
    country,
    buyer: c.name,
    hint: c.hint,
    base,
    mult: 1,
    limit,
    mood: 60,
    rounds: c.patience + extra,
    tea: c.tea,
    teaUsed: 0,
    bluffResist: c.bluffResist,
    lines: [`${c.name} masada. ${side === 'sat' ? 'Teklifi' : 'İstediği'}: ${tl(negoPrice({ base, side, mult: 1 } as Nego))}`],
    status: 'masada',
  };
  return { state: s, nego };
}

function close(s: GameState, n: Nego): ActionResult {
  const t = n.target;
  if (t.kind === 'stock') {
    const r = sellStock(s, t.city, t.id, negoPrice(n) + (s.depots[t.city]?.items.find((i) => i.id === t.id)?.dutyDue ?? 0));
    return r;
  }
  const o = s.offers.find((x) => x.id === t.id);
  if (!o) return { state: s, error: 'yok' };
  if (n.side === 'sat') {
    o.value = negoPrice(n);
    if (o.valueFx) o.valueFx = Math.round(o.valueFx * n.mult);
  } else o.cost = negoPrice(n);
  o.nego = n.mult;
  s.stats.negotiations += 1;
  return { state: s };
}

/** Bir pazarlık hamlesi. Durum (rng) ve masa birlikte döner. */
export function negoStep(state: GameState, nego: Nego, move: NegoMove): { state: GameState; nego: Nego; error?: ActionResult['error'] } {
  if (nego.status !== 'masada') return { state, nego };
  const s = clone(state);
  const n: Nego = { ...nego, lines: [...nego.lines] };
  const say = (t: string) => n.lines.push(t);
  if (move === 'kabul') {
    n.status = 'anlasma';
    say(`Anlaşma: ${tl(negoPrice(n))}`);
    const r = close(s, n);
    return { state: r.state, nego: n, error: r.error };
  }
  if (move === 'ayril') {
    n.status = 'kalkti';
    say('Masadan kalktın.');
    if (n.target.kind === 'offer') {
      const id = n.target.id;
      s.offers = s.offers.filter((o) => o.id !== id);
    }
    return { state: s, nego: n };
  }
  if (n.rounds <= 0) return { state, nego };
  n.rounds -= 1;
  if (move === 'cay') {
    n.teaUsed += 1;
    if (n.teaUsed <= n.tea) {
      n.mood = clamp(n.mood + 15 + 10 * n.tea, 0, 100);
      n.limit += 0.01;
      say('Çay geldi, sohbet koyulaştı. Hava yumuşadı.');
    } else {
      n.mood = clamp(n.mood - 8, 0, 100);
      say('“Çaya gerek yok, işimize bakalım.”');
    }
  } else if (move === 'artir') {
    const gap = n.limit - n.mult;
    if (gap <= 0.003 || rand(s) * 100 > n.mood + 20) {
      n.mood -= 20;
      say('“Bu son sözüm.”');
    } else {
      n.mult = Math.min(n.limit, n.mult + gap * rand(s, 0.35, 0.6));
      n.mood -= 12;
      say(`Biraz esnedi: ${tl(negoPrice(n))}`);
    }
  } else if (move === 'blof') {
    const p = clamp(1 - n.bluffResist + reputation(s) / 250, 0.05, 0.9);
    if (rand(s) < p) {
      n.mult = n.mult + (n.limit - n.mult) * rand(s, 0.7, 1);
      n.mood -= 10;
      say(`“Başka alıcım var” işe yaradı: ${tl(negoPrice(n))}`);
    } else {
      n.mood -= 35;
      n.mult = Math.max(1, n.mult - 0.01);
      say('Blöfü yemedi, canı sıkıldı.');
    }
  }
  if (n.mood <= 0) {
    n.status = 'kalkti';
    say('Karşı taraf masadan kalktı.');
    if (n.target.kind === 'offer') {
      const id = n.target.id;
      s.offers = s.offers.filter((o) => o.id !== id);
    }
  } else if (n.rounds === 0) say(`Tur bitti. Son teklif: ${tl(negoPrice(n))}. Kabul et ya da kalk.`);
  return { state: s, nego: n };
}
