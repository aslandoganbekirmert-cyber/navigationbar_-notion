import { describe, expect, it } from '@jest/globals';

import { CITIES } from '../data/cities';
import { ROUTES } from '../data/routes';
import { LAND } from '../data/world';
import type { LonLat } from '../types';

function inside([x, y]: LonLat, r: LonLat[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i];
    const [xj, yj] = r[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Haritada kapalı görünen dar geçitler: Süveyş Kanalı ve Türk boğazları. */
const CANALS: [number, number, number, number][] = [
  [31.9, 29.7, 33, 31.6],
  [26, 39.7, 29.3, 41.3],
];
const inCanal = ([x, y]: LonLat) => CANALS.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
const near = (p: LonLat, q: LonLat, d: number) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d;

describe('deniz rotaları', () => {
  for (const r of ROUTES.filter((x) => x.mode === 'gemi' || x.mode === 'roro')) {
    it(`${r.id} karadan geçmez`, () => {
      const start = CITIES[r.from].pos;
      const n = r.path.length;
      // İç kentlerden (ör. Denizli) limana kadar olan bacak kara yoludur; başta ya da sonda olabilir.
      const first = near(start, r.path[1], 1.5) ? 1 : 2;
      const last = near(CITIES[r.to].pos, r.path[n - 2], 1.5) ? n - 1 : n - 2;
      const end = r.path[last];
      const bad: string[] = [];
      for (let i = first; i <= last; i++) {
        const [a, b] = [r.path[i - 1], r.path[i]];
        for (let t = 0; t <= 1; t += 0.05) {
          const p: LonLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          if (near(p, r.path[first - 1], 1.3) || near(p, end, 1.3) || inCanal(p)) continue;
          if (LAND.some((ring) => inside(p, ring))) bad.push(p.map((v) => v.toFixed(1)).join(','));
        }
      }
      expect(bad).toEqual([]);
    });
  }
});
