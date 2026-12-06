const topo = require('topojson-client');
const fs = require('fs');
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const TOL = +process.argv[2] || 0.08;
const BOX = [-135, -50, 165, 80];
function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function dpRing(r) {
  let far = 1, fd = 0;
  for (let i = 1; i < r.length; i++) { const d = Math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]); if (d > fd) { fd = d; far = i; } }
  return [...dp(r.slice(0, far + 1), TOL).slice(0, -1), ...dp(r.slice(far), TOL)];
}
const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s / 2); };
const inBox = (r) => r.some(([x, y]) => x >= BOX[0] && x <= BOX[2] && y >= BOX[1] && y <= BOX[3]);
const R = (p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];
function rings(geom, minArea) {
  const out = [];
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  for (const poly of polys) for (const ring of poly) { if (!inBox(ring) || area(ring) < minArea) continue; const s = dpRing(ring).map(R); if (s.length >= 4) out.push(s); }
  return out;
}
const land = rings(topo.merge(w, w.objects.countries.geometries), 0.15);
const tr = rings(topo.feature(w, w.objects.countries.geometries.find((g) => g.id === '792')).geometry, 0.05);
const mesh = topo.mesh(w, w.objects.countries, (a, b) => a !== b);
const borders = mesh.coordinates.filter(inBox).map((l) => dp(l, TOL).map(R)).filter((l) => l.length >= 2);
const enc = (arr) => JSON.stringify(arr);
const ts = `import type { LonLat } from '../types';

// Natural Earth 1:50m (kamu malı), world-atlas@2 paketinden sadeleştirildi. Üretici: scripts/harita-verisi.js
/** Kara kütleleri. */
export const LAND: LonLat[][] = ${enc(land)};

/** Ülke sınırları (kara içi çizgiler). */
export const BORDERS: LonLat[][] = ${enc(borders)};

/** Türkiye sınırı (vurgulanır). */
export const TURKEY: LonLat[][] = ${enc(tr)};
`;
fs.writeFileSync(process.argv[3] || 'world.ts', ts);
console.log('land', land.length, land.reduce((a, r) => a + r.length, 0), 'borders', borders.length, 'tr', tr.length, 'bytes', ts.length);
