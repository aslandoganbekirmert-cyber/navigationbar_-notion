import { describe, expect, it } from '@jest/globals';

import {
  DAY,
  advance,
  buyOffer,
  buySlot,
  claimDaily,
  createInitialState,
  defaultOptions,
  loanRate,
  netWorth,
  officeName,
  rankIndex,
  rushPrice,
  rushShipment,
  slots,
  startGame,
  takeLoan,
} from '../engine';
import type { GameState } from '../types';

const start = (province = 'kayseri'): GameState => startGame(createInitialState(7), 'Test', '#fff', province).state;

function withShipment(): GameState {
  let s = start('istanbul');
  for (const o of s.offers) {
    const r = buyOffer(s, o.id, defaultOptions(o));
    if (!r.error) return r.state;
  }
  throw new Error('teklif alınamadı');
}

describe('Mühür', () => {
  it('yeni firma Mühür ile başlar', () => {
    expect(start().muhur).toBeGreaterThan(0);
  });

  it('sevkiyat Mühürle hemen varır', () => {
    const s = withShipment();
    const sh = s.shipments[0];
    const p = rushPrice(s, sh.id)!;
    expect(p.muhur).toBeGreaterThan(0);
    expect(p.cash).toBeGreaterThan(0);
    const r = rushShipment({ ...s, muhur: 100 }, sh.id, 'muhur');
    expect(r.error).toBeUndefined();
    expect(r.state.muhur).toBe(100 - p.muhur);
    const after = advance(r.state, 1000).state;
    expect(after.shipments.find((x) => x.id === sh.id)).toBeUndefined();
    expect(after.stats.delivered).toBe(1);
  });

  it('Mühür yetmezse hata, nakitle ödenebilir', () => {
    const s = { ...withShipment(), muhur: 0 };
    const id = s.shipments[0].id;
    expect(rushShipment(s, id, 'muhur').error).toBe('muhur');
    const r = rushShipment({ ...s, cash: 1e9 }, id, 'nakit');
    expect(r.error).toBeUndefined();
    expect(r.state.cash).toBe(1e9 - rushPrice(s, id)!.cash);
  });

  it('ek yuva sınırlıdır', () => {
    let s = { ...start(), muhur: 1000 };
    const base = slots(s);
    for (let i = 0; i < 3; i++) s = buySlot(s, 'muhur').state;
    expect(slots(s)).toBe(base + 3);
    expect(buySlot(s, 'muhur').error).toBe('var');
  });

  it('günlük ödül günde bir kez, seri artar', () => {
    const s = start();
    const a = claimDaily(s, '2026-12-01');
    expect(a.error).toBeUndefined();
    expect(claimDaily(a.state, '2026-12-01').error).toBe('var');
    const b = claimDaily(a.state, '2026-12-02').state;
    expect(b.daily.streak).toBe(2);
    expect(claimDaily(b, '2026-12-05').state.daily.streak).toBe(1);
  });

  it('seviye ve unvan ödülü bir kez verilir', () => {
    const s = { ...start(), xp: 500, cash: 3_000_000 };
    const m0 = s.muhur;
    const a = advance(s, DAY).state;
    expect(a.rewardedLevel).toBeGreaterThan(1);
    expect(a.rank).toBe(rankIndex(a));
    expect(a.rank).toBeGreaterThan(0);
    expect(a.muhur).toBeGreaterThan(m0);
    const b = advance(a, DAY).state;
    expect(b.muhur).toBe(a.muhur);
  });
});

describe('banka ve ofis', () => {
  it('uzun vade daha yüksek faiz', () => {
    const s = start();
    expect(loanRate(s, 'ticari', 6)).toBeLessThan(loanRate(s, 'ticari', 12));
    expect(loanRate(s, 'ticari', 36)).toBeGreaterThan(loanRate(s, 'ticari', 24));
    const r = takeLoan(s, 'ticari', 100_000, 24);
    expect(r.error).toBeUndefined();
    expect(r.state.bank.loans[0].rate).toBeCloseTo(loanRate(s, 'ticari', 24));
  });

  it('ofis adı merkez ilinden gelir', () => {
    expect(officeName(start('kayseri'))).toContain('Kayseri');
  });

  it('net varlık nakdi içerir', () => {
    const s = start();
    expect(netWorth(s)).toBeGreaterThanOrEqual(s.cash);
  });
});
