import { describe, expect, it } from '@jest/globals';

import { advance, buyOffer, createInitialState, MINUTE, progress, resolveCustoms, sellStock } from '../engine';
import { ROUTE_BY_ID } from '../data/routes';
import { duration, signedTl, tl } from '../format';
import type { GameState, Offer } from '../types';

function withOffer(s: GameState, patch: Partial<Offer>): GameState {
  const base: Offer = {
    id: 'test',
    routeId: 'seul-istanbul',
    productId: 'akilliSaat',
    direction: 'ithalat',
    volume: 'Hava kargo',
    cost: 100_000,
    value: 120_000,
    expiresAt: s.clock + 10 * MINUTE,
  };
  return { ...s, offers: [{ ...base, ...patch }] };
}

describe('başlangıç', () => {
  it('teklifler ve yolda bir sefer ile başlar', () => {
    const s = createInitialState(42);
    expect(s.offers).toHaveLength(6);
    expect(s.shipments).toHaveLength(1);
    expect(s.cash).toBe(600_000);
  });

  it('aynı tohum aynı teklifleri üretir', () => {
    expect(createInitialState(7).offers).toEqual(createInitialState(7).offers);
  });
});

describe('sipariş', () => {
  it('nakit düşer ve sefer başlar', () => {
    const s = withOffer(createInitialState(1), {});
    const { state, error } = buyOffer(s, 'test');
    expect(error).toBeUndefined();
    expect(state.cash).toBe(s.cash - 100_000);
    expect(state.shipments).toHaveLength(2);
    expect(state.offers).toHaveLength(0);
  });

  it('nakit yetmezse reddedilir', () => {
    const s = withOffer({ ...createInitialState(1), cash: 50 }, {});
    expect(buyOffer(s, 'test').error).toBe('nakit');
  });

  it('yuva doluysa reddedilir', () => {
    const s = withOffer({ ...createInitialState(1), slots: 1 }, {});
    expect(buyOffer(s, 'test').error).toBe('yuva');
  });
});

describe('varış', () => {
  it('ithalat depoya iner, satınca kâr yazılır', () => {
    let s = withOffer({ ...createInitialState(3), shipments: [] }, {});
    s = buyOffer(s, 'test').state;
    s.shipments[0].customs = undefined;
    s = advance(s, ROUTE_BY_ID['seul-istanbul'].minutes * MINUTE + 1).state;
    expect(s.shipments).toHaveLength(0);
    const item = s.depots.istanbul[0];
    expect(item.value).toBe(120_000);
    const cashBefore = s.cash;
    s = sellStock(s, 'istanbul', item.id).state;
    expect(s.cash).toBe(cashBefore + 120_000);
    expect(s.stats.profit).toBe(20_000);
  });

  it('ihracat varınca para kasaya girer', () => {
    let s = withOffer({ ...createInitialState(3), shipments: [] }, {
      routeId: 'istanbul-dubai', productId: 'hali', direction: 'ihracat', value: 130_000,
    });
    s = buyOffer(s, 'test').state;
    s.shipments[0].customs = undefined;
    const before = s.cash;
    s = advance(s, ROUTE_BY_ID['istanbul-dubai'].minutes * MINUTE + 1).state;
    expect(s.cash).toBe(before + 130_000);
    expect(s.stats.delivered).toBe(1);
  });
});

describe('gümrük', () => {
  function stuck(): GameState {
    let s = withOffer({ ...createInitialState(5), shipments: [] }, {});
    s = buyOffer(s, 'test').state;
    s.shipments[0].customs = { at: 0.5, place: 'Kapıkule', fee: 3000, waitMs: MINUTE, status: 'beklemede' };
    return advance(s, 2 * MINUTE).state; // 3 dakikalık seferin yarısı geçti
  }

  it('inceleme noktasında durur ve oyuncu karar verene kadar bekler', () => {
    let s = stuck();
    expect(s.shipments[0].customs?.status).toBe('aktif');
    s = advance(s, 60 * MINUTE).state;
    expect(s.shipments).toHaveLength(1);
    expect(progress(s.shipments[0], s.clock)).toBeCloseTo(0.5);
  });

  it('ücret ödenince hemen devam eder', () => {
    let s = stuck();
    const cash = s.cash;
    s = resolveCustoms(s, s.shipments[0].id, 'ode').state;
    expect(s.cash).toBe(cash - 3000);
    s = advance(s, 1.6 * MINUTE).state;
    expect(s.shipments).toHaveLength(0);
  });

  it('beklemeyi seçince süre dolunca devam eder (çevrimdışı dahil)', () => {
    let s = stuck();
    s = resolveCustoms(s, s.shipments[0].id, 'bekle').state;
    s = advance(s, 30 * MINUTE).state; // bekleme + kalan yol tek seferde
    expect(s.shipments).toHaveLength(0);
    expect(s.depots.istanbul).toHaveLength(1);
  });
});

describe('biçimlendirme', () => {
  it('Türk lirası', () => {
    expect(tl(1284500)).toBe('₺1.284.500');
    expect(signedTl(-12150)).toBe('−₺12.150');
    expect(duration(30)).toBe('1 gün 6 sa');
    expect(duration(599.6)).toBe('25 gün');
    expect(duration(23.4)).toBe('1 gün');
  });
});
