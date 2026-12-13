import { describe, expect, it } from '@jest/globals';

import { ROUTE_BY_ID } from '../data/routes';
import {
  DAY,
  MONTH_DAYS,
  advance,
  buyOffer,
  createInitialState,
  creditLimit,
  defaultOptions,
  monthlyCosts,
  negoStep,
  quote,
  resolveCustoms,
  sellStock,
  startGame,
  startNego,
  takeLoan,
  tradeFx,
} from '../engine';
import { duration, signedTl, tl } from '../format';
import type { GameState, Offer } from '../types';

function started(seed = 1, province = 'istanbul'): GameState {
  return startGame(createInitialState(seed), 'Test Dış Ticaret', '#E2B65C', province).state;
}

function withOffer(s: GameState, patch: Partial<Offer> = {}): GameState {
  const base: Offer = {
    id: 'test',
    routeId: 'stuttgart-istanbul',
    productId: 'yedekParca',
    direction: 'ithalat',
    volume: 'Komple tır',
    cost: 100_000,
    freight: 20_000,
    value: 160_000,
    docs: [],
    expiresAt: s.clock + 15 * DAY,
  };
  return { ...s, offers: [{ ...base, ...patch }] };
}

describe('başlangıç', () => {
  it('başlamamış oyunda zaman ilerlemez', () => {
    const s = createInitialState(3);
    expect(advance(s, 10 * DAY).state).toBe(s);
  });

  it('firma kurulunca nakit, depo ve teklifler gelir', () => {
    const s = started();
    expect(s.profile.started).toBe(true);
    expect(s.cash).toBe(600_000);
    expect(s.offers.length).toBeGreaterThan(0);
    expect(s.depots.istanbul).toBeDefined();
  });

  it('küçük il desteği sermayeyi artırır', () => {
    expect(started(1, 'van').cash).toBeGreaterThan(600_000);
  });

  it('aynı tohum aynı teklifleri üretir', () => {
    expect(started(7).offers).toEqual(started(7).offers);
  });

  it('teklifler yalnızca ofis olan şehirlerden çıkar', () => {
    const s = started(5, 'izmir');
    for (const o of s.offers) {
      const r = ROUTE_BY_ID[o.routeId];
      expect([r.from, r.to]).toContain('izmir');
    }
  });
});

describe('sipariş ve varış', () => {
  it('teklif nakit düşürür, sefer başlar ve varınca depoya iner', () => {
    const s = withOffer(started());
    const opts = { ...defaultOptions(s.offers[0]), insurance: false };
    const q = quote(s, s.offers[0], opts);
    const { state, error } = buyOffer(s, 'test', opts);
    expect(error).toBeUndefined();
    expect(state.cash).toBe(s.cash - q.total);
    expect(state.shipments).toHaveLength(1);
    const sh = state.shipments[0];
    sh.customs = undefined;
    const after = advance(state, sh.arriveAt - state.clock + 1).state;
    expect(after.shipments).toHaveLength(0);
    expect(after.depots.istanbul.items).toHaveLength(1);
  });

  it('nakit yetmezse sipariş verilmez', () => {
    const s = withOffer({ ...started(), cash: 1000 });
    expect(buyOffer(s, 'test').error).toBe('nakit');
  });

  it('büyük zaman atlaması tek seferde işlenir', () => {
    const s = withOffer(started());
    const { state } = buyOffer(s, 'test');
    const after = advance(state, 200 * DAY).state;
    expect(after.shipments).toHaveLength(0);
    expect(after.day).toBe(200);
  });

  it('depodaki mal satılınca nakit artar', () => {
    const s = withOffer(started());
    const { state } = buyOffer(s, 'test');
    state.shipments[0].customs = undefined;
    const arrived = advance(state, 40 * DAY).state;
    const item = arrived.depots.istanbul.items[0];
    const sold = sellStock(arrived, 'istanbul', item.id);
    expect(sold.state.cash).toBeGreaterThan(arrived.cash);
    expect(sold.state.depots.istanbul.items).toHaveLength(0);
  });
});

describe('gümrük', () => {
  function inspected(): GameState {
    const s = withOffer(started());
    const { state } = buyOffer(s, 'test');
    const sh = state.shipments[0];
    sh.customs = { at: 0.1, place: 'Ambarlı', fee: 5000, waitMs: DAY, status: 'beklemede' };
    return advance(state, (sh.arriveAt - sh.departAt) * 0.15).state;
  }

  it('inceleme aktif olunca yük durur', () => {
    const s = inspected();
    expect(s.shipments[0].customs?.status).toBe('aktif');
  });

  it('oyuncu karar vermezse bir gün sonra kendiliğinden beklemeye geçer, ceza yok', () => {
    const s = inspected();
    const cash = s.cash;
    const later = advance(s, DAY * 1.2).state;
    expect(later.shipments[0]?.customs?.status ?? 'cozuldu').not.toBe('aktif');
    expect(later.cash).toBeGreaterThanOrEqual(cash - 1);
  });

  it('müşavir ücreti ödenince çözülür', () => {
    const s = inspected();
    const r = resolveCustoms(s, s.shipments[0].id, 'ode');
    expect(r.state.shipments[0].customs?.status).toBe('cozuldu');
    expect(r.state.cash).toBe(s.cash - 5000);
  });
});

describe('ay sonu ve banka', () => {
  it('ay sonunda giderler düşer', () => {
    const s = started();
    const costs = monthlyCosts(s).reduce((a, c) => a + c.amount, 0);
    const after = advance(s, MONTH_DAYS * DAY).state;
    expect(costs).toBeGreaterThan(0);
    expect(after.cash).toBeLessThan(s.cash);
  });

  it('kredi çekilince nakit artar ve taksit oluşur', () => {
    const s = started();
    const limit = creditLimit(s, 'ticari');
    expect(limit).toBeGreaterThan(0);
    const r = takeLoan(s, 'ticari', Math.min(500_000, limit), 12);
    expect(r.error).toBeUndefined();
    expect(r.state.cash).toBe(s.cash + Math.min(500_000, limit));
    expect(r.state.bank.loans[0].payment).toBeGreaterThan(0);
  });

  it('limit üstü kredi verilmez', () => {
    const s = started();
    expect(takeLoan(s, 'ticari', creditLimit(s, 'ticari') + 1, 12).error).toBe('limit');
  });

  it('döviz alıp satınca makas kaybı olur', () => {
    const s = started();
    const bought = tradeFx(s, 'usd', 1000).state;
    const sold = tradeFx(bought, 'usd', -1000).state;
    expect(sold.cash).toBeLessThan(s.cash);
    expect(sold.fxHold.usd).toBe(0);
  });
});

describe('pazarlık', () => {
  it('kabul edilince teklif fiyatı güncellenir ve tekrar pazarlık edilemez', () => {
    const s = withOffer(started(), { direction: 'ihracat', routeId: 'istanbul-trieste', productId: 'hazirGiyim', volume: 'Tır dorsesi', value: 200_000, valueFx: 4000, currency: 'eur' });
    const { state, nego } = startNego(s, { kind: 'offer', id: 'test' });
    expect(nego).toBeDefined();
    let n = nego!;
    let st = state;
    ({ state: st, nego: n } = negoStep(st, n, 'artir'));
    const done = negoStep(st, n, 'kabul');
    const offer = done.state.offers.find((o) => o.id === 'test')!;
    expect(offer.value).toBeGreaterThanOrEqual(200_000);
    expect(offer.nego).toBeDefined();
    expect(startNego(done.state, { kind: 'offer', id: 'test' }).nego).toBeUndefined();
  });

  it('masadan kalkınca teklif düşer', () => {
    const s = withOffer(started());
    const { state, nego } = startNego(s, { kind: 'offer', id: 'test' });
    const r = negoStep(state, nego!, 'ayril');
    expect(r.state.offers.find((o) => o.id === 'test')).toBeUndefined();
  });
});

describe('biçimlendirme', () => {
  it('TL', () => {
    expect(tl(1234567)).toBe('₺1.234.567');
    expect(signedTl(-500)).toBe('−₺500');
    expect(duration(30)).toBe('1 gün 6 sa');
  });
});
