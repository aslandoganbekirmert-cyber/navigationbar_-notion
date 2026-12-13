/**
 * Filo araçlarının yandan görünüşü (docs/prototip-kaynak/ciz.js: tir, ucak, gemi).
 * Gece sahnesi, yazı yok. En/boy ≈ 2.4:1.
 */
import { memo, useMemo } from 'react';
import Svg from 'react-native-svg';

import { VEHICLE_BY_ID } from '@/game/data/fleet';
import type { Mode } from '@/game/types';

import { commonDefs, f, hash, Ink, nightSky, shadow, ton, useArtId, wheel, type Pt } from './kit';

const VW = 480;
const VH = 200;
const ALTIN = '#e2b65c';

/* ======================= TIR ======================= */
interface TruckModel {
  kab: 'yuksek' | 'orta' | 'alcak';
  dorse: 'tente' | 'frigo' | 'konteyner';
  renk: string;
  tank?: boolean;
  dip?: boolean;
  etek?: boolean;
  kamera?: boolean;
  v8?: boolean;
  premium?: boolean;
}
const TRUCKS: Record<string, TruckModel> = {
  fortfmaks: { kab: 'yuksek', dorse: 'tente', renk: '#2F5D8A', tank: true },
  valvofx: { kab: 'yuksek', dorse: 'frigo', renk: '#2C6E7A', dip: true, etek: true },
  merkanaktor: { kab: 'yuksek', dorse: 'konteyner', renk: '#8F3A2C', kamera: true, etek: true },
  skandar: { kab: 'orta', dorse: 'tente', renk: '#0f1b2e', v8: true, etek: true, premium: true },
};

/** Tır çizimi; ciz.js koordinatlarında (0..780 × 40..250), zemin y=228. */
export function drawTruck(k: Ink, m: TruckModel, renk: string) {
  const pre = !!m.premium;
  const c = pre ? '#0f1b2e' : renk;
  const G = 228,
    wy = 207,
    wr = 21;
  const Y = { yuksek: 70, orta: 84, alcak: 104 }[m.kab];
  k.boya('k', c, pre ? 0.5 : 0.38);
  const dz = m.dorse === 'frigo' ? '#f4f6f9' : '#e6eaf0';
  k.lg('d', [
    [0, ton(dz, 0.3)],
    [0.5, dz],
    [1, ton(dz, -0.3)],
  ]);
  k.lg('l', [
    [0, c],
    [0.7, ton(c, 0.12)],
    [1, pre ? ALTIN : ton(c, 0.3)],
  ], 1, 0);
  k.lg('kr2', [
    [0, '#e9edf2'],
    [0.5, '#a8b2bf'],
    [1, '#e1e6ec'],
  ]);
  k.clip('cl', 'M63 62h560a3 3 0 0 1 3 3v112a3 3 0 0 1-3 3H63a3 3 0 0 1-3-3V65a3 3 0 0 1 3-3Z');
  k.rg('led', [
    [0, '#fff6d0', 0.9],
    [1, '#ffcf6a', 0],
  ]);
  shadow(k, 405, G + 1, 380, 8);

  /* ----- dorse ----- */
  if (m.dorse === 'konteyner') {
    k.rect(98, 177, 528, 10, '#1c2026');
    k.rect(590, 168, 36, 10, '#1c2026');
    k.rect(98, 179, 528, 3, '#3a414b');
    const kc = c;
    k.rect(110, 58, 506, 119, kc);
    const dark: [number, number, number, number][] = [];
    const lite: [number, number, number, number][] = [];
    for (let x = 110; x < 616; x += 9) {
      dark.push([x, 63, 3, 109]);
      lite.push([x + 4, 63, 3, 109]);
    }
    k.rects(dark, '#000', { opacity: 0.2 });
    k.rects(lite, '#fff', { opacity: 0.1 });
    k.rect(110, 58, 506, 119, k.u('d'), { opacity: 0.18 });
    k.rects([
      [110, 58, 506, 5],
      [110, 172, 506, 5],
    ], ton(kc, -0.35));
    k.rects([
      [110, 58, 10, 9],
      [606, 58, 10, 9],
      [110, 168, 10, 9],
      [606, 168, 10, 9],
    ], ton(kc, -0.5));
    k.rects([
      [110, 58, 6, 119],
      [610, 58, 6, 119],
    ], ton(kc, -0.3));
    /* firma şeridi (yazı yerine) */
    k.rect(150, 110, 426, 4, ALTIN, { opacity: 0.85 });
    k.rect(590, 186, 6, 26, '#2a3038');
    k.rect(584, 210, 18, 4, '#1c2026');
  } else {
    k.rect(66, 178, 556, 10, '#1d2228');
    k.rect(60, 62, 566, 118, k.u('d'), { rx: 3 });
    k.g({ clipPath: k.u('cl') }, () => {
      if (m.dorse === 'tente') {
        const a: [number, number, number, number][] = [];
        const b: [number, number, number, number][] = [];
        for (let x = 60; x < 626; x += 23) {
          a.push([x, 62, 2, 118]);
          b.push([x + 9, 62, 7, 118]);
        }
        k.rects(a, '#000', { opacity: 0.08 });
        k.rects(b, '#fff', { opacity: 0.1 });
        k.path(pre ? 'M60 162 C230 162 360 128 626 108 V180 H60Z' : 'M60 158 C260 160 420 138 626 132 V180 H60Z', k.u('l'));
        k.line(pre ? 'M60 155 C230 155 360 121 626 101' : 'M60 151 C260 153 420 131 626 125', ALTIN, pre ? 3 : 2);
      } else {
        const ribs: [number, number, number, number][] = [];
        for (let i = 1; i < 12; i++) ribs.push([60 + i * 47, 62, 1, 118]);
        k.rects(ribs, '#000', { opacity: 0.09 });
        k.path('M60 160 H626 V180 H60Z', k.u('l'));
        k.rect(60, 156, 566, 2, ALTIN);
        k.rect(60, 62, 566, 4, '#fff', { opacity: 0.6 });
      }
    });
    k.rects([
      [60, 62, 566, 6],
      [60, 174, 566, 6],
    ], k.u('kr2'));
    k.rects([
      [60, 62, 6, 118],
      [620, 62, 6, 118],
    ], '#c2cad5');
    /* firma amblemi (yazı yerine): renkli rozet */
    if (m.dorse === 'tente') {
      k.circle(343, 112, 22, c);
      k.circle(343, 112, 15, 'none', { stroke: pre ? ALTIN : ton(c, 0.6), strokeWidth: 3 });
      k.rect(300, 140, 86, 3, pre ? ALTIN : ton(c, 0.2), { opacity: 0.7 });
    } else {
      /* frigo: kar tanesi rozeti */
      k.circle(343, 110, 20, '#2f6fd6', { opacity: 0.9 });
      k.line('M343 96V124M331 103L355 117M331 117L355 103', '#fff', 2.6, { strokeLinecap: 'round' });
      k.rect(296, 138, 94, 3, '#2f6fd6', { opacity: 0.6 });
      k.rect(616, 76, 26, 66, '#e9edf2', { rx: 3 });
      k.rect(619, 80, 20, 40, '#2a3038', { rx: 2 });
      const fins: [number, number, number, number][] = [];
      for (let i = 0; i < 6; i++) fins.push([621, 83 + i * 6, 16, 2]);
      k.rects(fins, '#5d6878');
    }
    const red: [number, number, number, number][] = [];
    const wht: [number, number, number, number][] = [];
    for (let i = 0; i < 14; i++) (i % 2 ? wht : red).push([72 + i * 40, 176, 22, 4]);
    k.rects(red, '#d0312d');
    k.rects(wht, '#f2f2f2');
    if (m.dorse === 'tente') {
      const st: [number, number, number, number][] = [];
      for (let i = 0; i < 18; i++) st.push([70 + i * 31, 160, 3, 14]);
      k.rects(st, '#3a414b', { opacity: 0.35 });
    }
    const leds: [number, number, number, number][] = [];
    for (let i = 0; i < 7; i++) {
      const x = 96 + i * 80;
      if (pre) k.circle(x, 183, 6, k.u('led'));
      leds.push([x - 3, 181, 6, 4]);
    }
    k.rects(leds, pre ? '#ffd27a' : '#e39b2e');
    k.rect(60, 156, 5, 20, '#c9302c', { rx: 1.5 });
    k.rect(548, 186, 7, 24, '#3a414b');
    k.rect(542, 208, 19, 4, '#1d2228');
    if (pre) {
      k.path('M250 188 H520 V206 Q385 210 250 206Z', k.u('k'));
      k.rect(250, 194, 270, 1.5, ALTIN);
    } else {
      k.rects([
        [250, 190, 280, 4],
        [250, 199, 280, 4],
      ], '#9aa6b6');
      k.rects([
        [250, 186, 4, 18],
        [390, 186, 4, 18],
        [526, 186, 4, 18],
      ], '#4b535e');
    }
  }
  k.path('M100 190 Q108 176 178 176 Q248 176 256 190 V192 H100Z', '#15181c');
  for (const x of [132, 178, 224]) wheel(k, x, wy, wr, 'kar');
  k.rect(254, 192, 5, 24, '#111');

  /* ----- çekici ----- */
  k.rect(536, 186, 212, 11, '#1a1e23');
  k.rect(546, 180, 50, 7, '#22272e');
  const tank = !m.etek;
  if (tank) {
    k.rect(598, 186, 52, 26, k.u('kr2'), { rx: 9 });
    k.rects([
      [610, 185, 3, 28],
      [636, 185, 3, 28],
    ], '#3a414b');
  }
  if (m.v8) {
    k.rect(639, Y - 10, 7, 190 - Y, k.u('kr2'), { rx: 3 });
    k.rect(636, Y - 12, 13, 5, '#2a3038', { rx: 2 });
  } else k.path(`M640 ${Y + 6} L652 ${Y + 2} L652 168 L642 172 Z`, k.u('k'), { opacity: 0.9 });
  if (m.kab !== 'yuksek') k.path(`M652 ${Y + 2} Q658 64 700 63 L728 63 Q738 ${Y - 6} 740 ${Y + 1} Z`, k.u('k'));
  const kabin = `M650 ${Y + 9} Q650 ${Y} 659 ${Y} L729 ${Y} Q739 ${Y + 1} 741 ${Y + 11} L745 152 L748 186 L748 196 L742.6 196 A26 26 0 0 0 695.4 196 L650 196 Z`;
  k.path(kabin, k.u('k'), { stroke: ton(c, -0.6), strokeWidth: 0.6 });
  k.clip('kc', kabin);
  k.g({ clipPath: k.u('kc') }, () => {
    k.rect(650, 178, 100, 20, ton(c, -0.5), { opacity: 0.6 });
    if (pre) k.rect(650, 175, 100, 2.5, ALTIN);
  });
  const wT = m.kab === 'alcak' ? Y + 8 : Y + (m.kab === 'orta' ? 16 : 26);
  const wB = wT + 38;
  const pen = m.dip
    ? `M666 ${wT} L714 ${wT} L717 ${wB + 12} L704 ${wB + 12} L694 ${wB} L666 ${wB} Z`
    : `M666 ${wT} L714 ${wT} L716 ${wB} L666 ${wB} Z`;
  k.path(pen, k.u('cm'));
  /* kabin içi gece ışığı */
  k.path(`M668 ${wB - 8} L713 ${wB - 8} L714 ${wB} L668 ${wB} Z`, '#F2CE7C', { opacity: 0.18 });
  k.path(`M674 ${wT + 3} L688 ${wT + 3} L677 ${wB - 2} L674 ${wB - 2} Z`, '#fff', { opacity: 0.14 });
  k.path(pen, 'none', { stroke: ton(c, -0.55), strokeWidth: 1.6 });
  k.path(`M734 ${wT - 6} L741 ${wT - 4} L744 ${wB + 6} L737 ${wB + 6} Z`, k.u('cm'));
  k.path(`M661 ${wT - 6} L720 ${wT - 6} L722 ${wB + 16} Q722 186 714 190 L661 190 Z`, 'none', { stroke: ton(c, -0.5), strokeWidth: 1 });
  const grill: [number, number, number, number][] = [];
  for (let i = 0; i < Math.floor((176 - wB - 10) / 6); i++) grill.push([742, wB + 12 + i * 6, 6, 2.5]);
  k.rects(grill, pre ? k.u('kr') : ton(c, -0.45));
  k.line(`M737 ${wT + 6} L733 ${wB - 4}`, '#0b0f14', 1.6, { strokeLinecap: 'round' });
  k.rect(704, wB + 18, 11, 3.5, ton(c, -0.55), { rx: 1.5 });
  if (m.kab === 'yuksek') {
    const vents: [number, number, number, number][] = [];
    for (let i = 0; i < 5; i++) vents.push([652, wB + 18 + i * 6, 8, 2.5]);
    k.rects(vents, ton(c, -0.5));
  }
  k.path(`M722 ${Y + 2} L747 ${Y + 8} L745 ${Y + 15} L724 ${Y + 11} Z`, ton(c, -0.4));
  if (pre) {
    k.rect(694, Y - 7, 50, 6, '#1b2029', { rx: 3 });
    for (let i = 0; i < 6; i++) k.circle(699 + i * 8, Y - 4, 7, k.u('led'));
    k.dots(Array.from({ length: 6 }, (_, i) => [699 + i * 8, Y - 4, 2] as const), '#fff8dc');
    /* V8 rozeti */
    k.rect(666, wB + 14, 24, 12, '#11161d', { rx: 2, stroke: ALTIN, strokeWidth: 0.8 });
    k.rect(672, wB + 19, 12, 2, ALTIN);
  } else {
    k.rect(666, wB + 18, 30, 4, ton(c, 0.55), { rx: 1, opacity: 0.8 });
  }
  /* ön, tampon, far */
  k.path('M697 200 A24 24 0 0 1 741 200 Z', '#0d0f12');
  k.rect(740, 180, 12, 33, '#262b32', { rx: 3 });
  if (pre) k.rect(740, 180, 12, 3, k.u('kr'));
  k.rect(742, 184, 10, 8, pre || m.kamera ? '#f1f9ff' : '#efe3b6', { rx: 2 });
  /* far huzmesi */
  k.lg('beam', [
    [0, '#fff3c8', 0.35],
    [1, '#fff3c8', 0],
  ], 1, 0);
  k.path('M752 184 L800 172 L800 212 L752 192 Z', k.u('beam'));
  if (pre) k.circle(748, 188, 12, k.u('led'));
  k.rect(743, 202, 8, 4, '#e39b2e', { rx: 1 });
  /* ayna */
  if (m.kamera) {
    k.line(`M741 ${wT - 2} L757 ${wT - 5}`, '#20252c', 3, { strokeLinecap: 'round' });
    k.rect(753, wT - 10, 8, 10, '#20252c', { rx: 2 });
  } else {
    k.line(`M742 ${wT + 2} L752 ${wT - 1} M744 ${wB + 4} L752 ${wB + 4}`, '#20252c', 2.4);
    k.rect(750, wT - 8, 8, 34, pre ? k.u('kr') : '#252a31', { rx: 2 });
    k.rect(750, wB + 1, 8, 10, '#252a31', { rx: 2 });
  }
  /* basamak, etek */
  k.rects([
    [664, 198, 28, 4],
    [664, 207, 28, 4],
  ], k.u('kr2'));
  if (!tank) {
    k.path('M598 190 H662 V210 Q630 213 598 210 Z', k.u('k'));
    if (pre) k.rect(598, 199, 64, 1.5, ALTIN);
  }
  k.line('M542 202 Q545 182 568 181 Q591 182 594 202', '#121418', 5);
  k.rect(538, 198, 6, 26, '#111');
  wheel(k, 568, wy, wr, 'kar');
  wheel(k, 719, wy, wr, 'kon');
}

/* ======================= UÇAK ======================= */
interface PlaneModel {
  x0: number;
  x1: number;
  D: number;
  nose: number;
  tl: number;
  buyuk?: boolean;
}
const PLANES: Record<string, PlaneModel> = {
  boeng73f: { x0: 90, x1: 640, D: 44, nose: 68, tl: 120 },
  erbusa33f: { x0: 40, x1: 670, D: 60, nose: 86, tl: 150, buyuk: true },
};

function drawPlane(k: Ink, m: PlaneModel, renk: string) {
  const { x0, x1, D, nose: nl, tl } = m;
  const cy = 110,
    t = cy - D / 2,
    b = cy + D / 2,
    L = x1 - x0;
  const c = renk;
  const g = `M${x0} ${f(t + D * 0.24)} L${f(x0 + tl * 0.9)} ${t} L${x1 - nl} ${t} C${f(x1 - nl * 0.5)} ${t} ${f(x1 - nl * 0.2)} ${f(cy - D * 0.3)} ${f(x1 - nl * 0.05)} ${f(cy - D * 0.1)} Q${x1} ${f(cy + D * 0.04)} ${f(x1 - nl * 0.05)} ${f(cy + D * 0.18)} C${f(x1 - nl * 0.22)} ${b} ${f(x1 - nl * 0.6)} ${b} ${x1 - nl} ${b} L${x0 + tl} ${b} C${f(x0 + tl * 0.55)} ${b} ${f(x0 + tl * 0.2)} ${f(cy + D * 0.06)} ${x0} ${f(t + D * 0.38)} Z`;
  /* gece: gövde ay ışığıyla soğuk tonlu */
  k.lg('f', [
    [0, '#aeb9c8'],
    [0.1, '#e4eaf2'],
    [0.32, '#d2dae4'],
    [0.7, '#9aa6b6'],
    [1, '#55627a'],
  ]);
  k.lg('w', [
    [0, '#c3ccd8'],
    [0.5, '#8f9aab'],
    [1, '#5f6c80'],
  ], 0.3, 1);
  k.lg('wu', [
    [0, '#7a8698'],
    [1, '#a3aebd'],
  ], 0.2, 1);
  k.boya('e', c, 0.45);
  k.boya('fin', c, 0.35);
  k.clip('pcl', g);
  const wl = x0 + L * 0.56,
    ch = L * 0.17;
  const rY = cy + D * 0.26,
    tipY = cy + D * 1.65;
  const tipL = wl - ch * 1.35,
    tipT = tipL - ch * 0.3;
  k.g({ transform: `rotate(-2.5 350 ${cy})` }, () => {
    /* uzak kanat ve uzak yatay stabilize */
    k.poly([
      [wl - ch * 0.15, t + 6],
      [wl - ch * 1.1, t - D * 0.5],
      [wl - ch * 1.3, t - D * 0.5],
      [wl - ch * 0.95, t + 6],
    ], '#5f6b7d');
    k.poly([
      [x0 + tl * 0.55, t + D * 0.25],
      [x0 + tl * 0.12, t - D * 0.22],
      [x0, t - D * 0.22],
      [x0 + tl * 0.22, t + D * 0.3],
    ], '#5f6b7d');
    /* dikey kuyruk */
    const fh = D * 1.3;
    const fin = `M${f(x0 + tl * 1.25)} ${t + 1} Q${f(x0 + tl * 0.92)} ${t - 1} ${f(x0 + tl * 0.62)} ${f(t - fh * 0.45)} L${f(x0 + tl * 0.38)} ${f(t - fh)} Q${f(x0 + tl * 0.24)} ${f(t - fh - 3)} ${f(x0 + tl * 0.1)} ${f(t - fh)} L${x0 + 2} ${f(t + D * 0.24)} Z`;
    k.path(fin, k.u('fin'));
    k.clip('fc', fin);
    k.g({ clipPath: k.u('fc') }, () => {
      k.path(`M${x0 - 10} ${f(t - fh * 0.1)} L${x0 + tl} ${f(t - fh * 0.78)} L${x0 + tl} ${f(t - fh * 0.66)} L${x0 - 10} ${f(t + fh * 0.02)} Z`, ALTIN);
    });
    /* kuyruk logosu ışığı */
    k.circle(x0 + tl * 0.42, t - fh * 0.42, D * 0.16, ALTIN, { opacity: 0.9 });
    /* gövde */
    k.path(g, k.u('f'));
    k.g({ clipPath: k.u('pcl') }, () => {
      k.path(`M${x0} ${f(cy + D * 0.28)} C${x0 + L * 0.3} ${f(cy + D * 0.32)} ${x0 + L * 0.7} ${f(cy + D * 0.22)} ${x1 + 10} ${f(cy + D * 0.12)} V${b + 20} H${x0} Z`, k.u('fin'));
      k.line(`M${x0} ${f(cy + D * 0.22)} C${x0 + L * 0.3} ${f(cy + D * 0.26)} ${x0 + L * 0.7} ${f(cy + D * 0.16)} ${x1 + 10} ${f(cy + D * 0.06)}`, ALTIN, f(D * 0.045));
      k.rect(x0, t + D * 0.1, L, D * 0.05, '#fff', { opacity: 0.6 });
      const pan: [number, number, number, number][] = [];
      for (let i = 1; i < 9; i++) pan.push([x0 + tl + ((L - tl - nl) * i) / 9, t, 0.7, D]);
      k.rects(pan, '#5b6676', { opacity: 0.15 });
      /* firma bandı (yazı yerine) */
      k.rect(x0 + L * 0.3, cy - D * 0.12, L * 0.32, D * 0.12, c, { opacity: 0.85 });
    });
    k.ellipse(wl - ch * 0.45, b - D * 0.02, ch * 0.85, D * 0.13, '#8f9aab');
    /* kokpit */
    const K: Pt[] = [
      [x1 - nl * 0.47, cy - D * 0.29],
      [x1 - nl * 0.2, cy - D * 0.26],
      [x1 - nl * 0.1, cy - D * 0.13],
      [x1 - nl * 0.45, cy - D * 0.15],
    ];
    k.poly(K, k.u('cm'), { stroke: '#2a3442', strokeWidth: 0.6 });
    let fr = '';
    for (const q of [0.3, 0.55, 0.78])
      fr += `M${f(K[0][0] + (K[1][0] - K[0][0]) * q)} ${f(K[0][1] + (K[1][1] - K[0][1]) * q)}L${f(K[3][0] + (K[2][0] - K[3][0]) * q)} ${f(K[3][1] + (K[2][1] - K[3][1]) * q)}`;
    k.line(fr, '#c9d1dc', 1.6);
    /* kokpit içi ışık */
    k.poly([K[3], K[2], [K[2][0] - 2, K[2][1] - 3], [K[3][0], K[3][1] - 4]], '#7fc4ff', { opacity: 0.35 });
    /* kapılar */
    const kapi = (x: number, y: number, w: number, h: number) => {
      k.rect(x, y, w, h, 'none', { rx: f(Math.min(w, h) * 0.25), stroke: '#5d6878', strokeWidth: 0.9 });
      k.rect(x + w * 0.7, y + h * 0.45, w * 0.18, 1.6, '#5d6878');
    };
    kapi(x1 - nl - 4, t + D * 0.16, D * 0.22, D * 0.44);
    kapi(x1 - nl - D * 1.6, t + D * 0.1, D * 1.15, D * 0.58);
    kapi(x0 + tl + D * 0.3, t + D * 0.2, D * 0.2, D * 0.4);
    /* yakın yatay stabilize */
    k.poly([
      [x0 + tl * 0.66, cy + D * 0.02],
      [x0 + tl * 0.22, cy + D * 0.1],
      [x0 - tl * 0.02, cy + D * 0.62],
      [x0 + tl * 0.14, cy + D * 0.6],
    ], k.u('w'), { stroke: '#4e5a6a', strokeWidth: 0.5 });
    /* motor */
    const motor = (fx: number, my: number, nh: number) => {
      const nlen = nh * 2.3,
        rx = fx - nlen;
      k.path(
        `M${f(fx)} ${f(my - nh / 2)} C${f(fx - nlen * 0.35)} ${f(my - nh * 0.55)} ${f(rx + nlen * 0.28)} ${f(my - nh * 0.46)} ${f(rx + nlen * 0.12)} ${f(my - nh * 0.34)} L${f(rx + nlen * 0.12)} ${f(my + nh * 0.34)} C${f(rx + nlen * 0.28)} ${f(my + nh * 0.46)} ${f(fx - nlen * 0.35)} ${f(my + nh * 0.55)} ${f(fx)} ${f(my + nh / 2)} Z`,
        k.u('e'),
      );
      k.path(`M${f(rx + nlen * 0.13)} ${f(my - nh * 0.27)} L${f(rx + nlen * 0.01)} ${f(my - nh * 0.17)} L${f(rx + nlen * 0.01)} ${f(my + nh * 0.17)} L${f(rx + nlen * 0.13)} ${f(my + nh * 0.27)} Z`, '#4b5566');
      k.line(`M${f(fx - 3)} ${f(my - nh * 0.33)} C${f(fx - nlen * 0.35)} ${f(my - nh * 0.38)} ${f(rx + nlen * 0.4)} ${f(my - nh * 0.32)} ${f(rx + nlen * 0.2)} ${f(my - nh * 0.24)}`, '#fff', 2, { strokeOpacity: 0.3 });
      k.ellipse(fx, my, nh * 0.13, nh / 2, k.u('kr'));
      k.ellipse(fx + 0.8, my, nh * 0.07, nh * 0.4, '#14181e');
    };
    /* yakın kanat */
    k.poly([
      [wl, rY],
      [wl - ch, rY + D * 0.07],
      [tipT, tipY + 2],
      [tipL, tipY],
    ], k.u('wu'), { stroke: '#4e5a6a', strokeWidth: 0.6 });
    k.poly([
      [wl, rY],
      [wl - ch * 0.35, rY + D * 0.03],
      [tipL - ch * 0.08, tipY + 0.5],
      [tipL, tipY],
    ], k.u('w'));
    k.line(`M${wl} ${rY} L${f(tipL)} ${f(tipY)}`, '#fff', 1.4, { strokeOpacity: 0.5 });
    let flaps = '';
    for (const q of [0.22, 0.45, 0.68]) {
      const ex = wl - ch + (tipT - (wl - ch)) * q,
        ey = rY + D * 0.07 + (tipY + 2 - (rY + D * 0.07)) * q;
      flaps += `M${f(ex + 10)} ${f(ey - 3)}L${f(ex - 10)} ${f(ey + 3)}`;
    }
    k.line(flaps, '#6d7888', 3.2, { strokeLinecap: 'round' });
    k.path(`M${f(tipL)} ${f(tipY)} L${f(tipL - ch * 0.1)} ${f(tipY - D * 0.45)} L${f(tipL - ch * 0.22)} ${f(tipY - D * 0.45)} L${f(tipT)} ${f(tipY + 2)} Z`, k.u('fin'));
    /* seyir fenerleri */
    k.circle(tipL - 1, tipY + 1, 9, '#ff3b30', { opacity: 0.22 });
    k.circle(tipL - 1, tipY + 1, 2.6, '#ff5a4a');
    const q = 0.36;
    const lx = wl + (tipL - wl) * q,
      ly = rY + (tipY - rY) * q;
    const nh = D * (m.buyuk ? 0.6 : 0.5),
      fx = lx + nh * 1.35,
      my = ly + nh * 0.58;
    k.poly([
      [lx + 4, ly - 1],
      [lx - nh * 0.9, ly + 2],
      [lx - nh * 0.6, my - nh * 0.3],
      [fx - nh * 0.9, my - nh * 0.4],
    ], '#6d7888');
    motor(fx, my, nh);
    k.circle(wl - ch * 0.4, t - 0.5, 6, '#ff3b30', { opacity: 0.25 });
    k.dots([
      [wl - ch * 0.4, t - 0.5, 1.8],
      [wl - ch * 0.4, b + 0.5, 1.8],
    ], '#ff3b30');
    k.circle(x0 + 4, t + D * 0.3, 2, '#fff', { opacity: 0.9 });
  });
}

/* ======================= GEMİ ======================= */
interface ShipModel {
  xs: number;
  xb: number;
  hd: number;
  kat: number;
  cw: number;
  vinc?: boolean;
}
const SHIPS: Record<string, ShipModel> = {
  besleyici: { xs: 170, xb: 760, hd: 32, kat: 4, cw: 25, vinc: true },
  panamaks: { xs: 90, xb: 820, hd: 38, kat: 5, cw: 21 },
};
export const KONT = ['#a3492a', '#2f5d8a', '#3e7d5a', '#c29a45', '#7c838e', '#8f3a2c', '#2c6e7a', '#5a4a8a', '#b8b2a6', '#d0d4da'];

function drawShip(k: Ink, m: ShipModel, renk: string) {
  const { xs, xb, hd } = m,
    W = 200,
    dk = W - hd;
  const c = renk;
  const govde = `M${xs + 16} ${W + 20} L${xs + 4} ${W - 6} L${xs} ${dk - 4} L${xb - 70} ${dk} Q${xb - 24} ${dk - 7} ${xb} ${dk - 12} C${xb + 6} ${dk + hd * 0.4} ${xb - 8} ${W} ${xb - 30} ${W + 20} Z`;
  k.lg('h', [
    [0, ton(c, 0.3)],
    [0.55, c],
    [1, ton(c, -0.55)],
  ]);
  k.lg('w', [
    [0, '#d9dee6'],
    [1, '#9aa5b4'],
  ], 1, 0);
  k.clip('scl', govde);
  /* konteynerler (renk başına tek path) */
  const cw = m.cw,
    ch = cw * 0.52 > 13 ? 13 : Math.max(9, cw * 0.55);
  const bas = xs + 92,
    son = xb - 70;
  const byColor = new Map<string, [number, number, number, number][]>();
  const tops: [number, number, number, number][] = [];
  const lash: [number, number, number, number][] = [];
  let bay = 0;
  for (let x = bas; x + cw < son; x += cw + 1.2 + (bay % 2 ? 3 : 0), bay++) {
    const kalan = (son - x) / (son - bas);
    const kat = m.kat - (kalan < 0.08 ? 2 : kalan < 0.16 ? 1 : 0) - (m.vinc && bay % 6 === 5 ? m.kat : 0);
    for (let r = 0; r < kat; r++) {
      const y = dk - (r + 1) * (ch + 0.6);
      const benim = (bay * 7 + r * 3) % 11 === 0 || (bay * 3 + r) % 13 === 0;
      const col = benim ? c : KONT[(bay * 5 + r * 3 + ((bay * r) % 4)) % KONT.length];
      if (!byColor.has(col)) byColor.set(col, []);
      byColor.get(col)!.push([x, y, cw, ch]);
      tops.push([x, y, cw, 1]);
    }
    if (bay % 2 === 1) lash.push([x + cw + 0.4, dk - 2 * (ch + 0.6), 1.4, 2 * (ch + 0.6)]);
  }
  byColor.forEach((list, col) => k.rects(list, col));
  /* gece: konteynerleri biraz karart */
  const all = Array.from(byColor.values()).flat();
  k.rects(all, '#061020', { opacity: 0.28 });
  k.rects(tops, '#fff', { opacity: 0.18 });
  k.rects(lash, ALTIN, { opacity: 0.55 });
  if (m.vinc) {
    for (const vx of [xs + 92 + 5 * (cw + 2.7), xs + 92 + 11 * (cw + 2.7) + 4]) {
      k.rect(vx, dk - 52, 10, 52, ALTIN);
      k.rect(vx - 4, dk - 62, 18, 12, '#d0a24a');
      k.rect(vx + 2, dk - 60, 6, 5, '#13213a');
      k.line(`M${vx + 10} ${dk - 56} L${vx + 78} ${dk - 104}`, ALTIN, 4);
      k.line(`M${vx + 5} ${dk - 62} L${vx + 78} ${dk - 104} M${vx + 78} ${dk - 104} V${dk - 70}`, '#c9d1dc', 0.8);
    }
  }
  /* köprü üstü */
  const kx = xs + 22;
  const kh = hd + m.kat * 13 + 26;
  const kw = 62;
  k.rect(kx, dk - kh + 8, kw, kh - 8, k.u('w'));
  k.rect(kx - 12, dk - kh + 8, kw + 24, 7, '#c9d0da');
  k.rect(kx - 10, dk - kh + 10, kw + 20, 3, '#F2CE7C', { opacity: 0.9 });
  const katS = Math.floor((kh - 20) / 11);
  const lit: [number, number, number, number][] = [];
  const dark: [number, number, number, number][] = [];
  for (let i = 0; i < katS; i++) (i === 0 || i % 3 === 1 ? lit : dark).push([kx + 5, dk - kh + 20 + i * 11, kw - 10, 3.5]);
  k.rects(dark, '#1a2a42');
  k.rects(lit, '#F2CE7C', { opacity: 0.85 });
  k.line(`M${kx + kw / 2} ${dk - kh + 8} V${dk - kh - 14} M${kx + kw / 2 - 8} ${dk - kh - 8} H${kx + kw / 2 + 8}`, '#c9d1dc', 1.6);
  k.circle(kx + kw / 2, dk - kh - 15, 5, '#fff', { opacity: 0.25 });
  k.circle(kx + kw / 2, dk - kh - 15, 1.8, '#fff');
  /* baca */
  const bx = kx - 6;
  const bh = kh - 24;
  k.path(`M${bx} ${dk} L${bx + 2} ${dk - bh} L${bx + 26} ${dk - bh} L${bx + 26} ${dk}Z`, c);
  k.rect(bx + 1.5, dk - bh + 8, 24.5, 9, ALTIN);
  k.rect(bx + 1, dk - bh - 3, 26, 4, '#1a1e23');
  k.path(`M${kx + kw} ${dk - 40} H${kx + kw + 16} Q${kx + kw + 18} ${dk - 32} ${kx + kw + 10} ${dk - 28} H${kx + kw + 4}Z`, '#f07d2a');
  /* gövde */
  k.path(govde, k.u('h'));
  k.g({ clipPath: k.u('scl') }, () => {
    k.rect(0, W - 8, 900, 30, '#7a2620');
    k.rect(0, W - 12, 900, 4, '#111');
    k.rect(0, dk, 900, 3, '#fff', { opacity: 0.35 });
    k.rect(xs + 120, dk + hd * 0.38, xb - xs - 260, 4, ALTIN, { opacity: 0.8 });
  });
  k.path(`M${xb - 76} ${dk - 1} L${xb - 70} ${dk - 10} L${xb + 2} ${dk - 18} L${xb} ${dk - 12} Q${xb - 24} ${dk - 7} ${xb - 70} ${dk}Z`, k.u('h'));
  k.rects([
    [xb - 30, dk - 34, 2, 22],
    [xb - 36, dk - 30, 14, 2],
  ], '#c9d1dc');
  k.circle(xb - 29, dk - 36, 5, '#fff', { opacity: 0.3 });
  k.circle(xb - 29, dk - 36, 1.6, '#fff');
  k.circle(xb - 34, dk + 8, 3, '#0a0d11');
  /* güverte ışıkları */
  const deck: [number, number, number][] = [];
  for (let x = xs + 100; x < xb - 80; x += 46) deck.push([x, dk - 1, 1.3]);
  k.dots(deck, '#F2CE7C', { opacity: 0.8 });
}

/* ======================= TREN / RO-RO (yedek) ======================= */
function drawTrain(k: Ink, renk: string) {
  /* ciz.js ölçeğinde (780 genişlik, zemin 228) */
  k.rect(20, 220, 760, 4, '#3a414b');
  const ties: [number, number, number, number][] = [];
  for (let x = 20; x < 780; x += 18) ties.push([x, 223, 9, 4]);
  k.rects(ties, '#2a2f36');
  for (const [x0, w] of [
    [40, 190],
    [240, 190],
  ] as const) {
    k.rect(x0, 120, w, 80, '#5a4a8a', { rx: 3 });
    k.rect(x0, 120, w, 6, ton('#5a4a8a', 0.3));
    const rib: [number, number, number, number][] = [];
    for (let x = x0 + 10; x < x0 + w; x += 14) rib.push([x, 126, 2, 70]);
    k.rects(rib, '#000', { opacity: 0.2 });
    wheel(k, x0 + 30, 206, 14, 'kar');
    wheel(k, x0 + w - 30, 206, 14, 'kar');
  }
  k.boya('lok', renk, 0.4);
  k.path('M440 200 V110 Q440 96 456 96 H690 Q730 96 748 140 L760 200 Z', k.u('lok'));
  k.path('M700 106 H722 Q736 112 744 140 H700 Z', k.u('cm'));
  k.rect(456, 150, 300, 6, ALTIN);
  const win: [number, number, number, number][] = [];
  for (let x = 470; x < 680; x += 40) win.push([x, 112, 26, 22]);
  k.rects(win, '#F2CE7C', { opacity: 0.7 });
  for (const x of [480, 530, 640, 690]) wheel(k, x, 206, 15, 'kar');
  k.rect(752, 170, 8, 8, '#fff3c8', { rx: 2 });
}

function drawRoro(k: Ink, renk: string) {
  const W = 200;
  k.boya('rh', renk, 0.35);
  k.path('M110 220 L100 150 L760 150 Q800 150 810 172 L780 220 Z', k.u('rh'));
  k.rect(100, 70, 640, 80, '#d9dee6');
  k.rect(100, 70, 640, 6, '#c9d0da');
  const win: [number, number, number, number][] = [];
  for (let x = 120; x < 720; x += 30) win.push([x, 92, 16, 6]);
  k.rects(win, '#F2CE7C', { opacity: 0.75 });
  k.rect(100, 126, 640, 3, ALTIN);
  k.rect(600, 40, 110, 30, '#e6eaf0');
  k.rect(606, 48, 98, 6, '#F2CE7C', { opacity: 0.85 });
  k.rect(150, 34, 30, 36, renk);
  k.rect(150, 42, 30, 7, ALTIN);
  k.rect(100, W - 8, 700, 8, '#7a2620');
}

/* ======================= sahne ======================= */
type Kind = 'tir' | 'ucak' | 'gemi' | 'tren' | 'roro';
const DEFAULT_COLOR: Record<Kind, string> = { tir: '#2F5D8A', ucak: '#13213A', gemi: '#1E3555', tren: '#5A4A8A', roro: '#1E3555' };

function resolve(modelId: string): { kind: Kind; model?: TruckModel | PlaneModel | ShipModel } {
  if (TRUCKS[modelId]) return { kind: 'tir', model: TRUCKS[modelId] };
  if (PLANES[modelId]) return { kind: 'ucak', model: PLANES[modelId] };
  if (SHIPS[modelId]) return { kind: 'gemi', model: SHIPS[modelId] };
  const mode: Mode | undefined = VEHICLE_BY_ID[modelId]?.mode ?? (['tir', 'ucak', 'gemi', 'tren', 'roro'].includes(modelId) ? (modelId as Mode) : undefined);
  switch (mode) {
    case 'ucak':
      return { kind: 'ucak', model: PLANES.boeng73f };
    case 'gemi':
      return { kind: 'gemi', model: SHIPS.besleyici };
    case 'tren':
      return { kind: 'tren' };
    case 'roro':
      return { kind: 'roro' };
    default:
      return { kind: 'tir', model: TRUCKS.fortfmaks };
  }
}

function roadScene(k: Ink) {
  nightSky(k, VW, VH, { moon: [404, 34], seed: 3 });
  /* uzak şehir silueti */
  let sky = '';
  const lit: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const w = 18 + hash(i) * 22,
      x = i * 31 - 6,
      h = 26 + hash(i + 40) * 50;
    sky += `M${f(x)} 172V${f(172 - h)}h${f(w)}V172Z`;
    for (let j = 0; j < 4; j++) if (hash(i * 9 + j) > 0.55) lit.push([x + 4 + (j % 2) * 8, 172 - h + 6 + Math.floor(j / 2) * 9, 3, 3]);
  }
  k.path(sky, '#0E1B2E');
  k.rects(lit, '#F2CE7C', { opacity: 0.55 });
  k.rect(0, 168, VW, 32, '#0B121D');
  k.rect(0, 168, VW, 1.5, '#24395A');
  const dash: [number, number, number, number][] = [];
  for (let i = 0; i < 12; i++) dash.push([i * 44 + 8, 186, 22, 2]);
  k.rects(dash, ALTIN, { opacity: 0.35 });
}

function seaScene(k: Ink) {
  nightSky(k, VW, VH, { moon: [70, 36], seed: 11 });
  /* uzak kıyı ışıkları */
  k.path('M0 150 Q80 138 170 144 T340 140 T480 142 V156 H0Z', '#0C182A');
  const lights: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) lights.push([hash(i + 5) * VW, 146 + hash(i + 77) * 7, 0.8]);
  k.dots(lights, '#F2CE7C', { opacity: 0.6 });
  k.lg('sea', [
    [0, '#0F2A48'],
    [1, '#050D1A'],
  ]);
  k.rect(0, 154, VW, 46, k.u('sea'));
  k.rects([
    [40, 176, 60, 1],
    [170, 188, 80, 1],
    [300, 172, 70, 1],
    [380, 192, 60, 1],
  ], '#4FC3FF', { opacity: 0.25 });
  /* ay yansıması */
  k.rects([
    [56, 160, 28, 1.2],
    [60, 166, 20, 1.2],
    [64, 172, 12, 1.2],
  ], '#F2E6C4', { opacity: 0.35 });
}

function airScene(k: Ink) {
  nightSky(k, VW, VH, { moon: [430, 30], seed: 23, top: '#050C18', bottom: '#16294A', stars: 26 });
  k.rg('cloud', [
    [0, '#3A5478', 0.55],
    [0.6, '#2A4060', 0.25],
    [1, '#2A4060', 0],
  ]);
  k.ellipse(90, 190, 170, 26, k.u('cloud'));
  k.ellipse(330, 198, 160, 18, k.u('cloud'));
  k.ellipse(400, 120, 90, 8, k.u('cloud'), { opacity: 0.6 });
}

function build(k: Ink, modelId: string, color?: string) {
  const { kind, model } = resolve(modelId);
  const renk = color ?? DEFAULT_COLOR[kind];
  commonDefs(k);
  if (kind === 'tir' || kind === 'tren') {
    roadScene(k);
    const s = 0.62;
    k.g({ transform: `translate(${f(240 - 405 * s)} ${f(172 - 228 * s)}) scale(${s})` }, () => {
      if (kind === 'tir') drawTruck(k, model as TruckModel, (model as TruckModel).premium ? '#0f1b2e' : color ?? (model as TruckModel).renk);
      else drawTrain(k, renk);
    });
  } else if (kind === 'ucak') {
    airScene(k);
    const s = 0.66;
    k.g({ transform: `translate(${f(240 - 360 * s)} ${f(96 - 110 * s)}) scale(${s})` }, () => drawPlane(k, model as PlaneModel, renk));
  } else {
    seaScene(k);
    if (kind === 'gemi') {
      const sm = model as ShipModel;
      const s = 440 / (sm.xb - sm.xs + 60);
      k.g({ transform: `translate(${f(240 - ((sm.xs + sm.xb) / 2) * s)} ${f(166 - 200 * s)}) scale(${f(s)})` }, () => drawShip(k, sm, renk));
    } else {
      const s = 0.55;
      k.g({ transform: `translate(${f(240 - 455 * s)} ${f(166 - 200 * s)}) scale(${s})` }, () => drawRoro(k, renk));
    }
    /* su hattı köpüğü */
    k.rect(0, 166, VW, 34, '#071426', { opacity: 0.55 });
    k.rect(0, 166, VW, 1, '#4FC3FF', { opacity: 0.25 });
  }
}

export const VehicleArt = memo(function VehicleArt({ modelId, width, color }: { modelId: string; width: number; color?: string }) {
  const id = useArtId('v');
  const kids = useMemo(() => {
    const k = new Ink(id);
    build(k, modelId, color);
    return k.render();
  }, [id, modelId, color]);
  return (
    <Svg width={width} height={width / 2.4} viewBox={`0 0 ${VW} ${VH}`}>
      {kids}
    </Svg>
  );
});
