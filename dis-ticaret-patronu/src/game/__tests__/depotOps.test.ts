import { describe, expect, it } from '@jest/globals';

import { MIGRATION, VENDOR_BY_ID } from '../data/depotOps';
import {
  DAY,
  MONTH_DAYS,
  advance,
  buySoftware,
  countLossRisk,
  createInitialState,
  decide,
  depotCapacity,
  depotEconomy,
  endLease,
  fireDepotStaff,
  fixSoftware,
  hireDepotStaff,
  monthlyCosts,
  negoBlocked,
  px,
  rentDepot,
  roleSalary,
  softwareQuote,
  softwareWorking,
  startGame,
  theftRisk,
  vendorCampaign,
} from '../engine';
import type { GameState } from '../types';

const CITY = 'istanbul';

/** İstanbul'da 3 aylık küçük kiralık depo, bol nakit. */
function withDepot(): GameState {
  const s = startGame(createInitialState(11), 'Test', '#fff', CITY).state;
  const r = rentDepot({ ...s, cash: 1e9 }, CITY, 'kucuk', 3);
  expect(r.error).toBeUndefined();
  return r.state;
}

function crashed(vendor: string): GameState {
  const s = withDepot();
  s.depots[CITY].software = { vendor, readyAt: 0, crashed: true };
  s.decisions.push({ id: 'kx', kind: 'yazilim', createdAt: s.clock, autoAt: s.clock + 2 * DAY, city: CITY, amount: 1 });
  return s;
}

describe('Depo personeli', () => {
  it('işe alım ve çıkarma (tazminat bir aylık maaş)', () => {
    const s = withDepot();
    const r = hireDepotStaff(s, CITY, 'sef');
    expect(r.error).toBeUndefined();
    expect(r.state.depots[CITY].staff?.sef).toBe(1);
    expect(hireDepotStaff(r.state, CITY, 'sef').error).toBe('var');
    const pay = roleSalary(r.state, 'sef');
    const f = fireDepotStaff(r.state, CITY, 'sef');
    expect(f.error).toBeUndefined();
    expect(f.state.depots[CITY].staff?.sef).toBe(0);
    expect(f.state.cash).toBe(r.state.cash - pay);
    expect(fireDepotStaff({ ...r.state, cash: 0 }, CITY, 'sef').error).toBe('nakit');
    expect(fireDepotStaff(s, CITY, 'operator').error).toBe('yok');
  });

  it('liman ardiyesine personel alınmaz', () => {
    const s = startGame(createInitialState(3), 'Test', '#fff', CITY).state;
    expect(hireDepotStaff(s, CITY, 'guvenlik').error).toBe('yok');
    expect(buySoftware({ ...s, cash: 1e9 }, CITY, 'bulut').error).toBe('yok');
  });

  it('maaşlar aylık giderlerde görünür ve ay sonunda kesilir', () => {
    const base = withDepot();
    let staffed = hireDepotStaff(base, CITY, 'operator').state;
    staffed = hireDepotStaff(staffed, CITY, 'operator').state;
    expect(monthlyCosts(staffed).some((r) => r.label.includes('depo personeli (2 kişi)'))).toBe(true);
    const a = advance(base, MONTH_DAYS * DAY).state;
    const b = advance(staffed, MONTH_DAYS * DAY).state;
    const row = monthlyCosts(b).find((r) => r.label.includes('depo personeli'))!;
    expect(row.amount).toBeCloseTo(2 * roleSalary(b, 'operator'), -3);
    expect(a.cash - b.cash).toBe(row.amount);
  });

  it('operatör kapasiteyi, güvenlikçi hırsızlığı, muhasebeci sayım farkını etkiler', () => {
    let s = withDepot();
    const cap = depotCapacity(s, CITY);
    const theft = theftRisk(s.depots[CITY], s.clock);
    expect(countLossRisk(s.depots[CITY], s.clock)).toBeGreaterThan(0);
    s = hireDepotStaff(s, CITY, 'operator').state;
    s = hireDepotStaff(s, CITY, 'operator').state;
    s = hireDepotStaff(s, CITY, 'guvenlik').state;
    s = hireDepotStaff(s, CITY, 'muhasebe').state;
    expect(depotCapacity(s, CITY)).toBe(Math.round(cap * 1.2));
    expect(theftRisk(s.depots[CITY], s.clock)).toBeCloseTo(theft * 0.6);
    expect(countLossRisk(s.depots[CITY], s.clock)).toBe(0);
    expect(monthlyCosts(s).some((r) => r.label.includes('fatura hataları') && r.amount < 0)).toBe(true);
    expect(depotEconomy(s, CITY).cost).toBeGreaterThan(0);
  });

  it('şef ve yazılım depoya inen malın değerini bir kez artırır', () => {
    let s = withDepot();
    s = hireDepotStaff(s, CITY, 'sef').state;
    s.depots[CITY].software = { vendor: 'stokpilot', readyAt: 0 };
    s = advance(s, DAY).state; // intakeAt işaretlenir
    s.depots[CITY].items.push({ id: 'x1', productId: 'findik', volume: 'Komple tır', cost: 1_000_000, value: 1_000_000, arrivedAt: s.clock + 1, pi: s.priceIndex });
    s = advance(s, DAY).state;
    expect(s.depots[CITY].items.find((x) => x.id === 'x1')?.value).toBe(1_050_000);
    s = advance(s, 3 * DAY).state;
    expect(s.depots[CITY].items.find((x) => x.id === 'x1')?.value).toBe(1_050_000);
  });

  it('kira bitince personel ve yazılım kalkar', () => {
    let s = hireDepotStaff(withDepot(), CITY, 'sef').state;
    s = buySoftware(s, CITY, 'bulut').state;
    s = endLease(s, CITY).state;
    expect(monthlyCosts(s).some((r) => r.label.includes('depo personeli'))).toBe(false);
    s = advance(s, DAY).state;
    expect(s.depots[CITY].staff).toBeUndefined();
    expect(s.depots[CITY].software).toBeUndefined();
  });
});

describe('Depo yazılımı', () => {
  it('kurulum: peşin ödenir, kurulum günleri bitince çalışır ve kapasite artar', () => {
    const s = withDepot();
    const q = softwareQuote(s, CITY, 'stokpilot')!;
    const r = buySoftware(s, CITY, 'stokpilot');
    expect(r.error).toBeUndefined();
    expect(r.state.cash).toBe(s.cash - q.price);
    expect(softwareWorking(r.state.depots[CITY], r.state.clock)).toBe(false);
    expect(buySoftware(r.state, CITY, 'stokpilot').error).toBe('var');
    const later = advance(r.state, q.days * DAY).state;
    expect(softwareWorking(later.depots[CITY], later.clock) || later.depots[CITY].software?.crashed).toBeTruthy();
    if (softwareWorking(later.depots[CITY], later.clock)) expect(depotCapacity(later, CITY)).toBe(Math.round(20 * 1.05));
    expect(monthlyCosts(later).some((x) => x.label.includes('StokPilot'))).toBe(true);
  });

  it('firma değiştirme veri taşıma ücreti ve ek gün ister', () => {
    const s = buySoftware(withDepot(), CITY, 'bulut').state;
    const q = softwareQuote(s, CITY, 'rafli')!;
    expect(q.switching).toBe(true);
    expect(q.days).toBe(VENDOR_BY_ID.rafli.setupDays + MIGRATION.days);
    const plain = px(s, VENDOR_BY_ID.rafli.upfront) * (q.campaign ? 0.6 : 1);
    expect(q.price).toBe(Math.round((plain + px(s, MIGRATION.fee)) / 100) * 100);
    const r = buySoftware(s, CITY, 'rafli');
    expect(r.state.depots[CITY].software?.vendor).toBe('rafli');
  });

  it('kampanya ayında peşin ödeme %40 indirimli', () => {
    const s = withDepot();
    let m = 0;
    while (!vendorCampaign(m * MONTH_DAYS * DAY, 'anadolu')) m++;
    const t = { ...s, clock: m * MONTH_DAYS * DAY };
    const q = softwareQuote(t, CITY, 'anadolu')!;
    expect(q.campaign).toBe(true);
    expect(q.price).toBe(Math.round((px(t, VENDOR_BY_ID.anadolu.upfront) * 0.6) / 100) * 100);
  });

  it('aylık abonelik ay sonunda kesilir', () => {
    const base = withDepot();
    const sub = { ...base, depots: { ...base.depots, [CITY]: { ...base.depots[CITY], software: { vendor: 'stokpilot', readyAt: 0 } } } };
    const a = advance(base, MONTH_DAYS * DAY).state;
    const b = advance(sub, MONTH_DAYS * DAY).state;
    expect(a.cash - b.cash).toBe(px(b, VENDOR_BY_ID.stokpilot.monthly));
  });

  it('sık çöken yazılım zamanla çöker ve karar kartı açılır', () => {
    let s = withDepot();
    s.depots[CITY].software = { vendor: 'bulut', readyAt: 0 };
    let seen = false;
    for (let i = 0; i < 720 && !seen; i++) {
      s = advance(s, DAY).state;
      seen = s.decisions.some((d) => d.kind === 'yazilim' && d.city === CITY);
    }
    expect(seen).toBe(true);
    expect(negoBlocked(s.depots[CITY], s.clock)).toBe(true);
  });
});

describe('Yazılım çökmesi kararı', () => {
  it('çökükken etkiler durur ve pazarlık kapanır', () => {
    const s = crashed('rafli');
    expect(softwareWorking(s.depots[CITY], s.clock)).toBe(false);
    expect(negoBlocked(s.depots[CITY], s.clock)).toBe(true);
    expect(depotCapacity(s, CITY)).toBe(20);
  });

  it('Mühürle hemen düzelir', () => {
    const s = { ...crashed('rafli'), muhur: 10 };
    const r = fixSoftware(s, CITY, 'muhur');
    expect(r.error).toBeUndefined();
    expect(r.state.muhur).toBe(7);
    expect(r.state.decisions.some((d) => d.kind === 'yazilim')).toBe(false);
    expect(softwareWorking(r.state.depots[CITY], r.state.clock)).toBe(true);
    expect(fixSoftware({ ...s, muhur: 0 }, CITY, 'muhur').error).toBe('muhur');
  });

  it('acil ekip nakitle düzeltir; acil desteği olmayan firmada seçenek yok', () => {
    const s = crashed('rafli');
    const r = fixSoftware(s, CITY, 'acil');
    expect(r.error).toBeUndefined();
    expect(r.state.cash).toBe(s.cash - px(s, VENDOR_BY_ID.rafli.urgentFix!));
    expect(fixSoftware({ ...s, cash: 0 }, CITY, 'acil').error).toBe('nakit');
    expect(fixSoftware(crashed('bulut'), CITY, 'acil').error).toBe('yok');
  });

  it('desteği beklemek ücretsiz, destek süresi sonunda düzelir', () => {
    const s = crashed('rafli');
    const r = fixSoftware(s, CITY, 'bekle');
    expect(r.state.cash).toBe(s.cash);
    expect(r.state.depots[CITY].software?.downUntil).toBe(s.clock + VENDOR_BY_ID.rafli.supportDays * DAY);
    expect(negoBlocked(r.state.depots[CITY], r.state.clock)).toBe(true);
    const later = advance(r.state, VENDOR_BY_ID.rafli.supportDays * DAY).state;
    expect(later.depots[CITY].software?.downUntil).toBeUndefined();
  });

  it('karar verilmezse varsayılan: desteği bekle', () => {
    const s = crashed('rafli');
    const later = advance(s, 2 * DAY).state;
    expect(later.decisions.some((d) => d.id === 'kx')).toBe(false);
    expect(later.depots[CITY].software?.crashed).toBeFalsy();
    expect(later.depots[CITY].software?.downUntil).toBe(s.clock + VENDOR_BY_ID.rafli.supportDays * DAY);
  });

  it('genel karar yolu (decide) Mühür yoksa ücretsiz beklemeye düşer', () => {
    const s = { ...crashed('rafli'), muhur: 0 };
    const r = decide(s, 'kx', 'muhur');
    expect(r.state.muhur).toBe(0);
    expect(r.state.depots[CITY].software?.downUntil).toBeGreaterThan(s.clock);
  });
});
