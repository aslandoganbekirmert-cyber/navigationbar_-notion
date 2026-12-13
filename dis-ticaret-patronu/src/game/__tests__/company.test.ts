import { describe, expect, it } from '@jest/globals';

import { DAY, MONTH_DAYS, YEAR_DAYS, advance, buyDepot, buyVehicle, createInitialState, endLease, hireDepartment, openCityOffice, rentDepot, slots, startGame, upgradeOffice } from '../engine';
import type { GameState } from '../types';

const rich = (patch: Partial<GameState> = {}): GameState => ({ ...startGame(createInitialState(11), 'Test', '#fff', 'istanbul').state, cash: 500_000_000, xp: 60_000, rep: 80, ...patch });

describe('şirket', () => {
  it('ofis büyüyünce sefer yuvası artar', () => {
    const s = rich();
    const r = upgradeOffice(s);
    expect(r.error).toBeUndefined();
    expect(slots(r.state)).toBeGreaterThan(slots(s));
  });

  it('seviye yetmezse ofis büyümez', () => {
    expect(upgradeOffice(rich({ xp: 0 })).error).toBe('seviye');
  });

  it('şehir ofisi yeni rota ve yuva açar', () => {
    const s = rich();
    const r = openCityOffice(s, 'mersin');
    expect(r.error).toBeUndefined();
    expect(r.state.cityOffices).toContain('mersin');
    expect(slots(r.state)).toBe(slots(s) + 1);
    expect(openCityOffice(r.state, 'mersin').error).toBe('var');
  });

  it('departman bir kez kurulur', () => {
    const r = hireDepartment(rich(), 'gumruk');
    expect(r.state.departments).toEqual(['gumruk']);
    expect(hireDepartment(r.state, 'gumruk').error).toBe('var');
  });

  it('araç alınır ve filoya eklenir', () => {
    const r = buyVehicle(rich(), 'fortfmaks');
    expect(r.error).toBeUndefined();
    expect(r.state.fleet).toHaveLength(1);
  });
});

describe('depo', () => {
  it('depo kiralanır, erken bırakılırsa ceza ödenir', () => {
    const s = rich();
    const rented = rentDepot(s, 'istanbul', 'kucuk', 12).state;
    expect(rented.depots.istanbul.kind).toBe('kira');
    const left = endLease(rented, 'istanbul').state;
    expect(left.depots.istanbul.kind).toBe('ardiye');
    expect(left.cash).toBeLessThan(rented.cash);
  });

  it('depo satın alınır', () => {
    const r = buyDepot(rich(), 'istanbul', 'kucuk');
    expect(r.state.depots.istanbul.kind).toBe('mulk');
  });
});

describe('dünya', () => {
  it('bir yıl içinde krizler duyurulur ve haber bandına düşer', () => {
    const s = advance(rich(), YEAR_DAYS * DAY).state;
    expect(s.news.length).toBeGreaterThan(3);
    expect(s.day).toBe(YEAR_DAYS);
  });

  it('fiyat endeksi zamanla artar (enflasyon)', () => {
    const s = advance(rich(), 6 * MONTH_DAYS * DAY).state;
    expect(s.priceIndex).toBeGreaterThan(1);
  });

  it('kararlar süresi dolunca kendiliğinden uygulanır', () => {
    const s = rich();
    s.decisions.push({ id: 'k1', kind: 'zam', createdAt: 0, autoAt: s.clock + DAY });
    const after = advance(s, 2 * DAY).state;
    expect(after.decisions.find((d) => d.id === 'k1')).toBeUndefined();
  });

  it('rakipler ay boyunca ihracat yapar', () => {
    const s = advance(rich(), 10 * DAY).state;
    expect(s.rivals.every((r) => r.month > 0)).toBe(true);
  });
});
