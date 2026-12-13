import { project } from '@/game/geo';

/** Haritanın görünen penceresi (harita birimi): merkez ve genişlik. Yükseklik ekran oranından gelir. */
export interface View {
  cx: number;
  cy: number;
  w: number;
}

/** Şehir düzeyi ile dünya düzeyi arasındaki yakınlaştırma sınırları (viewBox genişliği). */
export const MIN_W = 120;
export const MAX_W = 2400;
/** Sürüklemenin dokunma sayılmadığı eşik (ekran pikseli). */
export const TAP_SLOP = 6;

const [X0, Y0] = project([-135, 78]);
const [X1, Y1] = project([165, -50]);
export const BOUNDS = { x0: X0, y0: Y0, x1: X1, y1: Y1 };

export const clampW = (w: number) => Math.min(MAX_W, Math.max(MIN_W, w));

/** Görünümü sınırlar içinde tutar; aspect = ekran yüksekliği / genişliği. */
export function clampView(v: View, aspect: number): View {
  const w = clampW(v.w);
  const h = w * aspect;
  const axis = (c: number, size: number, lo: number, hi: number) => (size >= hi - lo ? (lo + hi) / 2 : Math.min(hi - size / 2, Math.max(lo + size / 2, c)));
  return { w, cx: axis(v.cx, w, BOUNDS.x0, BOUNDS.x1), cy: axis(v.cy, h, BOUNDS.y0, BOUNDS.y1) };
}

/**
 * (fx, fy) ekran noktasının altındaki harita noktası sabit kalacak şekilde ölçekler.
 * factor < 1 yakınlaştırır. sw/sh: ekran boyutu.
 */
export function zoomAt(v: View, factor: number, fx: number, fy: number, sw: number, sh: number): View {
  const k = v.w / sw;
  const mx = v.cx + (fx - sw / 2) * k;
  const my = v.cy + (fy - sh / 2) * k;
  const w = clampW(v.w * factor);
  const k2 = w / sw;
  return { w, cx: mx - (fx - sw / 2) * k2, cy: my - (fy - sh / 2) * k2 };
}

/** Bellekli katmanların her karede yeniden çizilmemesi için k'yı iki anlamlı basamağa yuvarlar. */
export function quantize(k: number): number {
  if (!(k > 0)) return k;
  const p = Math.pow(10, Math.floor(Math.log10(k)) - 1);
  return Math.round(k / p) * p;
}

/** İki görünüm arası geçiş: merkez doğrusal, genişlik logaritmik. */
export function lerpView(a: View, b: View, t: number): View {
  return { cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, w: Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * t) };
}

/** Ekran boyutu (piksel). */
export interface Size {
  w: number;
  h: number;
}

/** Haritanın üstündeki yüzen panellerin kapladığı kenar payları (ekran pikseli). */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Taşma payı: SVG görünen alandan her yönde bu oranda büyük çizilir; kaydırırken
 * kenarda boşluk yerine önceden çizilmiş harita görünür.
 */
export const OVERSCAN = 0.25;

/** Taşmalı çizim kutusu: viewBox (harita birimi), k (harita birimi / piksel) ve katmanın ekran yerleşimi. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  k: number;
  /** Katmanın kap içindeki sol/üst kayması ve piksel boyutu. */
  left: number;
  top: number;
  pw: number;
  ph: number;
}

export function overscanBox(v: View, s: Size, m = OVERSCAN): Box {
  const k = v.w / s.w;
  const pw = s.w * (1 + 2 * m);
  const ph = s.h * (1 + 2 * m);
  return { k, pw, ph, left: -s.w * m, top: -s.h * m, w: pw * k, h: ph * k, x: v.cx - (pw * k) / 2, y: v.cy - (ph * k) / 2 };
}

/**
 * Çizilmiş (committed) görünümü canlı görünüme taşıyan yerel dönüşüm. Kap merkezli ölçek:
 * transform: [translateX, translateY, scale] sırasıyla uygulanır.
 */
export function stageTransform(c: View, live: View, s: Size): { tx: number; ty: number; s: number } {
  const kl = live.w / s.w;
  return { s: c.w / live.w, tx: (c.cx - live.cx) / kl, ty: (c.cy - live.cy) / kl };
}

/** Canlı görünüm, taşmalı çizimin içinde mi (kenarda boşluk görünmez)? */
export function covers(c: View, live: View, s: Size, m = OVERSCAN): boolean {
  const kc = c.w / s.w;
  const kl = live.w / s.w;
  const hx = (s.w * (1 + 2 * m) * kc) / 2 - (s.w * kl) / 2;
  const hy = (s.h * (1 + 2 * m) * kc) / 2 - (s.h * kl) / 2;
  return Math.abs(live.cx - c.cx) <= hx + 0.01 && Math.abs(live.cy - c.cy) <= hy + 0.01;
}

/** Yeniden çizim gerekli mi: boşluk görünecek ya da ölçek çizimi bulanıklaştıracak kadar büyüdü. */
export function needsCommit(c: View, live: View, s: Size): boolean {
  const scale = c.w / live.w;
  return scale > 2.2 || scale < 0.55 || !covers(c, live, s);
}

/** İki görünümü birden kapsayan görünüm (geçiş animasyonunda boşluk görünmesin diye). */
export function unionView(a: View, b: View, s: Size): View {
  const ar = s.h / s.w;
  const x0 = Math.min(a.cx - a.w / 2, b.cx - b.w / 2);
  const x1 = Math.max(a.cx + a.w / 2, b.cx + b.w / 2);
  const y0 = Math.min(a.cy - (a.w * ar) / 2, b.cy - (b.w * ar) / 2);
  const y1 = Math.max(a.cy + (a.w * ar) / 2, b.cy + (b.w * ar) / 2);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: clampW(Math.max(x1 - x0, (y1 - y0) / ar)) };
}

/** Boş alanın (kenar payları dışı) merkezinin ekran merkezinden kayması ve boyutu. */
export function freeArea(s: Size, ins: Insets) {
  const w = Math.max(40, s.w - ins.left - ins.right);
  const h = Math.max(40, s.h - ins.top - ins.bottom);
  return { w, h, dx: ins.left + w / 2 - s.w / 2, dy: ins.top + h / 2 - s.h / 2 };
}

/** Harita kutusunu (harita birimi) boş alana sığdıran görünüm. */
export function frameBox(b: { x0: number; y0: number; x1: number; y1: number }, s: Size, ins: Insets): View {
  const f = freeArea(s, ins);
  const k = Math.max((b.x1 - b.x0) / f.w, (b.y1 - b.y0) / f.h);
  const w = clampW(k * s.w);
  const kk = w / s.w;
  return clampView({ w, cx: (b.x0 + b.x1) / 2 - f.dx * kk, cy: (b.y0 + b.y1) / 2 - f.dy * kk }, s.h / s.w);
}

/** Harita noktasını boş alanın ortasına getiren görünüm. */
export function centerOn([x, y]: [number, number], w: number, s: Size, ins: Insets): View {
  const f = freeArea(s, ins);
  const k = clampW(w) / s.w;
  return clampView({ w: clampW(w), cx: x - f.dx * k, cy: y - f.dy * k }, s.h / s.w);
}

export const sameView = (a: View, b: View) => Math.abs(a.cx - b.cx) < 1e-3 && Math.abs(a.cy - b.cy) < 1e-3 && Math.abs(a.w - b.w) < 1e-3;
