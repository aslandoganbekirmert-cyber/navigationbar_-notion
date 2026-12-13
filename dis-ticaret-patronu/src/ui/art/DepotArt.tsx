/**
 * Depo sahneleri (docs/prototip-kaynak/ciz.js: depo): liman ardiyesi, kiralık depo, kendi lojistik merkezin.
 * Büyüklük binanın genişliğini ve kapı/rampa sayısını belirler. Gece, yazı yok. En/boy ≈ 2.4:1.
 */
import { memo, useMemo } from 'react';
import Svg from 'react-native-svg';

import { commonDefs, f, Ink, nightSky, shadow, useArtId } from './kit';
import { drawTruck, KONT } from './VehicleArt';

const ALTIN = '#e2b65c';
const G = 222;
type Size = 'kucuk' | 'orta' | 'buyuk';
const SCALE: Record<Size, number> = { kucuk: 0.72, orta: 0.86, buyuk: 1 };

function ground(k: Ink) {
  k.g({ transform: 'translate(0 -32)' }, () => nightSky(k, 700, 292, { moon: [640, 34], seed: 17, top: '#050B16', bottom: '#1A2E4A' }));
  k.rect(0, G, 700, 38, '#121A26');
  k.rect(0, G, 700, 1.5, '#2e3a4b');
  shadow(k, 350, G + 1, 330, 6);
}

/** Projektör direği ve ışık konisi. */
function floodlight(k: Ink, x: number, h: number) {
  k.lg('cone', [
    [0, '#FFE2A0', 0.28],
    [1, '#FFE2A0', 0],
  ]);
  k.path(`M${x - 4} ${G - h + 6} L${x - 70} ${G} L${x + 70} ${G} L${x + 4} ${G - h + 6} Z`, k.u('cone'));
  k.rect(x - 1.5, G - h, 3, h, '#2a3446');
  k.rect(x - 8, G - h - 2, 16, 6, '#3a4658', { rx: 1 });
  k.rect(x - 6, G - h + 3, 12, 2, '#FFF1C8');
}

function ardiye(k: Ink, size: Size) {
  const cols = { kucuk: 11, orta: 15, buyuk: 18 }[size];
  const rows = { kucuk: 3, orta: 4, buyuk: 4 }[size];
  const x0 = 350 - (cols * 34) / 2;
  /* arka planda rıhtım vinçleri ve deniz */
  k.rect(0, G - 40, 700, 40, '#0A1A2E');
  let sts = '';
  for (const cx of [90, 560, 640]) {
    sts += `M${cx} ${G - 40}V${G - 150}h6V${G - 40}Z M${cx + 40} ${G - 40}V${G - 150}h6V${G - 40}Z`;
    sts += `M${cx - 50} ${G - 150}h150v8h-150Z M${cx + 3} ${G - 150}L${cx + 23} ${G - 190}L${cx + 43} ${G - 150}Z`;
  }
  k.path(sts, '#13233A');
  k.dots([
    [113, G - 192, 1.6],
    [583, G - 192, 1.6],
    [663, G - 192, 1.6],
  ], '#ff3b30');
  floodlight(k, x0 - 20, 150);
  floodlight(k, x0 + cols * 34 + 20, 150);
  const byColor = new Map<string, [number, number, number, number][]>();
  const all: [number, number, number, number][] = [];
  const ribs: [number, number, number, number][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c % 3 === 1) continue;
      const x = x0 + c * 34,
        y = G - (r + 1) * 22;
      const col = KONT[(c * 7 + r * 3 + ((c * r) % 5)) % KONT.length];
      if (!byColor.has(col)) byColor.set(col, []);
      byColor.get(col)!.push([x, y, 32, 21]);
      all.push([x, y, 32, 1.2]);
      for (let i = 3; i < 32; i += 3) ribs.push([x + i, y + 2, 1.4, 18]);
    }
  byColor.forEach((list, col) => k.rects(list, col));
  k.rects(ribs, '#000', { opacity: 0.18 });
  k.rects(all, '#fff', { opacity: 0.2 });
  /* gece karartma */
  k.rect(x0, G - rows * 22, cols * 34, rows * 22, '#061020', { opacity: 0.25 });
  /* portal vinç */
  const kx = x0 + cols * 34 * 0.3,
    kw = cols * 34 * 0.45;
  k.rects([
    [kx, 70, 8, G - 70],
    [kx + kw, 70, 8, G - 70],
  ], ALTIN);
  k.rect(kx - 6, 62, kw + 20, 12, '#d0a24a');
  k.rect(kx + kw * 0.42, 74, 28, 18, '#13213a');
  k.rect(kx + kw * 0.42 + 6, 78, 16, 8, '#F2CE7C', { opacity: 0.85 });
  k.line(`M${f(kx + kw * 0.42 + 14)} 92 V140`, '#c9d1dc', 1.2);
  k.rect(kx + kw * 0.42 - 2, 140, 34, 6, '#3a414b');
  k.circle(kx + 4, 60, 2, '#ff3b30');
  k.circle(kx + kw + 4, 60, 2, '#ff3b30');
}

function kira(k: Ink, size: Size) {
  const s = SCALE[size];
  const half = 260 * s,
    L = 350 - half,
    R = 350 + half,
    top = G - 102 * s - 30;
  k.lg('esk', [
    [0, '#8f8a7c'],
    [1, '#5e5a50'],
  ]);
  const bina = `M${f(L)} ${G} V${f(top + 28 * s)} L350 ${f(top)} L${f(R)} ${f(top + 28 * s)} V${G} Z`;
  k.path(bina, k.u('esk'));
  /* oluklu sac */
  const ribs: [number, number, number, number][] = [];
  for (let x = L; x < R; x += 6) ribs.push([x, top + 30 * s, 2.5, G - top - 30 * s]);
  k.rects(ribs, '#000', { opacity: 0.14 });
  k.line(`M${f(L - 6)} ${f(top + 30 * s)} L350 ${f(top - 4)} L${f(R + 6)} ${f(top + 30 * s)}`, '#4a473f', 5);
  const doors = { kucuk: 2, orta: 3, buyuk: 4 }[size];
  const dw = 80 * s,
    gap = (R - L - doors * dw) / (doors + 1);
  const slats: [number, number, number, number][] = [];
  const dr: [number, number, number, number][] = [];
  for (let i = 0; i < doors; i++) {
    const x = L + gap + i * (dw + gap);
    dr.push([x, G - 70 * s, dw, 70 * s]);
    for (let j = 0; j < 11; j++) slats.push([x, G - 70 * s + j * 6.3 * s, dw, 1]);
    k.rect(x - 4, G - 74 * s, dw + 8, 4, '#4c4a44');
    /* kapı üstü lamba */
    k.rect(x + dw / 2 - 5, G - 82 * s, 10, 3, '#FFF1C8');
  }
  k.lg('dl', [
    [0, '#FFE2A0', 0.16],
    [1, '#FFE2A0', 0],
  ]);
  k.rects(dr, '#2e3238');
  k.rects(slats, '#000', { opacity: 0.35 });
  for (let i = 0; i < doors; i++) {
    const x = L + gap + i * (dw + gap);
    k.path(`M${f(x + dw / 2 - 5)} ${f(G - 79 * s)} L${f(x - 6)} ${G} L${f(x + dw + 6)} ${G} L${f(x + dw / 2 + 5)} ${f(G - 79 * s)} Z`, k.u('dl'));
  }
  /* kiralık levhası (yazısız kırmızı pano) */
  k.rect(350 - 70 * s, top + 36 * s, 140 * s, 22 * s, '#b8322a', { rx: 2 });
  k.rect(350 - 56 * s, top + 44 * s, 112 * s, 3, '#f4f1e8', { opacity: 0.8 });
  k.rect(350 - 40 * s, top + 50 * s, 80 * s, 2, '#f4f1e8', { opacity: 0.6 });
  /* yaya kapısı, bariyer babaları */
  k.rect(R - 40 * s, G - 46 * s, 22 * s, 46 * s, '#4c4a44');
  k.rects([
    [L - 22, 200, 4, 22],
    [R + 18, 200, 4, 22],
  ], '#ffb000');
  k.rects([
    [L - 22, 206, 4, 3],
    [R + 18, 206, 4, 3],
  ], '#1a1a1a');
}

function mulk(k: Ink, size: Size) {
  const s = SCALE[size];
  const renk = '#1E3555';
  k.lg('dv', [
    [0, '#c9d0da'],
    [1, '#8e99a8'],
  ]);
  k.lg('cam', [
    [0, '#2a4a70'],
    [0.5, '#16304e'],
    [1, '#0b1a2e'],
  ]);
  const docks = { kucuk: 4, orta: 6, buyuk: 8 }[size];
  const L = 40,
    officeW = 110 * s,
    R = 670 - officeW;
  const H = 138 * s,
    top = G - H;
  k.rect(L, top, R - L, H, k.u('dv'));
  const pn: [number, number, number, number][] = [];
  for (let y = top + 13; y < G; y += 14) pn.push([L, y, R - L, 1]);
  k.rects(pn, '#000', { opacity: 0.18 });
  k.rect(L, top - 14 * s, R - L, 26 * s - 12 * s + 14 * s, renk);
  k.rect(L, top + 12 * s, R - L, 3, ALTIN);
  /* çatı klima üniteleri */
  const ac: [number, number, number, number][] = [];
  for (let i = 0; i < Math.ceil(docks / 2); i++) ac.push([L + 40 + i * 70, top - 24 * s, 40, 10]);
  k.rects(ac, '#5d6878');
  /* soğuk oda bölümü */
  const coldW = size === 'kucuk' ? 0 : 100 * s;
  const dockEnd = R - coldW - 10;
  const dw = Math.min(50, (dockEnd - L - 20) / docks - 14);
  for (let i = 0; i < docks; i++) {
    const x = L + 20 + i * (dw + 14);
    if (x + dw > dockEnd) break;
    const dh = Math.min(54, H * 0.42);
    k.rect(x - 3, G - 28 - dh - 4, dw + 6, 4, '#20252c');
    k.rect(x, G - 28 - dh, dw, dh, '#2a3038');
    const sl: [number, number, number, number][] = [];
    for (let j = 0; j < 9; j++) sl.push([x, G - 28 - dh + j * (dh / 9), dw, 1]);
    k.rects(sl, '#000', { opacity: 0.35 });
    k.rects([
      [x - 4, G - 28 - dh - 4, 4, dh + 4],
      [x + dw, G - 28 - dh - 4, 4, dh + 4],
    ], '#111');
    k.rect(x - 2, G - 28, dw + 4, 28, '#3a414b');
    k.rect(x + dw / 2 - 4, G - 24, 8, 6, i < 2 ? '#3ecf8e' : '#d0312d');
  }
  if (coldW) {
    const cx = R - coldW - 4;
    k.rect(cx, top + 36 * s, coldW, G - top - 36 * s, '#c7d6e4');
    k.rect(cx, top + 36 * s, coldW, 14, '#2f6fd6');
    k.line(`M${f(cx + coldW / 2)} ${f(top + 66 * s)} v24 M${f(cx + coldW / 2 - 10)} ${f(top + 72 * s)} l20 12 M${f(cx + coldW / 2 - 10)} ${f(top + 84 * s)} l20 -12`, '#2f6fd6', 2.4, { strokeLinecap: 'round' });
    k.rect(cx + coldW / 2 - 24, G - 50, 48, 50, '#a9bccd', { stroke: '#7f98b0', strokeWidth: 1 });
  }
  /* cam ofis bloğu */
  const ox = R,
    oy = G - 162 * s;
  k.rect(ox, oy, officeW, G - oy, k.u('cam'));
  const floors = Math.floor((G - oy) / 27);
  const lit: [number, number, number, number][] = [];
  for (let r = 0; r < floors; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c) % 4 !== 1) lit.push([ox + 4 + c * (officeW / 3), oy + 6 + r * 27, officeW / 3 - 8, 15]);
  k.rects(lit, '#F2CE7C', { opacity: 0.55 });
  const mull: [number, number, number, number][] = [];
  for (let r = 0; r <= floors; r++) mull.push([ox, oy + r * 27, officeW, 2]);
  mull.push([ox + officeW / 3, oy, 2, G - oy], [ox + (officeW * 2) / 3, oy, 2, G - oy]);
  k.rects(mull, '#8e99a8');
  k.rect(ox, oy - 6, officeW, 6, renk);
  k.rect(ox + officeW / 2 - 17, G - 32, 34, 32, '#0b1420');
  k.rect(ox + officeW / 2 - 5, G - 36, 10, 4, ALTIN);
  /* yanaşmış tır */
  const ts = 0.34;
  k.g({ transform: `translate(${f(L + 4 - 60 * ts)} ${f(G - 228 * ts + 2)}) scale(${ts})` }, () =>
    drawTruck(k, { kab: 'yuksek', dorse: 'konteyner', renk: '#8F3A2C', kamera: true, etek: true }, '#8F3A2C'),
  );
  floodlight(k, 24, 170);
}

function build(k: Ink, kind: 'ardiye' | 'kira' | 'mulk', size: Size) {
  commonDefs(k);
  ground(k);
  if (kind === 'ardiye') ardiye(k, size);
  else if (kind === 'kira') kira(k, size);
  else mulk(k, size);
}

export const DepotArt = memo(function DepotArt({ kind, size = 'orta', width }: { kind: 'ardiye' | 'kira' | 'mulk'; size?: Size; width: number }) {
  const id = useArtId('d');
  const kids = useMemo(() => {
    const k = new Ink(id);
    build(k, kind, size);
    return k.render();
  }, [id, kind, size]);
  return (
    <Svg width={width} height={width / 2.4} viewBox="0 -32 700 292" preserveAspectRatio="xMidYMid slice">
      {kids}
    </Svg>
  );
});
