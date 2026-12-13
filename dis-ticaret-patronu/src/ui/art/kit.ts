/**
 * Çizim yardımcıları: docs/prototip-kaynak/ciz.js içindeki metin üreten R/C/PA/PL kısayollarının
 * react-native-svg öğesi üreten karşılığı. Aynı renkteki çok sayıda küçük dikdörtgen ya da daire
 * tek bir Path'e toplanır (rects/dots), böylece öğe sayısı düşük kalır.
 */
import { createElement, useId, type ComponentType, type ReactElement } from 'react';
import { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

type Comp = ComponentType<Record<string, unknown>>;
type Props = Record<string, unknown>;
export type Pt = readonly [number, number];
/** [offset, renk, opaklık?] */
export type StopDef = readonly [number, string, number?];

export const f = (n: number) => Math.round(n * 10) / 10;

/** Rengi aç (k>0) ya da koyulaştır (k<0). */
export function ton(hex: string, k: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Örnek başına benzersiz gradyan öneki. */
export function useArtId(prefix: string): string {
  return prefix + useId().replace(/[^a-zA-Z0-9]/g, '');
}

export const rectD = (x: number, y: number, w: number, h: number) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
export const dotD = (x: number, y: number, r: number) =>
  `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

/** Basit, sabit tohumlu sözde rastgele (çizim her seferinde aynı çıksın). */
export const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export class Ink {
  private n = 0;
  private items: ReactElement[] = [];
  private defs: ReactElement[] = [];
  constructor(readonly id: string) {}

  u(name: string) {
    return `url(#${this.id}${name})`;
  }
  private el(type: unknown, props: Props, kids?: ReactElement[]) {
    return createElement(type as Comp, { key: 'k' + this.n++, ...props }, ...(kids ?? []));
  }
  add(type: unknown, props: Props) {
    this.items.push(this.el(type, props));
  }
  rect(x: number, y: number, w: number, h: number, fill: string, o: Props = {}) {
    this.add(Rect, { x: f(x), y: f(y), width: f(Math.max(0, w)), height: f(Math.max(0, h)), fill, ...o });
  }
  circle(x: number, y: number, r: number, fill: string, o: Props = {}) {
    this.add(Circle, { cx: f(x), cy: f(y), r: f(r), fill, ...o });
  }
  ellipse(x: number, y: number, rx: number, ry: number, fill: string, o: Props = {}) {
    this.add(Ellipse, { cx: f(x), cy: f(y), rx: f(rx), ry: f(ry), fill, ...o });
  }
  path(d: string, fill: string, o: Props = {}) {
    if (d) this.add(Path, { d, fill, ...o });
  }
  line(d: string, stroke: string, strokeWidth: number, o: Props = {}) {
    if (d) this.add(Path, { d, fill: 'none', stroke, strokeWidth, ...o });
  }
  poly(pts: readonly Pt[], fill: string, o: Props = {}) {
    this.add(Polygon, { points: pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' '), fill, ...o });
  }
  /** Aynı dolgulu dikdörtgenleri tek Path olarak çizer. */
  rects(list: readonly (readonly [number, number, number, number])[], fill: string, o: Props = {}) {
    this.path(list.map(([x, y, w, h]) => rectD(x, y, w, h)).join(''), fill, o);
  }
  /** Aynı dolgulu daireleri tek Path olarak çizer. */
  dots(list: readonly (readonly [number, number, number])[], fill: string, o: Props = {}) {
    this.path(list.map(([x, y, r]) => dotD(x, y, r)).join(''), fill, o);
  }
  /** build içinde çizilenleri bir G içine toplar. */
  g(props: Props, build: () => void) {
    const start = this.items.length;
    build();
    const kids = this.items.splice(start);
    this.items.push(this.el(G, props, kids));
  }
  lg(name: string, stops: readonly StopDef[], x2 = 0, y2 = 1, x1 = 0, y1 = 0) {
    this.defs.push(this.el(LinearGradient, { id: this.id + name, x1, y1, x2, y2 }, this.stops(stops)));
  }
  rg(name: string, stops: readonly StopDef[], cx = 0.5, cy = 0.5, r = 0.5) {
    this.defs.push(this.el(RadialGradient, { id: this.id + name, cx, cy, r, fx: cx, fy: cy }, this.stops(stops)));
  }
  /** Boya: üstten parlayan araç gövdesi. */
  boya(name: string, c: string, p = 0.4) {
    this.lg(name, [
      [0, ton(c, p)],
      [0.28, ton(c, 0.12)],
      [0.6, c],
      [1, ton(c, -0.55)],
    ]);
  }
  clip(name: string, d: string) {
    this.defs.push(this.el(ClipPath, { id: this.id + name }, [this.el(Path, { d })]));
  }
  private stops(a: readonly StopDef[]) {
    return a.map(([offset, stopColor, stopOpacity]) =>
      this.el(Stop, { offset, stopColor, ...(stopOpacity != null ? { stopOpacity } : {}) }),
    );
  }
  render(): ReactElement[] {
    return [this.el(Defs, {}, this.defs), ...this.items];
  }
}

/* ---------- ortak: lastik, jant, krom, gölge (ciz.js ortakDefs/teker) ---------- */
export function commonDefs(k: Ink) {
  k.lg('kr', [
    [0, '#f7f9fc'],
    [0.4, '#b3bdca'],
    [0.5, '#5b6676'],
    [0.62, '#8c97a7'],
    [1, '#e6ebf1'],
  ]);
  k.rg('ls', [
    [0, '#40454d'],
    [0.6, '#2b2f35'],
    [0.84, '#17191d'],
    [1, '#060708'],
  ]);
  k.rg('al', [
    [0, '#ffffff'],
    [0.45, '#d5dbe3'],
    [0.8, '#97a2b1'],
    [1, '#5f6a7a'],
  ], 0.4, 0.35, 0.65);
  k.rg('gl', [
    [0, '#000', 0.7],
    [0.55, '#000', 0.3],
    [1, '#000', 0],
  ]);
  k.lg('cm', [
    [0, '#6f8db1'],
    [0.38, '#2a405e'],
    [0.7, '#121e30'],
    [1, '#070b12'],
  ], 0.3, 1);
}

export const shadow = (k: Ink, cx: number, cy: number, rx: number, ry: number) => k.ellipse(cx, cy, rx, ry, k.u('gl'));

function kol(x: number, y: number, a: number, r1: number, r2: number, w1: number, w2: number): Pt[] {
  const c = Math.cos(a),
    s = Math.sin(a),
    px = -s,
    py = c;
  return [
    [x + c * r1 + px * w1, y + s * r1 + py * w1],
    [x + c * r2 + px * w2, y + s * r2 + py * w2],
    [x + c * r2 - px * w2, y + s * r2 - py * w2],
    [x + c * r1 - px * w1, y + s * r1 - py * w1],
  ];
}
const polyD = (pts: Pt[]) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
function yay(x: number, y: number, r1: number, r2: number, a1: number, a2: number) {
  const P = (r: number, a: number) => f(x + r * Math.cos(a)) + ' ' + f(y + r * Math.sin(a));
  return `M${P(r2, a1)}A${f(r2)} ${f(r2)} 0 0 1 ${P(r2, a2)}L${P(r1, a2)}A${f(r1)} ${f(r1)} 0 0 0 ${P(r1, a1)}Z`;
}

export type WheelKind = 'kon' | 'kar' | 'kcel' | 'y5' | 'y10' | 'turb' | 'cift';

/** Tekerlek: kon (kamyon ön), kar (kamyon arka), y5/y10/cift/turb (otomobil jantları). */
export function wheel(k: Ink, x: number, y: number, r: number, tip: WheelKind, kal?: string) {
  k.circle(x, y, r, k.u('ls'));
  k.line(`M${f(x - r * 0.8)} ${f(y - r * 0.3)}A${f(r * 0.86)} ${f(r * 0.86)} 0 0 1 ${f(x + r * 0.15)} ${f(y - r * 0.85)}`, '#fff', f(r * 0.06), {
    strokeOpacity: 0.12,
    strokeLinecap: 'round',
  });
  if (tip[0] === 'k') {
    const rr = r * 0.63;
    k.circle(x, y, rr, k.u('al'));
    k.circle(x, y, rr * 0.93, 'none', { stroke: '#6b7686', strokeWidth: 0.8 });
    if (tip === 'kar') k.circle(x, y, rr * 0.78, '#000', { opacity: 0.2 });
    const holes: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283 + 0.31;
      holes.push([x + Math.cos(a) * rr * 0.66, y + Math.sin(a) * rr * 0.66, rr * 0.12]);
    }
    k.dots(holes, '#1e2329');
    k.circle(x, y, rr * 0.4, k.u('kr'), { stroke: '#46505c', strokeWidth: 0.8 });
    if (tip === 'kon') k.circle(x, y, rr * 0.2, k.u('al'), { stroke: '#59636f', strokeWidth: 0.6 });
    else k.circle(x, y, rr * 0.16, '#3a414b');
    return;
  }
  const rr = r * 0.7;
  k.circle(x, y, rr, '#121417');
  k.circle(x, y, rr * 0.8, '#7a818b', { stroke: '#4e555f', strokeWidth: 1 });
  k.path(yay(x, y, rr * 0.5, rr * 0.8, -1.35, -0.25), kal || '#30353c');
  const al = k.u('al');
  let spokes = '';
  if (tip === 'y5')
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 - 1.57;
      spokes += polyD(kol(x, y, a - 0.09, rr * 0.24, rr * 0.95, rr * 0.07, rr * 0.05)) + polyD(kol(x, y, a + 0.09, rr * 0.24, rr * 0.95, rr * 0.07, rr * 0.05));
    }
  else if (tip === 'y10')
    for (let i = 0; i < 10; i++) spokes += polyD(kol(x, y, (i / 10) * 6.283, rr * 0.22, rr * 0.95, rr * 0.06, rr * 0.035));
  else if (tip === 'cift')
    for (let i = 0; i < 7; i++) spokes += polyD(kol(x, y, (i / 7) * 6.283, rr * 0.22, rr * 0.95, rr * 0.1, rr * 0.13));
  if (tip === 'turb') {
    k.circle(x, y, rr * 0.95, '#d4dae2', { opacity: 0.95 });
    let blades = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 + 0.4;
      blades += yay(x, y, rr * 0.42, rr * 0.82, a, a + 0.62);
    }
    k.path(blades, '#1d2228');
  } else if (spokes) {
    k.path(spokes, tip === 'cift' ? '#2c3238' : al, { stroke: tip === 'cift' ? '#7d8794' : '#3d4550', strokeWidth: 0.5 });
  }
  k.circle(x, y, rr * 0.97, 'none', { stroke: k.u('kr'), strokeWidth: f(rr * 0.08) });
  k.circle(x, y, rr * 0.26, tip === 'cift' ? '#2c3238' : al, { stroke: '#3d4550', strokeWidth: 0.6 });
  k.circle(x, y, rr * 0.08, '#1b1f24');
}

/** Gece gökyüzü: degrade, yıldızlar, isteğe bağlı ay. */
export function nightSky(k: Ink, w: number, h: number, o: { moon?: Pt; top?: string; bottom?: string; stars?: number; seed?: number } = {}) {
  k.lg('sky', [
    [0, o.top ?? '#060E1C'],
    [1, o.bottom ?? '#1A3050'],
  ]);
  k.rect(0, 0, w, h, k.u('sky'));
  const stars: [number, number, number][] = [];
  const n = o.stars ?? 18;
  const s0 = o.seed ?? 1;
  for (let i = 0; i < n; i++) stars.push([hash(i + s0) * w, hash(i * 3 + s0 + 7) * h * 0.55, 0.5 + hash(i * 5 + s0) * 0.7]);
  k.dots(stars, '#fff', { opacity: 0.55 });
  if (o.moon) {
    k.rg('moon', [
      [0, '#F2E6C4', 0.35],
      [1, '#F2E6C4', 0],
    ]);
    k.circle(o.moon[0], o.moon[1], 26, k.u('moon'));
    k.circle(o.moon[0], o.moon[1], 8, '#F2E6C4', { opacity: 0.9 });
  }
}

/** Sabit desenli pencere ızgarası: yanan pencereler sıcak sarı. */
export function windows(k: Ink, x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, lit = 0.35, seed = 1) {
  const on: [number, number, number, number][] = [];
  const off: [number, number, number, number][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) (((c * 7 + r * 13 + seed * 5) % 10) / 10 < lit ? on : off).push([x + c * gx, y + r * gy, w, h]);
  k.rects(off, '#1A2A42');
  k.rects(on, '#F2CE7C', { opacity: 0.88 });
}
