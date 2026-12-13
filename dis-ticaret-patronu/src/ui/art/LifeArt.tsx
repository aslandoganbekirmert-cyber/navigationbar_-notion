/**
 * Patronun hayatı: arabalar (yandan, ciz.js araba) ve konutlar (oyun.src.html ART: daire/villa/yalı).
 * Gece sahnesi, yazı yok. En/boy ≈ 2.4:1.
 */
import { memo, useMemo } from 'react';
import Svg from 'react-native-svg';

import { commonDefs, f, hash, Ink, nightSky, shadow, ton, useArtId, wheel, windows, type WheelKind } from './kit';

const ALTIN = '#e2b65c';

/* ======================= OTOMOBİL ======================= */
interface CarModel {
  renk: string;
  x0: number;
  x1: number;
  wr: number;
  wx: [number, number];
  bot: number;
  belt: number;
  roofY: number;
  rx1?: number;
  rx2: number;
  cx?: number;
  ax: number;
  deck: number;
  hood: number;
  tail: 'sedan' | 'suv' | 'fast';
  jant: WheelKind;
  kapi: 2 | 4;
  krom?: boolean;
  ev?: boolean;
  rail?: boolean;
  spor?: boolean;
  kal?: string;
  premium?: boolean;
}
const CARS: Record<string, CarModel> = {
  egeo: { renk: '#e9ecf0', x0: 50, x1: 446, wr: 28, wx: [138, 367], bot: 134, belt: 70, roofY: 22, rx1: 192, rx2: 290, cx: 140, ax: 345, deck: 66, hood: 80, tail: 'sedan', jant: 'y5', kapi: 4 },
  pasar: { renk: '#2b3a55', x0: 44, x1: 446, wr: 28, wx: [136, 370], bot: 135, belt: 72, roofY: 28, rx1: 186, rx2: 294, cx: 132, ax: 350, deck: 68, hood: 82, tail: 'sedan', jant: 'y10', kapi: 4, krom: true },
  togu: { renk: '#1f6f78', x0: 50, x1: 446, wr: 31, wx: [120, 369], bot: 127, belt: 62, roofY: 12, rx2: 300, ax: 354, deck: 58, hood: 74, tail: 'suv', jant: 'turb', kapi: 4, ev: true },
  bavyera: { renk: '#3a4558', x0: 40, x1: 445, wr: 29, wx: [137, 376], bot: 136, belt: 74, roofY: 30, rx1: 180, rx2: 282, cx: 126, ax: 338, deck: 70, hood: 84, tail: 'sedan', jant: 'cift', kapi: 4, kal: '#2b62c8' },
  merkans: { renk: '#5d6470', x0: 14, x1: 457, wr: 29, wx: [117, 387], bot: 136, belt: 76, roofY: 35, rx1: 160, rx2: 310, cx: 104, ax: 362, deck: 72, hood: 85, tail: 'sedan', jant: 'y10', kapi: 4, krom: true },
  rengir: { renk: '#3b4a3a', x0: 56, x1: 436, wr: 33, wx: [144, 371], bot: 123, belt: 58, roofY: 12, rx2: 318, ax: 362, deck: 54, hood: 66, tail: 'suv', jant: 'y5', kapi: 4, krom: true, rail: true },
  porsa: { renk: '#a3211f', x0: 48, x1: 447, wr: 28, wx: [143, 359], bot: 138, belt: 84, roofY: 38, rx1: 206, rx2: 272, cx: 182, ax: 330, deck: 78, hood: 96, tail: 'fast', jant: 'y10', kapi: 2, kal: '#f2c230', spor: true, premium: true },
};

/** Otomobil; ciz.js koordinatları (480 × 162), zemin y=152. */
function drawCar(k: Ink, m: CarModel, renk: string) {
  const { x0, x1, wr, wx, bot: b, belt, roofY: ry, rx2, ax, deck, hood } = m;
  const c = renk,
    G = 152,
    wy = G - wr;
  const koyu = ton(c, -0.6);
  const ar = wr + 5,
    dy = b - wy,
    dx = Math.sqrt(Math.max(0, ar * ar - dy * dy));
  const suv = m.tail === 'suv',
    fast = m.tail === 'fast';
  const rx1 = suv ? x0 + 40 : m.rx1!,
    cx = suv ? x0 + 16 : m.cx!;
  let g = `M${x0 + 18} ${b} Q${x0 + 2} ${b - 1} ${x0 + 1} ${b - 20} L${x0 + 2} ${deck + 12} Q${x0 + 4} ${deck} ${x0 + 18} ${deck - 1} `;
  if (suv) g += `L${x0 + 18} ${ry + 14} Q${x0 + 20} ${ry + 1} ${x0 + 40} ${ry} `;
  else if (fast) g += `C${x0 + 70} ${deck - 6} ${rx1 - 50} ${ry + 3} ${rx1} ${ry} `;
  else g += `L${cx - 20} ${deck - 4} Q${cx - 4} ${deck - 5} ${cx + 2} ${deck - 8} C${cx + 22} ${f(ry + (deck - ry) * 0.35)} ${rx1 - 26} ${ry + 2} ${rx1} ${ry} `;
  g += `C${f(rx1 + (rx2 - rx1) * 0.35)} ${ry - 3} ${f(rx2 - (rx2 - rx1) * 0.3)} ${ry - 3} ${rx2} ${ry} `;
  g += `C${f(rx2 + (ax - rx2) * 0.45)} ${ry + 2} ${ax - 14} ${belt - 8} ${ax} ${belt - 1} `;
  g += `Q${f(ax + (x1 - ax) * 0.55)} ${hood - 3} ${x1 - 14} ${hood} C${x1 - 2} ${hood + 1} ${x1 + 2} ${hood + 10} ${x1} ${hood + 22} L${x1 - 4} ${b - 10} Q${x1 - 8} ${b} ${x1 - 24} ${b} `;
  g += `L${f(wx[1] + dx)} ${b} A${ar} ${ar} 0 1 0 ${f(wx[1] - dx)} ${b} L${f(wx[0] + dx)} ${b} A${ar} ${ar} 0 1 0 ${f(wx[0] - dx)} ${b} Z`;
  const cs = suv ? x0 + 24 : cx + 8;
  let cam = `M${cs} ${belt} `;
  if (suv) cam += `L${x0 + 26} ${ry + 10} Q${x0 + 28} ${ry + 6} ${x0 + 42} ${ry + 6} `;
  else cam += `C${cs + 18} ${f(ry + (belt - ry) * 0.4)} ${rx1 - 22} ${ry + 7} ${rx1 + 4} ${ry + 6} `;
  cam += `L${rx2 - 4} ${ry + 6} C${f(rx2 + (ax - rx2) * 0.4)} ${ry + 8} ${ax - 18} ${belt - 7} ${ax - 7} ${belt} Z`;
  const bx = m.kapi === 4 ? (suv ? cs + (ax - cs) * 0.5 : cs + (ax - cs) * 0.46) : null;
  k.boya('b', c, c === '#e9ecf0' ? 0.6 : 0.45);
  k.lg('h', [
    [0, '#fff', 0],
    [0.42, '#fff', 0.22],
    [0.5, '#fff', 0],
    [0.52, '#000', 0.22],
    [1, '#000', 0],
  ]);
  k.clip('bc', g);
  k.clip('cc', cam);
  k.lg('far', [
    [0, '#ffffff'],
    [1, '#a9d4f5'],
  ], 1, 0);
  k.lg('stp', [
    [0, '#ff5a4a'],
    [1, '#7a120c'],
  ]);
  k.lg('beam', [
    [0, '#eaf6ff', 0.4],
    [1, '#eaf6ff', 0],
  ], 1, 0);
  shadow(k, (x0 + x1) / 2, G, (x1 - x0) / 2 + 8, 7);
  /* far huzmesi */
  k.path(`M${x1 - 4} ${hood + 3} L${x1 + 60} ${hood - 8} L${x1 + 60} ${G} L${x1 - 4} ${hood + 10} Z`, k.u('beam'));
  k.dots([
    [wx[0], wy, ar - 1],
    [wx[1], wy, ar - 1],
  ], '#07090c');
  k.path(g, k.u('b'), { stroke: koyu, strokeWidth: 0.8 });
  const hy = belt + 18;
  k.g({ clipPath: k.u('bc') }, () => {
    k.rect(0, belt - 30 + (hy - belt - 4), 480, 80, k.u('h'));
    k.line(`M${x0 + 10} ${belt + 8} Q${(x0 + x1) / 2} ${belt + 3} ${x1 - 16} ${hood + 8}`, '#fff', 1.6, { strokeOpacity: 0.35 });
    k.line(`M${x0 + 10} ${belt + 10} Q${(x0 + x1) / 2} ${belt + 5} ${x1 - 16} ${hood + 10}`, koyu, 1, { strokeOpacity: 0.35 });
    k.rect(0, b - 14, 480, 20, koyu, { opacity: 0.55 });
    if (m.premium) k.rect(0, belt + 14, 480, 2, ALTIN, { opacity: 0.9 });
  });
  k.path(cam, k.u('cm'));
  k.g({ clipPath: k.u('cc') }, () => {
    k.path(`M${cs + 40} ${ry} L${cs + 70} ${ry} L${cs + 20} ${belt + 4} L${cs - 10} ${belt + 4} Z`, '#fff', { opacity: 0.1 });
    k.path(`M${ax - 70} ${ry} L${ax - 58} ${ry} L${ax - 98} ${belt + 4} L${ax - 110} ${belt + 4} Z`, '#fff', { opacity: 0.08 });
    const heads = bx ? [bx - 50, bx + 44] : [cs + 70];
    k.rects(heads.map((hx) => [hx, ry + 12, 12, 15] as const), '#05080d', { opacity: 0.45 });
    if (bx) k.rect(bx, ry - 2, suv ? 9 : 8, belt - ry + 4, koyu);
    if (suv) k.rect(x0 + 54, ry, 7, belt - ry + 2, koyu);
    if (m.kapi === 2) k.path(`M${cs + 34} ${belt} L${cs + 48} ${ry + 6} L${cs + 52} ${ry + 6} L${cs + 40} ${belt}Z`, koyu);
    /* uzun şasi: ek orta direk */
    if (m.x1 - m.x0 > 430 && bx) k.rect(bx + 62, ry - 2, 7, belt - ry + 4, koyu);
  });
  k.path(cam, 'none', { stroke: m.krom ? k.u('kr') : '#0b0f14', strokeWidth: m.krom ? 2 : 1.6 });
  /* kapılar */
  const ffx = wx[1] - ar + 2,
    rrx = wx[0] + ar - 2;
  const dz = (x: number) => `M${f(x)} ${belt + 1} L${f(x)} ${b - 6}`;
  let kd = dz(ffx - 6);
  if (bx) kd += dz(bx + 4) + `M${f(rrx + 6)} ${b - 6} Q${f(rrx + 2)} ${b - 24} ${f(rrx + 12)} ${belt + 1}`;
  else kd += dz(rrx + 12);
  k.line(kd, koyu, 1, { opacity: 0.75 });
  const kx = bx ? [bx - 26, ax - 26 > bx + 40 ? bx + 74 : bx + 60] : [ffx - 44];
  if (m.ev) k.rects(kx.map((x) => [x, belt + 10, 16, 2.5] as const), '#0c1015');
  else for (const x of kx) k.rect(x, belt + 9, 14, 4, k.u('kr'), { rx: 2 });
  /* ayna */
  k.path(`M${ax - 4} ${belt - 4} L${ax + 12} ${belt - 7} Q${ax + 17} ${belt - 2} ${ax + 12} ${belt + 3} L${ax + 2} ${belt + 3} Z`, k.u('b'), { stroke: koyu, strokeWidth: 0.6 });
  /* far ve stop */
  k.g({ clipPath: k.u('bc') }, () => {
    k.poly([
      [x1 - 40, hood + 1],
      [x1 - 8, hood + 2],
      [x1 - 1, hood + 11],
      [x1 - 34, hood + 10],
    ], '#0d1117');
    k.poly([
      [x1 - 37, hood + 3],
      [x1 - 9, hood + 4],
      [x1 - 4, hood + 9],
      [x1 - 32, hood + 8],
    ], k.u('far'));
    k.line(`M${x1 - 36} ${hood + 3} L${x1 - 8} ${hood + 4}`, '#fff', 1.4);
    if (m.ev) k.line(`M${x0 + 4} ${deck + 3} H${x0 + 60}`, '#ff4a3a', 2.5);
    k.poly([
      [x0 + 1, deck + 2],
      [x0 + 30, deck + 1],
      [x0 + 27, deck + 9],
      [x0 + 2, deck + 11],
    ], k.u('stp'));
    k.line(`M${x1 - 40} ${b - 14} H${x1 - 8}`, '#0b0f14', 6, { strokeLinecap: 'round' });
    k.rect(x1 - 18, b - 17, 8, 4, '#dfe8f2', { rx: 2, opacity: 0.8 });
    k.line(`M${x0 + 6} ${b - 16} H${x0 + 30}`, '#0b0f14', 3, { strokeLinecap: 'round', opacity: 0.7 });
  });
  /* stop lambası parıltısı */
  k.circle(x0 + 6, deck + 6, 12, '#ff3b30', { opacity: 0.18 });
  if (m.krom) k.line(`M${wx[0] + ar + 6} ${b - 3} H${wx[1] - ar - 6}`, k.u('kr'), 2);
  if (m.rail) {
    k.line(`M${x0 + 46} ${ry - 3} H${rx2 - 30}`, k.u('kr'), 3, { strokeLinecap: 'round' });
    k.rects([
      [x0 + 60, ry - 3, 4, 4],
      [rx2 - 50, ry - 3, 4, 4],
    ], '#222');
  }
  if (m.spor) {
    k.line(`M${x0 + 30} ${deck - 2} Q${x0 + 70} ${deck - 7} ${x0 + 110} ${deck - 14}`, '#0b0f14', 1.2, { opacity: 0.6 });
    /* arka kanat */
    k.path(`M${x0 + 8} ${deck - 4} L${x0 + 40} ${deck - 8} L${x0 + 42} ${deck - 4} L${x0 + 10} ${deck} Z`, '#14181e');
  }
  wheel(k, wx[0], wy, wr, m.jant, m.kal);
  wheel(k, wx[1], wy, wr, m.jant, m.kal);
}

function streetScene(k: Ink, premium: boolean) {
  nightSky(k, 480, 200, { moon: [60, 30], seed: 5 });
  /* arka plan binaları */
  let bld = '';
  const rows: [number, number, number, number][] = [];
  for (let i = 0; i < 12; i++) {
    const w = 28 + hash(i + 3) * 26,
      x = i * 42 - 10,
      h = 40 + hash(i + 19) * 60;
    bld += `M${f(x)} 170V${f(170 - h)}h${f(w)}V170Z`;
    for (let r = 0; r < Math.floor(h / 14); r++) if (hash(i * 13 + r) > 0.5) rows.push([x + 5, 170 - h + 7 + r * 14, w - 10, 3]);
  }
  k.path(bld, '#0E1B2E');
  k.rects(rows, '#F2CE7C', { opacity: 0.35 });
  /* sokak lambası */
  k.rg('lamp', [
    [0, '#FFE2A0', 0.45],
    [1, '#FFE2A0', 0],
  ]);
  k.ellipse(400, 180, 70, 22, k.u('lamp'));
  k.rect(424, 70, 3, 112, '#1C2A40');
  k.path('M426 70 Q426 62 414 62 H404 V66 H414 Q422 66 422 72 Z', '#1C2A40');
  k.circle(404, 72, 22, k.u('lamp'));
  k.rect(398, 66, 12, 5, '#FFE9B8');
  /* zemin */
  k.lg('road', [
    [0, premium ? '#1A1A22' : '#111A28'],
    [1, '#070C14'],
  ]);
  k.rect(0, 176, 480, 24, k.u('road'));
  k.rect(0, 176, 480, 1.5, premium ? ALTIN : '#24395A', { opacity: premium ? 0.6 : 1 });
}

/* ======================= KONUT (320 × 133) ======================= */
const SW = 320,
  SH = 133;

function moonSky(k: Ink, seed: number, moon: [number, number] = [272, 24]) {
  nightSky(k, SW, SH, { moon, seed, top: '#091629', bottom: '#2E4466', stars: 14 });
}

function daire(k: Ink, renk?: string) {
  moonSky(k, 2);
  k.rects([
    [16, 52, 66, 81],
    [238, 42, 72, 91],
  ], '#14223A');
  windows(k, 24, 60, 4, 6, 7, 6, 14, 10, 0.25, 2);
  windows(k, 246, 50, 5, 7, 6, 6, 12, 10, 0.25, 3);
  const cephe = renk ?? '#CDB892';
  k.lg('cep', [
    [0, ton(cephe, 0.08)],
    [1, ton(cephe, -0.35)],
  ]);
  k.rect(95, 26, 130, 99, k.u('cep'));
  k.rect(91, 21, 138, 6, ton(cephe, -0.3));
  windows(k, 104, 33, 5, 5, 14, 10, 24, 17, 0.45, 1);
  /* balkon korkulukları */
  k.rects(Array.from({ length: 5 }, (_, r) => [100, 45 + r * 17, 120, 2.5] as const), ton(cephe, -0.5));
  k.rect(150, 104, 20, 21, '#3A2A1A');
  k.rect(152, 106, 16, 3, '#F2CE7C', { opacity: 0.8 });
  /* sokak ve ağaçlar */
  k.rect(0, 123, SW, 10, '#0D1626');
  k.dots([
    [86, 114, 9],
    [232, 112, 10],
  ], '#163120');
  k.rects([
    [85, 114, 2, 10],
    [231, 112, 2, 12],
  ], '#2A1E14');
  k.rg('lamp', [
    [0, '#FFE2A0', 0.5],
    [1, '#FFE2A0', 0],
  ]);
  k.circle(60, 104, 12, k.u('lamp'));
  k.rect(59, 104, 2, 20, '#1C2A40');
  k.circle(60, 104, 2, '#FFE9B8');
}

function villa(k: Ink, renk?: string) {
  moonSky(k, 4);
  /* tepe ve deniz */
  k.path('M0 80 Q90 58 180 70 T320 62 V110 H0Z', '#0F2236');
  const far: [number, number, number][] = [];
  for (let i = 0; i < 12; i++) far.push([hash(i + 9) * 320, 70 + hash(i + 31) * 12, 0.8]);
  k.dots(far, '#F2CE7C', { opacity: 0.5 });
  k.rect(0, 104, SW, 29, '#15301E');
  const duvar = renk ?? '#E4E0D6';
  k.rect(60, 66, 200, 40, duvar);
  k.rect(100, 38, 130, 30, ton(duvar, -0.06));
  k.rect(56, 62, 208, 5, ton(duvar, -0.35));
  k.rect(96, 34, 138, 5, ton(duvar, -0.35));
  k.rects([
    [72, 76, 60, 26],
    [208, 76, 40, 26],
    [112, 45, 50, 17],
  ], '#F2CE7C', { opacity: 0.85 });
  k.rects([
    [150, 76, 44, 26],
    [172, 45, 46, 17],
  ], '#1A2A42');
  /* cam doğramaları */
  k.rects([
    [92, 76, 1.5, 26],
    [112, 76, 1.5, 26],
    [228, 76, 1.5, 26],
    [137, 45, 1.5, 17],
  ], ton(duvar, -0.4));
  /* gece gölgesi */
  k.rect(60, 66, 200, 40, '#0A1424', { opacity: 0.25 });
  /* havuz */
  k.lg('pool', [
    [0, '#5FD6F2'],
    [1, '#1F7FA8'],
  ]);
  k.rect(96, 111, 128, 9, k.u('pool'), { rx: 2 });
  k.rg('pg', [
    [0, '#4FC3FF', 0.35],
    [1, '#4FC3FF', 0],
  ]);
  k.ellipse(160, 115, 90, 14, k.u('pg'));
  /* serviler */
  k.path('M28 108c-7-14-6-40 0-58 6 18 7 44 0 58zM292 108c-7-14-6-40 0-58 6 18 7 44 0 58z', '#1F4A2C');
  k.path('M46 108c-5-10-4-28 0-40 4 12 5 30 0 40z', '#183C24');
  k.rect(0, 124, SW, 9, '#0D1626');
}

function yali(k: Ink, renk?: string) {
  moonSky(k, 6, [92, 20]);
  /* karşı kıyı ve köprü */
  k.path('M0 62 Q70 30 150 44 T320 36 V100 H0Z', '#16301F');
  windows(k, 10, 60, 14, 1, 2, 2, 22, 1, 0.5, 3);
  k.line('M180 38 L180 4 M300 34 L300 6', '#2A3A55', 3);
  k.line('M180 6 Q240 40 300 8 M150 36 H320', '#2A3A55', 1.2);
  k.dots(Array.from({ length: 9 }, (_, i) => [186 + i * 13, 36, 0.9] as const), '#F2CE7C', { opacity: 0.8 });
  /* boğaz */
  k.lg('sea', [
    [0, '#123A62'],
    [1, '#061528'],
  ]);
  k.rect(0, 96, SW, 37, k.u('sea'));
  const cephe = renk ?? '#7A3B2A';
  k.path('M40 70h240v28H40z', cephe);
  k.path('M30 72L60 54H260L290 72z', '#3A2018');
  k.path('M130 58h60v30h-60z', ton(cephe, 0.1));
  k.path('M124 60L140 46H180L196 60z', '#3A2018');
  windows(k, 48, 76, 10, 2, 9, 7, 23, 11, 0.5, 7);
  windows(k, 136, 64, 4, 2, 7, 6, 13, 11, 0.6, 8);
  k.rect(40, 96, 240, 3, '#E6E0D0');
  /* sudaki yansımalar */
  k.rects([
    [52, 105, 30, 1],
    [110, 112, 30, 1],
    [168, 105, 30, 1],
    [226, 112, 30, 1],
    [266, 120, 20, 1],
  ], '#F2CE7C', { opacity: 0.4 });
  /* kayık */
  k.path('M14 110h26l-4 5H18z', '#E6E0D0');
  k.rect(0, 126, SW, 7, '#050F1E', { opacity: 0.6 });
}

const HOMES: Record<string, (k: Ink, renk?: string) => void> = { daire, villa, yali };

function build(k: Ink, itemId: string, color?: string) {
  commonDefs(k);
  const home = HOMES[itemId];
  if (home) {
    home(k, color);
    return { vb: `0 0 ${SW} ${SH}` };
  }
  const m = CARS[itemId] ?? CARS.egeo;
  streetScene(k, !!m.premium);
  k.g({ transform: 'translate(19 36) scale(0.92)' }, () => drawCar(k, m, m.premium ? m.renk : color ?? m.renk));
  return { vb: '0 0 480 200' };
}

export const LifeArt = memo(function LifeArt({ itemId, width, color }: { itemId: string; width: number; color?: string }) {
  const id = useArtId('l');
  const { kids, vb } = useMemo(() => {
    const k = new Ink(id);
    const { vb: v } = build(k, itemId, color);
    return { kids: k.render(), vb: v };
  }, [id, itemId, color]);
  return (
    <Svg width={width} height={width / 2.4} viewBox={vb} preserveAspectRatio="xMidYMid slice">
      {kids}
    </Svg>
  );
});
