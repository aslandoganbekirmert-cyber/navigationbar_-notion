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
