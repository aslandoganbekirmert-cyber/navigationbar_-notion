/**
 * Ofis sahnesi (docs/prototip-kaynak/ciz.js: ofis): tek noktalı perspektif oda, kademe 1–4,
 * DECOR (company.ts) öğeleri küçük nesneler olarak. Gece, yazı yok. En/boy ≈ 2.2:1.
 */
import { memo, useMemo } from 'react';
import Svg from 'react-native-svg';

import { f, hash, Ink, ton, useArtId, type Pt } from './kit';

const ALTIN = '#e2b65c';
const S = 1.75;
const P = (x: number, y: number, dd: number): Pt => {
  const k = 1 + (S - 1) * dd;
  return [400 + (x - 400) * k, 150 + (y - 150) * k];
};
const dM = (dd: number) => {
  const k = 1 + (S - 1) * dd;
  return `matrix(${f(k)} 0 0 ${f(k)} ${f(400 - 400 * k)} ${f(150 - 150 * k)})`;
};

interface Pal {
  duvar: string;
  yan: string;
  tavan: string;
  zemin: string;
  zemin2: string;
}
const PALS: Pal[] = [
  { duvar: '#C2B79E', yan: '#A99E86', tavan: '#CFC7B2', zemin: '#6E5A42', zemin2: '#5C4A35' },
  { duvar: '#D3D8DE', yan: '#BCC2CA', tavan: '#E2E5E9', zemin: '#6F7682', zemin2: '#636A75' },
  { duvar: '#3a2a20', yan: '#2f221a', tavan: '#d8d0c2', zemin: '#5e3f27', zemin2: '#4f3420' },
  { duvar: '#121a27', yan: '#0e1520', tavan: '#0b111b', zemin: '#1a2230', zemin2: '#151c28' },
];

const DUNYA = [
  '    ########       ###       ########             ',
  ' ##############   ####   ###################  ##  ',
  '  #############     #   #####################     ',
  '   ##########         ########################    ',
  '    ########          #########################   ',
  '     ######          ####### #################    ',
  '      #####          #######  ##########  ##      ',
  '       ####           #####    #######    #       ',
  '        ###            #####    ###      ##       ',
  '         ####          ######    #       ###      ',
  '          #####         #####           #  #      ',
  '          ######        ####                      ',
  '           #####         ###             ####     ',
  '           ####          ##             ######    ',
  '            ###                          ####     ',
  '            ##                                    ',
];

function build(k: Ink, lv: number, ac: Set<string>) {
  const pal = PALS[lv - 1];
  const pl = (a: Pt[], fill: string, o: Record<string, unknown> = {}) => k.poly(a, fill, o);
  const dG = (dd: number, inner: () => void) => k.g({ transform: dM(dd) }, inner);
  const kutu = (x1: number, x2: number, yT: number, yB: number, d1: number, d2: number, cc: string, o: { yan?: string; ust?: string; on?: string } = {}) => {
    if (x2 < 400) pl([P(x2, yT, d1), P(x2, yT, d2), P(x2, yB, d2), P(x2, yB, d1)], o.yan || ton(cc, -0.35));
    if (x1 > 400) pl([P(x1, yT, d1), P(x1, yT, d2), P(x1, yB, d2), P(x1, yB, d1)], o.yan || ton(cc, -0.35));
    if (yT > 150) pl([P(x1, yT, d1), P(x2, yT, d1), P(x2, yT, d2), P(x1, yT, d2)], o.ust || ton(cc, 0.18));
    pl([P(x1, yT, d2), P(x2, yT, d2), P(x2, yB, d2), P(x1, yB, d2)], o.on || cc);
  };

  k.lg('night', [
    [0, '#060E1C'],
    [0.7, '#14284A'],
    [1, '#2A3F66'],
  ]);
  k.lg('gok3', [
    [0, '#0A1430'],
    [0.5, '#24285A'],
    [0.78, '#6A3F5E'],
    [1, '#B8704E'],
  ]);
  k.lg('su', [
    [0, '#6A4A52'],
    [0.2, '#1E3354'],
    [1, '#0A1628'],
  ]);
  k.lg('ahs', [
    [0, '#7a5232'],
    [0.5, '#5a3a22'],
    [1, '#3e2716'],
  ], 1, 0);
  k.rg('par', [
    [0, '#4FC3FF', 0.5],
    [1, '#4FC3FF', 0],
  ]);
  k.rg('lamba', [
    [0, '#ffe6a8', 0.55],
    [1, '#ffe6a8', 0],
  ]);
  k.lg('ekran', [
    [0, '#0c2340'],
    [1, '#081629'],
  ]);
  k.lg('deri', [
    [0, '#4a2b1c'],
    [1, '#22130b'],
  ]);
  k.lg('mon', [
    [0, '#1d4a7a'],
    [1, '#0e2742'],
  ]);

  /* ----- oda ----- */
  pl([P(170, 40, 0), P(630, 40, 0), P(630, 40, 1), P(170, 40, 1)], pal.tavan);
  pl([P(170, 40, 0), P(170, 290, 0), P(170, 290, 1), P(170, 40, 1)], pal.yan);
  pl([P(630, 40, 0), P(630, 290, 0), P(630, 290, 1), P(630, 40, 1)], ton(pal.yan, -0.06));
  pl([P(170, 290, 0), P(630, 290, 0), P(630, 290, 1), P(170, 290, 1)], pal.zemin);
  k.rect(170, 40, 460, 250, pal.duvar);
  /* süpürgelik */
  if (lv < 4) k.rect(170, 282, 460, 8, ton(pal.duvar, -0.35));

  /* zemin dokusu: tek path */
  {
    let d = '';
    const n = lv === 1 ? 10 : lv === 4 ? 12 : 18;
    const yb = P(0, 290, 1)[1];
    for (let i = 0; i <= n; i++) d += `M${f(P(170 + (i * 460) / n, 290, 0)[0])} 290L${f(P(170 + (i * 460) / n, 290, 1)[0])} ${f(yb)}`;
    if (lv === 1 || lv === 3)
      for (const dd of [0.12, 0.27, 0.45, 0.66, 0.9]) d += `M${f(P(170, 290, dd)[0])} ${f(P(170, 290, dd)[1])}L${f(P(630, 290, dd)[0])} ${f(P(630, 290, dd)[1])}`;
    k.line(d, pal.zemin2, lv === 4 ? 0.8 : 1.2);
  }
  /* tavan ışıkları */
  if (lv === 1) {
    pl([P(330, 40, 0.45), P(470, 40, 0.45), P(470, 40, 0.5), P(330, 40, 0.5)], '#fbfdf2');
  } else {
    const xs = lv === 4 ? [220, 360, 500] : [260, 480];
    const w = lv === 4 ? 80 : 60;
    for (const dd of lv === 4 ? [0.15, 0.4, 0.65, 0.9] : [0.25, 0.65])
      for (const x of xs) pl([P(x, 40, dd), P(x + w, 40, dd), P(x + w, 40, dd + 0.05), P(x, 40, dd + 0.05)], lv === 4 ? '#7fc4ff' : '#fffaf0', { opacity: lv === 4 ? 0.55 : 1 });
  }

  /* ----- duvar dekoru (arkada) ----- */
  if (ac.has('kitap')) {
    const [d1, d2] = lv === 2 ? [0.6, 0.9] : [0.08, 0.38];
    pl([P(170, 70, d1), P(170, 70, d2), P(170, 290, d2), P(170, 290, d1)], '#4a2e1c');
    const cols = ['#7a2e2a', '#2f4a6e', '#3e6a4a', '#b8893a', '#5a4a3a'];
    const byCol: string[] = cols.map(() => '');
    let shelf = '';
    for (let r = 0; r < 5; r++) {
      const y = 84 + r * 40;
      const q = [P(170, y + 30, d1 + 0.01), P(170, y + 30, d2 - 0.01), P(170, y + 34, d2 - 0.01), P(170, y + 34, d1 + 0.01)];
      shelf += 'M' + q.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
      for (let i = 0; i < 9; i++) {
        const a1 = d1 + 0.02 + i * ((d2 - d1 - 0.04) / 9),
          a2 = a1 + ((d2 - d1 - 0.04) / 9) * 0.75;
        const hh = 18 + ((i * 7 + r * 3) % 10);
        const b = [P(170, y + 30 - hh, a1), P(170, y + 30 - hh, a2), P(170, y + 30, a2), P(170, y + 30, a1)];
        byCol[(i + r) % 5] += 'M' + b.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
      }
    }
    k.path(shelf, '#2b1a10');
    byCol.forEach((d, i) => k.path(d, cols[i]));
  }
  if (ac.has('tablo')) {
    const q = (y: number, dd: number) => P(630, y, dd);
    pl([q(96, 0.14), q(96, 0.42), q(196, 0.42), q(196, 0.14)], '#b8893a');
    pl([q(104, 0.16), q(104, 0.4), q(188, 0.4), q(188, 0.16)], '#2a3e5a');
    pl([q(150, 0.16), q(150, 0.4), q(188, 0.4), q(188, 0.16)], '#1f3348');
    pl([q(104, 0.16), q(104, 0.4), q(130, 0.4), q(130, 0.16)], '#c98a52', { opacity: 0.55 });
    pl([q(150, 0.22), q(146, 0.34), q(158, 0.33), q(160, 0.23)], '#3a2416');
    pl([q(112, 0.27), q(146, 0.27), q(146, 0.25)], '#efe3c6');
    pl([q(118, 0.3), q(146, 0.31), q(146, 0.29)], '#efe3c6');
    pl([P(630, 92, 0.25), P(630, 92, 0.31), P(630, 94, 0.31), P(630, 94, 0.25)], '#ffe6a8');
  }

  /* ----- kademe sahneleri ----- */
  if (lv === 1) tier1(k, pl, kutu, dG);
  if (lv === 2) tier2(k, pl, kutu, dG);
  if (lv === 3) tier3(k, pl, kutu, dG, ac);
  if (lv === 4) tier4(k, pl, kutu, dG, ac);

  /* tabela (kademe 3 masada, 4 üst tabelada çizilir) */
  if (ac.has('tabela') && lv <= 2) {
    const [x, y, w] = lv === 1 ? [470, 160, 84] : [492, 158, 96];
    k.rect(x, y, w, 18, '#1c120b', { rx: 2 });
    k.rect(x + 2, y + 2, w - 4, 14, ALTIN, { rx: 1.5 });
    k.rect(x + 10, y + 7, w - 20, 1.6, '#6b4a16');
    k.rect(x + 18, y + 11, w - 36, 1.2, '#6b4a16');
  }

  /* ----- ön plan dekoru ----- */
  if (ac.has('hali') && lv !== 3) {
    const [a, b] = lv === 4 ? [0.7, 0.98] : [0.58, 0.98];
    pl([P(260, 290, a), P(540, 290, a), P(540, 290, b), P(260, 290, b)], '#7a1f22', { opacity: 0.95 });
    pl([P(270, 290, a + 0.03), P(530, 290, a + 0.03), P(530, 290, b - 0.03), P(270, 290, b - 0.03)], 'none', { stroke: '#d9b36a', strokeWidth: 3 });
    const m = (a + b) / 2;
    pl([P(400, 290, a + 0.07), P(450, 290, m), P(400, 290, b - 0.07), P(350, 290, m)], '#d9b36a', { opacity: 0.8 });
  }
  if (ac.has('maket') && lv !== 3) {
    const [x1, x2, yT, d1, d2] = lv === 1 ? [176, 224, 200, 0.6, 0.72] : lv === 2 ? [372, 428, 196, 0.08, 0.18] : [556, 612, 236, 0.84, 0.94];
    vitrin(k, kutu, pl, dG, x1, x2, yT, d1, d2);
  }
  if (ac.has('koltuk') && lv !== 3) {
    const d = lv === 4 ? 0.86 : 0.8;
    armchair(k, dG, 196, d);
    armchair(k, dG, 566, d);
  }
  if (ac.has('bitki')) {
    const x = lv === 2 ? 180 : lv === 4 ? 174 : lv === 3 ? 196 : 184;
    const dd = lv === 3 ? 0.08 : lv === 1 ? 0.3 : 0.05;
    dG(dd, () => {
      k.path(`M${x} 250 H${x + 26} L${x + 23} 290 H${x + 3} Z`, '#6a4a32');
      k.rect(x + 11, 222, 3, 30, '#5a4030');
      k.dots([[x + 13, 214, 24]], '#3e5e30');
      k.dots([
        [x, 226, 15],
        [x + 26, 202, 14],
      ], '#5a7a44');
      k.dots([[x + 8, 196, 10]], '#4a6a3a');
    });
  }
  /* ön plan karartma (gece) */
  if (lv !== 4) pl([P(170, 290, 0.05), P(630, 290, 0.05), P(630, 290, 1), P(170, 290, 1)], '#000', { opacity: 0.1 });
  k.lg('vign', [
    [0, '#060C16', 0],
    [0.6, '#060C16', 0],
    [1, '#060C16', 0.45],
  ]);
  k.rect(0, 30, 800, 364, k.u('vign'));
}

type PL = (a: Pt[], fill: string, o?: Record<string, unknown>) => void;
type KUTU = (x1: number, x2: number, yT: number, yB: number, d1: number, d2: number, cc: string, o?: { yan?: string; ust?: string; on?: string }) => void;
type DG = (dd: number, inner: () => void) => void;

function vitrin(k: Ink, kutu: KUTU, pl: PL, dG: DG, x1: number, x2: number, yT: number, d1: number, d2: number) {
  const h = 290 - yT;
  const base = yT + h * 0.55;
  kutu(x1, x2, base, 290, d1, d2, '#2b1a10');
  kutu(x1, x2, yT, base, d1, d2, '#9fc6e8', { on: '#bcd8ef', ust: '#d8e9f6' });
  pl([P(x1, yT, d2), P(x2, yT, d2), P(x2, base, d2), P(x1, base, d2)], '#0E1A2E', { opacity: 0.55 });
  const w = x2 - x1;
  const sy = base - 6;
  dG(d1 + (d2 - d1) * 0.5, () => {
    k.path(`M${x1 + w * 0.1} ${sy - 6} H${x2 - w * 0.1} L${x2 - w * 0.18} ${sy + 2} H${x1 + w * 0.18} Z`, '#1E3555');
    k.rect(x1 + w * 0.2, sy - 14, w * 0.12, 8, '#e9edf2');
    k.rects([[x1 + w * 0.36, sy - 12, w * 0.12, 6]], '#a3492a');
    k.rects([[x1 + w * 0.5, sy - 12, w * 0.12, 6]], '#2f5d8a');
    k.rects([[x1 + w * 0.64, sy - 12, w * 0.12, 6]], '#c29a45');
  });
  pl([P(x1, yT, d2), P(x2, yT, d2), P(x2, base, d2), P(x1, base, d2)], '#ffffff', { opacity: 0.1 });
}

/** Deri misafir koltuğu (önden), x merkez, zemin 290. */
function armchair(k: Ink, dG: DG, x: number, dd: number) {
  dG(dd, () => {
    k.path(`M${x - 30} 290 V246 Q${x - 30} 222 ${x - 10} 220 H${x + 10} Q${x + 30} 222 ${x + 30} 246 V290 Z`, k.u('deri'));
    k.path(`M${x - 22} 270 Q${x} 262 ${x + 22} 270 V282 H${x - 22} Z`, '#5a3826');
    k.rect(x - 36, 252, 12, 34, '#3a2418', { rx: 5 });
    k.rect(x + 24, 252, 12, 34, '#3a2418', { rx: 5 });
    k.line(`M${x - 14} 232 H${x + 14}`, '#0f0805', 1, { opacity: 0.5 });
    k.rects([
      [x - 32, 286, 4, 4],
      [x + 28, 286, 4, 4],
    ], '#14100c');
  });
}

/** Gece şehir manzaralı pencere. */
function cityWindow(k: Ink, x: number, y: number, w: number, h: number, seed: number, frame: string) {
  k.rect(x, y, w, h, k.u('night'));
  k.dots(Array.from({ length: 6 }, (_, i) => [x + hash(i + seed) * w, y + hash(i * 3 + seed) * h * 0.35, 0.7] as const), '#fff', { opacity: 0.6 });
  let bld = '';
  const lit: [number, number, number, number][] = [];
  let bx = x;
  let i = 0;
  while (bx < x + w) {
    const bw = Math.min(14 + hash(i + seed) * 18, x + w - bx);
    const bh = h * (0.3 + hash(i * 7 + seed) * 0.5);
    bld += `M${f(bx)} ${y + h}V${f(y + h - bh)}h${f(bw)}V${y + h}Z`;
    for (let yy = y + h - bh + 5; yy < y + h - 4; yy += 7)
      for (let xx = bx + 3; xx < bx + bw - 3; xx += 5) if (hash(xx * 1.3 + yy * 0.7 + seed) > 0.62) lit.push([xx, yy, 2, 2.5]);
    bx += bw + 1;
    i++;
  }
  k.path(bld, '#13233A');
  k.rects(lit, '#F2CE7C', { opacity: 0.85 });
  k.rect(x - 4, y - 4, w + 8, h + 8, 'none', { stroke: frame, strokeWidth: 8 });
}

/** Masa + monitör (+ isteğe bağlı oturan kişi). */
function deskSet(k: Ink, kutu: KUTU, dG: DG, x1: number, x2: number, dd: number, top: string, kisi?: { ten: string; sac: string; giysi: string }) {
  const mx = (x1 + x2) / 2;
  /* sandalye arkalığı */
  dG(dd - 0.04, () => {
    k.rect(mx - 14, 200, 30, 34, '#232a34', { rx: 5 });
    if (kisi) {
      k.path(`M${mx - 4} 236 Q${mx - 2} 210 ${mx + 16} 208 Q${mx + 34} 210 ${mx + 36} 236 Z`, kisi.giysi);
      k.rect(mx + 12, 200, 8, 9, ton(kisi.ten, -0.15));
      k.ellipse(mx + 16, 194, 10, 11.5, kisi.ten);
      k.path(`M${mx + 5} 192 Q${mx + 6} 181 ${mx + 16} 181 Q${mx + 27} 181 ${mx + 27} 192 Q${mx + 21} 186 ${mx + 5} 192Z`, kisi.sac);
    }
  });
  kutu(x1, x2, 224, 290, dd, dd + 0.12, top, { ust: ton(top, 0.2), yan: ton(top, -0.25) });
  dG(dd + 0.03, () => {
    k.rect(mx - 52, 192, 44, 28, '#1a1f27', { rx: 2 });
    k.rect(mx - 50, 194, 40, 24, k.u('mon'));
    k.rect(mx - 46, 199, 22, 2, '#4FC3FF', { opacity: 0.7 });
    k.rect(mx - 46, 205, 30, 2, '#5BE3A0', { opacity: 0.6 });
    k.rect(mx - 33, 220, 6, 5, '#1a1f27');
    k.rect(mx + 30, 214, 30, 10, '#e6e9ee', { rx: 1 });
    k.rect(mx + 6, 218, 16, 5, '#1e1e1e', { rx: 2 });
  });
}

function tier1(k: Ink, pl: PL, kutu: KUTU, dG: DG) {
  cityWindow(k, 204, 82, 128, 112, 3, '#efe8d6');
  k.rect(266, 82, 4, 112, '#efe8d6');
  k.rect(204, 136, 128, 4, '#efe8d6');
  /* perde */
  k.path('M194 74 H214 Q208 140 216 204 H194 Z', '#8a3a2c', { opacity: 0.9 });
  /* duvar saati */
  k.circle(402, 82, 15, '#2b2f36');
  k.circle(402, 82, 12, '#f4efe2');
  k.line('M402 82V74M402 82L408 85', '#2b2f36', 1.6, { strokeLinecap: 'round' });
  /* harita afişi */
  k.rect(358, 106, 92, 58, '#b8893a');
  k.rect(361, 109, 86, 52, '#e6dcc6');
  k.path('M368 122 q8-6 16 0 t8 8-8 10-12-6z M396 118 q10-4 20 2 l-2 14-10 4-8-8z M424 124 q8 0 12 6 l-4 10-8-4z', '#8fa88a');
  k.line('M378 132 Q404 112 430 130', '#b83a30', 1.2, { strokeDasharray: '3 2' });
  /* takvim (yazısız) */
  k.rect(470, 80, 56, 70, '#f7f3e8');
  k.rect(470, 80, 56, 14, '#b8322a');
  const cells: [number, number, number, number][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) cells.push([474 + j * 8.5, 99 + i * 11, 6, 7]);
  k.rects(cells, '#d9d2bf');
  /* dosya dolabı */
  kutu(560, 615, 170, 290, 0.02, 0.2, '#7d847c');
  for (const y of [196, 228, 260]) {
    pl([P(566, y, 0.2), P(609, y, 0.2), P(609, y + 2, 0.2), P(566, y + 2, 0.2)], '#4c5149');
    pl([P(580, y + 8, 0.2), P(595, y + 8, 0.2), P(595, y + 11, 0.2), P(580, y + 11, 0.2)], '#c9cdc4');
  }
  /* dolap üstü klasörler */
  dG(0.1, () => {
    k.rects([
      [566, 152, 8, 18],
      [576, 156, 8, 14],
    ], '#2f5d8a');
    k.rects([[586, 154, 8, 16]], '#b8322a');
  });
  /* iki masa */
  deskSet(k, kutu, dG, 222, 362, 0.42, '#8a6a4a', { ten: '#d9a77f', sac: '#3a2418', giysi: '#2f4a6e' });
  deskSet(k, kutu, dG, 422, 552, 0.42, '#8a6a4a');
  /* masa lambası */
  dG(0.46, () => {
    k.circle(520, 206, 26, k.u('lamba'));
    k.rect(518, 208, 4, 16, '#2b2f36');
    k.path('M508 208 L532 208 L526 196 L514 196Z', '#3a6a5a');
  });
  /* telefon */
  dG(0.47, () => {
    k.rect(300, 214, 20, 9, '#1e1e1e', { rx: 3 });
    k.rect(296, 212, 28, 4, '#2a2a2a', { rx: 2 });
  });
}

function tier2(k: Ink, pl: PL, kutu: KUTU, dG: DG) {
  /* geniş pencere: gece şehir */
  cityWindow(k, 196, 70, 250, 140, 8, '#b4bcc6');
  k.rects([
    [258, 70, 4, 140],
    [320, 70, 4, 140],
    [382, 70, 4, 140],
  ], '#b4bcc6');
  /* firma logosu paneli (yazısız) */
  k.rect(476, 84, 128, 66, '#0E1A2E');
  k.circle(512, 117, 16, 'none', { stroke: ALTIN, strokeWidth: 3 });
  k.path('M504 117 L512 107 L520 117 L512 127 Z', '#4FC3FF');
  k.rects([
    [536, 108, 56, 5],
    [536, 120, 40, 3],
  ], '#c9d6e6', { opacity: 0.8 });
  k.rect(476, 146, 128, 4, ALTIN);
  /* beyaz tahta */
  pl([P(170, 90, 0.25), P(170, 90, 0.55), P(170, 190, 0.55), P(170, 190, 0.25)], '#f4f4f4', { stroke: '#aab2bc', strokeWidth: 2 });
  const a = P(170, 160, 0.3),
    b = P(170, 110, 0.4),
    c = P(170, 130, 0.5);
  k.line(`M${f(a[0])} ${f(a[1])} Q${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])}`, '#2f6fd6', 2, { strokeDasharray: '5 4' });
  deskSet(k, kutu, dG, 214, 344, 0.22, '#cfd4db', { ten: '#d9a77f', sac: '#3a2418', giysi: '#2f4a6e' });
  deskSet(k, kutu, dG, 456, 586, 0.22, '#cfd4db', { ten: '#c48d65', sac: '#1a1410', giysi: '#7a2e3a' });
  /* ön sıra masalar */
  deskSet(k, kutu, dG, 200, 330, 0.62, '#cfd4db', { ten: '#e0b48c', sac: '#5c4721', giysi: '#3e7d5a' });
  deskSet(k, kutu, dG, 470, 600, 0.62, '#cfd4db');
  /* sehpa */
  kutu(345, 455, 262, 290, 0.66, 0.78, '#c9ced5', { ust: '#e3e6ea' });
  dG(0.7, () => {
    k.circle(400, 252, 6, '#fff');
    k.rect(396, 250, 8, 4, '#6b4428');
  });
  /* köşe bitkisi */
  dG(0.05, () => {
    k.rect(604, 228, 22, 62, '#5a6a7a');
    k.circle(615, 206, 26, '#2f6b3d');
    k.circle(600, 196, 16, '#3e8050');
    k.circle(628, 194, 14, '#2a5e36');
  });
}

function tier3(k: Ink, pl: PL, kutu: KUTU, dG: DG, ac: Set<string>) {
  /* ahşap panel duvar */
  const seams: [number, number, number, number][] = [];
  for (let i = 0; i < 10; i++) seams.push([170 + i * 46, 40, 1.5, 250]);
  k.rects(seams, '#000', { opacity: 0.25 });
  k.rect(170, 40, 460, 250, k.u('ahs'), { opacity: 0.35 });
  /* tavandan tabana cam: gece Boğaz */
  k.rect(250, 52, 300, 196, k.u('gok3'));
  k.dots(Array.from({ length: 10 }, (_, i) => [256 + hash(i + 2) * 288, 58 + hash(i + 50) * 60, 0.8] as const), '#fff', { opacity: 0.7 });
  k.circle(452, 96, 22, '#F2E6C4', { opacity: 0.15 });
  k.circle(452, 96, 8, '#F2E6C4', { opacity: 0.9 });
  k.path('M250 176 Q290 164 330 170 Q380 158 420 168 Q470 160 520 170 L550 168 V188 H250Z', '#1E1A30');
  k.dots(Array.from({ length: 40 }, (_, i) => [256 + ((i * 37) % 290), 173 + ((i * 13) % 12), 0.9] as const), '#ffd59a', { opacity: 0.85 });
  /* cami silueti */
  k.path('M300 172 Q304 158 312 158 Q320 158 324 172Z', '#18142a');
  k.rects([
    [296, 150, 2, 22],
    [326, 150, 2, 22],
    [310, 148, 3, 10],
  ], '#18142a');
  k.rect(250, 186, 300, 62, k.u('su'));
  /* köprü */
  k.rects([
    [288, 118, 6, 87],
    [497, 118, 6, 87],
    [286, 140, 10, 3],
    [495, 140, 10, 3],
  ], '#151226');
  k.line('M250 200 L550 200', '#151226', 3);
  k.line('M291 124 Q395 200 499 124', '#4FC3FF', 1.6, { opacity: 0.8 });
  let hang = '';
  for (let x = 300; x < 495; x += 10) hang += `M${x} ${f(124 + 76 * (1 - Math.pow((x - 395) / 104, 2)) * 0.98)}V200`;
  k.line(hang, '#4FC3FF', 0.5, { opacity: 0.35 });
  k.dots(Array.from({ length: 15 }, (_, i) => [300 + i * 13.5, 199, 0.9] as const), '#F2CE7C');
  k.rects(Array.from({ length: 12 }, (_, i) => [430 + i * 4, 212 + (i % 3) * 7, 12 - (i % 4) * 2, 1.2] as const), '#ffd59a', { opacity: 0.5 });
  k.rects([
    [325, 52, 3, 196],
    [400, 52, 3, 196],
    [475, 52, 3, 196],
  ], '#1d140e');
  k.rect(246, 48, 308, 204, 'none', { stroke: '#1d140e', strokeWidth: 8 });
  if (ac.has('hali')) {
    pl([P(250, 290, 0.32), P(550, 290, 0.32), P(550, 290, 0.92), P(250, 290, 0.92)], '#7a1f22');
    pl([P(262, 290, 0.35), P(538, 290, 0.35), P(538, 290, 0.89), P(262, 290, 0.89)], 'none', { stroke: '#d9b36a', strokeWidth: 3 });
    pl([P(330, 290, 0.5), P(470, 290, 0.5), P(470, 290, 0.75), P(330, 290, 0.75)], 'none', { stroke: '#1f3a5a', strokeWidth: 5 });
    pl([P(400, 290, 0.52), P(450, 290, 0.625), P(400, 290, 0.73), P(350, 290, 0.625)], '#d9b36a', { opacity: 0.8 });
  }
  /* patron koltuğu ve masa */
  dG(0.27, () => {
    k.path('M368 236 L366 186 Q366 166 400 164 Q434 166 434 186 L432 236 Z', k.u('deri'));
    k.path('M376 230 L375 190 Q376 176 400 175 Q424 176 425 190 L424 230Z', 'none', { stroke: '#0f0805', strokeWidth: 1, opacity: 0.6 });
  });
  kutu(300, 500, 220, 290, 0.36, 0.52, '#4a2c18', { ust: '#6b4428', on: k.u('ahs') });
  pl([P(300, 222, 0.52), P(500, 222, 0.52), P(500, 226, 0.52), P(300, 226, 0.52)], ALTIN, { opacity: 0.7 });
  if (ac.has('tabela'))
    dG(0.52, () => {
      k.rect(330, 246, 140, 22, '#1c120b', { rx: 2 });
      k.rect(333, 249, 134, 16, ALTIN, { rx: 1.5 });
      k.rect(348, 255, 104, 2, '#6b4a16');
      k.rect(366, 260, 68, 1.4, '#6b4a16');
    });
  dG(0.42, () => {
    k.rect(330, 204, 50, 16, '#14181e', { rx: 2 });
    k.rect(333, 206, 44, 12, '#1e3d66');
    k.rect(330, 219, 52, 2.5, '#2a3038');
    k.circle(452, 214, 7, '#3b5a8a');
    k.rect(450, 214, 4, 8, '#7a5a2a');
    k.rect(440, 221, 24, 2, '#b8893a');
    k.rect(396, 212, 30, 9, '#f5efe2');
  });
  dG(0.42, () => {
    k.circle(470, 200, 26, k.u('lamba'));
    k.rect(468, 202, 4, 18, ALTIN);
    k.path('M460 202 L480 202 L476 190 L464 190Z', '#f0e6c8');
  });
  if (ac.has('koltuk')) {
    armchair(k, dG, 214, 0.66);
    armchair(k, dG, 586, 0.66);
  }
  if (ac.has('maket')) vitrin(k, kutu, pl, dG, 560, 618, 196, 0.1, 0.22);
}

function tier4(k: Ink, pl: PL, kutu: KUTU, dG: DG, ac: Set<string>) {
  /* video duvarı */
  k.rect(186, 58, 428, 168, '#05080d');
  k.rect(190, 62, 420, 160, k.u('ekran'));
  k.rects([
    [330, 62, 2, 160],
    [470, 62, 2, 160],
    [190, 141, 420, 2],
  ], '#05080d');
  const cs = 5.2,
    ox = 206,
    oy = 74;
  const land: [number, number, number][] = [];
  DUNYA.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === '#') land.push([ox + c * cs * 1.05, oy + r * cs * 1.18, 1.5]);
  });
  k.dots(land, '#3e7cb8', { opacity: 0.85 });
  const tr: Pt = [ox + 27 * 5.46, oy + 4 * 6.14];
  let routes = '';
  const ports: [number, number, number][] = [];
  for (const [hx, hy] of [
    [ox + 8 * 5.46, oy + 2 * 6.14],
    [ox + 41 * 5.46, oy + 5 * 6.14],
    [ox + 31 * 5.46, oy + 9 * 6.14],
    [ox + 22 * 5.46, oy + 1 * 6.14],
    [ox + 44 * 5.46, oy + 13 * 6.14],
  ]) {
    const mx = (tr[0] + hx) / 2,
      my = Math.min(tr[1], hy) - 22;
    routes += `M${f(tr[0])} ${f(tr[1])} Q${f(mx)} ${f(my)} ${f(hx)} ${f(hy)}`;
    ports.push([hx, hy, 2.4]);
  }
  k.line(routes, ALTIN, 1.3, { strokeDasharray: '3 2' });
  k.dots(ports, ALTIN);
  k.circle(tr[0], tr[1], 9, ALTIN, { opacity: 0.25 });
  k.circle(tr[0], tr[1], 4, ALTIN);
  /* sol paneller: KPI blokları (yazısız) */
  const kpi: [number, number, number, number][] = [];
  for (let i = 0; i < 4; i++) kpi.push([200 + (i % 2) * 64, 84 + Math.floor(i / 2) * 26, 40, 10]);
  k.rects(kpi.map(([x, y]) => [x, y - 6, 22, 3] as const), '#7f93ad', { opacity: 0.8 });
  k.rects(kpi, '#e9f1fb', { opacity: 0.85 });
  k.line('M200 210 L220 196 L240 200 L260 182 L280 186 L300 168 L320 172', '#5BE3A0', 1.6);
  /* sağ panel: liman durum çubukları */
  for (let i = 0; i < 5; i++) {
    k.rect(480, 80 + i * 11, 70, 3, '#c9d6e6', { opacity: 0.6 });
    k.circle(600, 81.5 + i * 11, 2.5, i === 1 ? '#ffb347' : '#5BE3A0');
  }
  for (let i = 0; i < 6; i++) {
    k.rect(480, 152 + i * 11, 120, 8, '#0f2846');
    k.rect(480, 152 + i * 11, 40 + ((i * 29) % 70), 8, i === 2 ? '#d0312d' : '#2f6fd6', { opacity: 0.8 });
  }
  k.circle(400, 150, 210, k.u('par'), { opacity: 0.25 });
  /* üst tabela */
  k.rect(300, 36, 200, 18, '#0b111b', ac.has('tabela') ? { stroke: ALTIN, strokeWidth: 1.5 } : {});
  k.rect(330, 43, 140, 4, ac.has('tabela') ? ALTIN : '#2a3546');
  /* konsollar ve operatörler */
  const sira = (dd: number, xs: number[]) => {
    kutu(196, 604, 232, 290, dd, dd + 0.1, '#1c2533', { ust: '#2a3546', yan: '#141b26' });
    pl([P(196, 232, dd + 0.1), P(604, 232, dd + 0.1), P(604, 236, dd + 0.1), P(196, 236, dd + 0.1)], '#7fc4ff', { opacity: 0.35 });
    dG(dd + 0.02, () => {
      k.rects(xs.flatMap((x) => [[x - 34, 196, 32, 22] as const, [x + 2, 196, 32, 22] as const, [x - 2, 218, 4, 14] as const]), '#0a0f17');
      k.rects(xs.map((x) => [x - 32, 198, 28, 18] as const), '#123a66');
      k.rects(xs.map((x) => [x + 4, 198, 28, 18] as const), '#0f3a2e');
      k.rects(xs.map((x) => [x - 30, 202, 18, 2] as const), '#7fc4ff', { opacity: 0.7 });
      k.rects(xs.map((x) => [x + 6, 206, 22, 2] as const), '#3ecf8e', { opacity: 0.7 });
    });
    dG(dd + 0.14, () => {
      k.rects(xs.map((x) => [x - 16, 232, 32, 30] as const), '#0d1219');
      k.dots(xs.map((x) => [x, 222, 9] as const), '#2a1d16');
      xs.forEach((x, i) => k.path(`M${x - 18} 252 Q${x - 16} 232 ${x} 231 Q${x + 16} 232 ${x + 18} 252Z`, ['#2f4a6e', '#3a3f46', '#5a2e3a', '#2f5a4a'][i % 4]));
    });
  };
  sira(0.22, [250, 330, 470, 550]);
  sira(0.55, [240, 320, 400, 480, 560]);
}

export const OfficeArt = memo(function OfficeArt({ tier, width, decor }: { tier: number; width: number; decor?: string[] }) {
  const id = useArtId('o');
  const key = (decor ?? []).slice().sort().join(',');
  const kids = useMemo(() => {
    const k = new Ink(id);
    build(k, Math.max(1, Math.min(4, Math.round(tier))), new Set(key ? key.split(',') : []));
    return k.render();
  }, [id, tier, key]);
  return (
    <Svg width={width} height={width / 2.2} viewBox="0 30 800 364" preserveAspectRatio="xMidYMid slice">
      {kids}
    </Svg>
  );
});
