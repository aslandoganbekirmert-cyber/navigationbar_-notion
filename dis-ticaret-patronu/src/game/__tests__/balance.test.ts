import { describe, expect, it } from '@jest/globals';

import { DAY, advance, buyOffer, createInitialState, decide, defaultChoice, defaultOptions, quote, sellStock, slots, startGame } from '../engine';

/** Basit bir oyuncu: kârlı görünen teklifi alır, depoya ineni toptan satar. Ekonomi bunu batırmamalı. */
function play(province: string, days: number) {
  let s = startGame(createInitialState(99), 'Bot', '#fff', province).state;
  for (let d = 0; d < days; d++) {
    s = advance(s, DAY).state;
    for (const dc of [...s.decisions]) s = decide(s, dc.id, defaultChoice[dc.kind]).state;
    for (const [city, dep] of Object.entries(s.depots)) for (const it of [...dep.items]) s = sellStock(s, city, it.id).state;
    const ranked = s.offers
      .map((o) => ({ o, q: quote(s, o, defaultOptions(o)) }))
      .filter((x) => x.q.profit > 0)
      .sort((a, b) => b.q.profit / b.q.total - a.q.profit / a.q.total);
    for (const { o, q } of ranked) {
      if (s.shipments.length >= slots(s)) break;
      if (q.total > s.cash * 0.6) continue;
      const r = buyOffer(s, o.id);
      if (!r.error) s = r.state;
    }
  }
  return s;
}

describe('ekonomi dengesi', () => {
  for (const p of ['istanbul', 'mersin', 'van']) {
    it(`${p}: kârlı görünen işler bir yılda gerçekten kâr getirir`, () => {
      const s = play(p, 360);
      expect(s.stats.profit).toBeGreaterThan(0);
      expect(s.cash).toBeGreaterThan(600_000);
    });
  }
});
