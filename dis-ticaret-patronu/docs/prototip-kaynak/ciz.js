/* Dış Ticaret Patronu · model çizimleri. Saf SVG metni üretir; filtre kullanmaz (react-native-svg'ye taşınabilir). */
let N = 0;
const U = (p) => p + ++N;
const f = (n) => +(+n).toFixed(1);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function ton(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))).map((v) => v.toString(16).padStart(2, '0')).join('');
}
const ST = (a) => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
const LG = (id, a, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${ST(a)}</linearGradient>`;
const RG = (id, a, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${ST(a)}</radialGradient>`;
const BOYA = (id, c, p = 0.4) => LG(id, [[0, ton(c, p)], [0.28, ton(c, 0.12)], [0.6, c], [1, ton(c, -0.55)]]);
const FONT = 'font-family="Inter,Segoe UI,Roboto,Helvetica,Arial,sans-serif"';
function T(x, y, s, o = {}) {
  return `<text x="${f(x)}" y="${f(y)}" ${FONT} font-size="${o.fs || 12}" font-weight="${o.fw || 700}" fill="${o.f || '#fff'}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}${o.st ? ` font-style="${o.st}"` : ''}>${esc(s)}</text>`;
}
const R = (x, y, w, h, fill, o = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${o}/>`;
const C = (x, y, r, fill, o = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${o}/>`;
const PA = (d, fill, o = '') => `<path d="${d}" fill="${fill}" ${o}/>`;
const PL = (pts, fill, o = '') => `<polygon points="${pts.map((q) => f(q[0]) + ',' + f(q[1])).join(' ')}" fill="${fill}" ${o}/>`;
const svg = (vb, inner, cls = '') => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const KISA = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '.' : s);

/* ---------- ortak: lastik, jant, krom, gölge ---------- */
function ortakDefs(p) {
  return (
    LG(p + 'kr', [[0, '#f7f9fc'], [0.4, '#b3bdca'], [0.5, '#5b6676'], [0.62, '#8c97a7'], [1, '#e6ebf1']]) +
    RG(p + 'ls', [[0, '#40454d'], [0.6, '#2b2f35'], [0.84, '#17191d'], [1, '#060708']]) +
    RG(p + 'al', [[0, '#ffffff'], [0.45, '#d5dbe3'], [0.8, '#97a2b1'], [1, '#5f6a7a']], 0.4, 0.35, 0.65) +
    RG(p + 'gl', [[0, '#000', 0.7], [0.55, '#000', 0.3], [1, '#000', 0]]) +
    LG(p + 'cm', [[0, '#6f8db1'], [0.38, '#2a405e'], [0.7, '#121e30'], [1, '#070b12']], 0.3, 1)
  );
}
const golge = (p, cx, cy, rx, ry) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${p}gl)"/>`;
function kol(x, y, a, r1, r2, w1, w2) {
  const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
  return [[x + c * r1 + px * w1, y + s * r1 + py * w1], [x + c * r2 + px * w2, y + s * r2 + py * w2], [x + c * r2 - px * w2, y + s * r2 - py * w2], [x + c * r1 - px * w1, y + s * r1 - py * w1]];
}
function yay(x, y, r1, r2, a1, a2) {
  const P = (r, a) => f(x + r * Math.cos(a)) + ' ' + f(y + r * Math.sin(a));
  return `M${P(r2, a1)}A${f(r2)} ${f(r2)} 0 0 1 ${P(r2, a2)}L${P(r1, a2)}A${f(r1)} ${f(r1)} 0 0 0 ${P(r1, a1)}Z`;
}
/** tip: kon (kamyon ön), kar (kamyon arka), kcel (eski çelik), y5, y10, turb, cift */
function teker(p, x, y, r, tip, kal) {
  let s = C(x, y, r, `url(#${p}ls)`);
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.955)}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="${f(r * 0.05)}" stroke-dasharray="${f(r * 0.07)} ${f(r * 0.05)}"/>`;
  s += `<path d="M${f(x - r * 0.8)} ${f(y - r * 0.3)}A${f(r * 0.86)} ${f(r * 0.86)} 0 0 1 ${f(x + r * 0.15)} ${f(y - r * 0.85)}" stroke="#fff" stroke-opacity=".12" stroke-width="${f(r * 0.06)}" fill="none" stroke-linecap="round"/>`;
  if (tip[0] === 'k') {
    const rr = r * 0.63;
    if (tip === 'kcel') {
      s += C(x, y, rr, '#b6bcc4') + C(x, y, rr, '#7a6a52', 'opacity=".28"');
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 0.9)}" fill="none" stroke="#5c636d" stroke-width="${f(rr * 0.06)}"/>`;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; s += C(x + Math.cos(a) * rr * 0.62, y + Math.sin(a) * rr * 0.62, rr * 0.14, '#2a2f36'); }
      s += C(x, y, rr * 0.34, '#8d949e', 'stroke="#3a4049" stroke-width="1"');
    } else {
      s += C(x, y, rr, `url(#${p}al)`);
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 0.93)}" fill="none" stroke="#6b7686" stroke-width=".8"/>`;
      if (tip === 'kar') s += C(x, y, rr * 0.78, '#000', 'opacity=".2"');
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283 + 0.31, cx = x + Math.cos(a) * rr * 0.66, cy = y + Math.sin(a) * rr * 0.66;
        s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr * 0.1)}" ry="${f(rr * 0.17)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(cx)} ${f(cy)})" fill="#1e2329"/>`;
      }
      s += C(x, y, rr * 0.4, `url(#${p}kr)`, 'stroke="#46505c" stroke-width=".8"');
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; s += C(x + Math.cos(a) * rr * 0.3, y + Math.sin(a) * rr * 0.3, rr * 0.045, '#2b3139'); }
      if (tip === 'kon') s += C(x, y, rr * 0.2, `url(#${p}al)`, 'stroke="#59636f" stroke-width=".6"');
      else s += C(x, y, rr * 0.16, '#3a414b');
    }
    return s;
  }
  const rr = r * 0.7;
  s += C(x, y, rr, '#121417');
  s += C(x, y, rr * 0.8, '#7a818b', 'stroke="#4e555f" stroke-width="1"');
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 0.6)}" fill="none" stroke="#5c636d" stroke-width="${f(rr * 0.05)}" stroke-dasharray="1 2"/>`;
  s += PA(yay(x, y, rr * 0.5, rr * 0.8, -1.35, -0.25), kal || '#30353c');
  if (kal) s += T(x + rr * 0.48, y - rr * 0.55, '', {});
  const al = `url(#${p}al)`;
  if (tip === 'y5') for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 - 1.57; s += PL(kol(x, y, a - 0.09, rr * 0.24, rr * 0.95, rr * 0.07, rr * 0.05), al, 'stroke="#3d4550" stroke-width=".5"') + PL(kol(x, y, a + 0.09, rr * 0.24, rr * 0.95, rr * 0.07, rr * 0.05), al, 'stroke="#3d4550" stroke-width=".5"'); }
  else if (tip === 'y10') for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; s += PL(kol(x, y, a, rr * 0.22, rr * 0.95, rr * 0.06, rr * 0.035), al, 'stroke="#3d4550" stroke-width=".4"'); }
  else if (tip === 'cift') for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; s += PL(kol(x, y, a, rr * 0.22, rr * 0.95, rr * 0.1, rr * 0.13), '#2c3238', 'stroke="#7d8794" stroke-width=".7"'); }
  else if (tip === 'turb') {
    s += C(x, y, rr * 0.95, '#d4dae2', 'opacity=".95"');
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.4; s += PA(yay(x, y, rr * 0.42, rr * 0.82, a, a + 0.62), '#1d2228'); }
    s += C(x, y, rr * 0.95, 'none', `stroke="url(#${p}kr)" stroke-width="${f(rr * 0.06)}"`);
  }
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 0.97)}" fill="none" stroke="url(#${p}kr)" stroke-width="${f(rr * 0.08)}"/>`;
  s += C(x, y, rr * 0.26, tip === 'cift' ? '#2c3238' : al, 'stroke="#3d4550" stroke-width=".6"');
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 - 1.57; s += C(x + Math.cos(a) * rr * 0.16, y + Math.sin(a) * rr * 0.16, rr * 0.035, '#20252b'); }
  s += C(x, y, rr * 0.08, '#1b1f24');
  return s;
}
/* ======================= TIR ======================= */
const TIRLAR = [
  {
    id: 'bms', ad: 'BMS Tuğra 1832', esin: 'Eski yerli çekici', sinif: 'Kiralık', kab: 'alcak', eski: true, dorse: 'tente', jant: 'kcel',
    not: 'Nakliyecinin 2009 model aracı. Sen sahibi değilsin; her sefere navlun ödersin.',
    stat: { kap: 1, hiz: 2, gider: 4, itibar: 1 }, fiyat: 'Sefer başı navlun', tur: 'kira',
  },
  {
    id: 'fort', ad: 'Fort F-Maks 500', esin: 'Yerli uzun yol çekicisi', sinif: 'Giriş', kab: 'yuksek', dorse: 'tente', jant: 'kon', tank: true,
    not: 'İlk kendi tırın. Yedek parçası ucuz, servisi her ilde. Navlun yerine yakıt ve şoför maaşı ödersin.',
    stat: { kap: 3, hiz: 3, gider: 3, itibar: 2 }, fiyat: '3.400.000 ₺', tur: 'oyun',
  },
  {
    id: 'valvo', ad: 'Valvo FX 500', esin: 'İsveç uzun yol çekicisi', sinif: 'Orta', kab: 'yuksek', dorse: 'frigo', jant: 'kon', dip: true, etek: true,
    not: 'Frigorifik dorseyle gelir: meyve, ilaç, dondurulmuş gıda kontratlarını açar. Az yakar.',
    stat: { kap: 3, hiz: 4, gider: 2, itibar: 3 }, fiyat: '5.900.000 ₺', tur: 'oyun',
  },
  {
    id: 'merkan', ad: 'Merkan Aktor 1853', esin: 'Alman uzun yol çekicisi', sinif: 'Üst', kab: 'yuksek', dorse: 'konteyner', jant: 'kon', kamera: true, etek: true,
    not: 'Limandan konteyner çeker: gemiyle gelen yükü kapıdan kapıya taşır, liman ardiyesini azaltır. Ayna yerine kamera.',
    stat: { kap: 4, hiz: 4, gider: 2, itibar: 4 }, fiyat: '7.200.000 ₺', tur: 'oyun',
  },
  {
    id: 'skandar', ad: 'Skandar R 770 V8 · Altın Seri', esin: 'İsveç V8 amiral çekici', sinif: 'Altın Seri', kab: 'orta', dorse: 'tente', jant: 'kon', v8: true, etek: true, premium: true,
    not: 'Satılmaz, kazanılır. Haritada altın izle gider; +%12 hız, arıza −%50. Ligde sezonu ilk 10’da bitirene verilir.',
    stat: { kap: 4, hiz: 5, gider: 3, itibar: 5 }, fiyat: 'Lig sezon ödülü', tur: 'odul',
  },
];

function tir(m, firma, renk, sade) {
  const p = U('t');
  const F = firma.toLocaleUpperCase('tr-TR');
  const pre = m.premium, eski = m.eski;
  const c = eski ? '#d3d0c4' : pre ? '#0f1b2e' : renk;
  const altin = '#e2b65c';
  const G = 228, wy = 207, wr = 21;
  const Y = { yuksek: 70, orta: 84, alcak: 104 }[m.kab];
  let d = ortakDefs(p) + BOYA(p + 'k', c, pre ? 0.5 : 0.38) + LG(p + 'bg', [[0, '#14243b'], [1, '#0a1322']]);
  const dz = eski ? '#8b9286' : m.dorse === 'frigo' ? '#f4f6f9' : '#eef1f5';
  d += LG(p + 'd', [[0, ton(dz, 0.3)], [0.5, dz], [1, ton(dz, -0.22)]]);
  d += `<pattern id="${p}pt" width="23" height="200" patternUnits="userSpaceOnUse"><rect width="23" height="200" fill="none"/><rect x="0" width="2" height="200" fill="#000" opacity="${eski ? 0.2 : 0.07}"/><rect x="9" width="7" height="200" fill="#fff" opacity=".1"/><rect x="17" width="2" height="200" fill="#000" opacity=".04"/></pattern>`;
  d += `<pattern id="${p}kn" width="9" height="200" patternUnits="userSpaceOnUse"><rect width="9" height="200" fill="none"/><rect x="0" width="3" height="200" fill="#000" opacity=".2"/><rect x="4" width="3" height="200" fill="#fff" opacity=".1"/></pattern>`;
  d += LG(p + 'l', [[0, c], [0.7, ton(c, 0.12)], [1, pre ? altin : ton(c, 0.3)]], 1, 0);
  d += LG(p + 'kr2', [[0, '#e9edf2'], [0.5, '#a8b2bf'], [1, '#e1e6ec']]);
  d += `<clipPath id="${p}cl"><rect x="60" y="62" width="566" height="118" rx="3"/></clipPath>`;
  d += LG(p + 'dirt', [[0, '#6b5534', 0], [0.6, '#6b5534', 0.12], [1, '#4a3a22', 0.45]]);
  d += RG(p + 'led', [[0, '#fff6d0', 0.9], [1, '#ffcf6a', 0]]);
  let s = `<defs>${d}</defs>`;
  if (!sade) {
    s += R(0, 40, 780, G - 40, `url(#${p}bg)`) + R(0, G, 780, 22, '#141a23') + R(0, G, 780, 1.5, '#2b3646');
    for (let i = 0; i < 12; i++) s += R(i * 70 + 12, G + 12, 34, 2.5, '#c9a556', 'opacity=".5"');
  }
  s += golge(p, 405, G + 1, 380, 8);

  /* ----- dorse ----- */
  const kont = m.dorse === 'konteyner';
  const ax = [132, 178, 224];
  if (kont) {
    s += R(98, 177, 528, 10, '#1c2026') + R(590, 168, 36, 10, '#1c2026');
    s += R(98, 179, 528, 3, '#3a414b');
    const kc = pre ? '#13213a' : c;
    s += R(110, 58, 506, 119, kc) + R(110, 58, 506, 119, `url(#${p}kn)`);
    s += R(110, 58, 506, 119, `url(#${p}d)`, 'opacity=".18"');
    s += R(110, 58, 506, 5, ton(kc, -0.35)) + R(110, 172, 506, 5, ton(kc, -0.35));
    for (const [x, y] of [[110, 58], [606, 58], [110, 168], [606, 168]]) s += R(x, y, 10, 9, ton(kc, -0.5));
    s += R(110, 58, 6, 119, ton(kc, -0.3)) + R(610, 58, 6, 119, ton(kc, -0.3));
    s += T(363, 128, F, { fs: F.length > 18 ? 30 : 38, fw: 900, a: 'middle', ls: 2 });
    s += T(363, 150, 'DIŞ TİCARET · KONTEYNER HATTI', { fs: 10, fw: 700, a: 'middle', ls: 3, op: 0.8 });
    s += T(126, 78, 'DTPU 402118 4', { fs: 9, fw: 800, op: 0.85 }) + T(126, 90, '45G1  MAX 32.500 KG', { fs: 7, fw: 600, op: 0.65 });
    s += R(590, 186, 6, 26, '#2a3038') + R(584, 210, 18, 4, '#1c2026');
  } else {
    s += R(66, 178, 556, 10, '#1d2228');
    s += R(60, 62, 566, 118, `url(#${p}d)`, 'rx="3"');
    s += `<g clip-path="url(#${p}cl)">`;
    if (m.dorse === 'tente') {
      s += R(60, 62, 566, 118, `url(#${p}pt)`);
      if (!eski) {
        s += PA(pre ? 'M60 162 C230 162 360 128 626 108 V180 H60Z' : 'M60 158 C260 160 420 138 626 132 V180 H60Z', `url(#${p}l)`);
        s += PA(pre ? 'M60 155 C230 155 360 121 626 101' : 'M60 151 C260 153 420 131 626 125', 'none', `stroke="${altin}" stroke-width="${pre ? 3 : 2}"`);
      } else {
        s += R(60, 62, 566, 118, `url(#${p}dirt)`) + PA('M60 150 H626 V160 H60Z', '#5b6b5e', 'opacity=".5"');
      }
    } else {
      for (let i = 1; i < 12; i++) s += R(60 + i * 47, 62, 1, 118, '#000', 'opacity=".09"');
      s += PA('M60 160 H626 V180 H60Z', `url(#${p}l)`) + R(60, 156, 566, 2, altin);
      s += R(60, 62, 566, 4, '#fff', 'opacity=".6"');
    }
    s += '</g>';
    s += R(60, 62, 566, 6, eski ? '#666e76' : `url(#${p}kr2)`) + R(60, 174, 566, 6, eski ? '#5d646c' : `url(#${p}kr2)`);
    s += R(60, 62, 6, 118, eski ? '#5d646c' : '#c2cad5') + R(620, 62, 6, 118, eski ? '#5d646c' : '#c2cad5');
    if (eski) {
      s += T(343, 118, 'KİRALIK · NAKLİYECİ', { fs: 24, fw: 800, f: '#4e5550', a: 'middle', ls: 1 });
      s += T(343, 138, 'Anadolu Ekspres Taşımacılık', { fs: 11, fw: 600, f: '#4e5550', a: 'middle', op: 0.8 });
    } else {
      const yaz = pre ? '#ffffff' : c;
      if (pre) s += R(60, 62, 566, 118, '#0f1b2e', 'opacity="0" ');
      s += T(343, m.dorse === 'frigo' ? 116 : 112, F, { fs: F.length > 18 ? 30 : 38, fw: 900, a: 'middle', ls: 1.5, f: pre ? c : yaz });
      s += T(343, m.dorse === 'frigo' ? 136 : 132, m.dorse === 'frigo' ? 'SOĞUK ZİNCİR · +2 °C / −25 °C' : 'İTHALAT · İHRACAT · LOJİSTİK', { fs: 10.5, fw: 700, a: 'middle', ls: 3, f: ton(c, 0.25) });
    }
    if (m.dorse === 'frigo') {
      s += R(616, 76, 26, 66, '#e9edf2', 'rx="3"') + R(619, 80, 20, 40, '#2a3038', 'rx="2"');
      for (let i = 0; i < 6; i++) s += R(621, 83 + i * 6, 16, 2, '#5d6878');
      s += T(629, 134, 'FRİGO', { fs: 5, fw: 800, f: '#5d6878', a: 'middle' });
    }
    if (!eski) for (let i = 0; i < 14; i++) s += R(72 + i * 40, 176, 22, 4, i % 2 ? '#f2f2f2' : '#d0312d');
    if (m.dorse === 'tente') for (let i = 0; i < 18; i++) s += R(70 + i * 31, 160, 3, 14, '#3a414b', `opacity="${eski ? 0.75 : 0.35}"`);
    for (let i = 0; i < 7; i++) {
      const x = 96 + i * 80;
      if (pre) s += C(x, 183, 6, `url(#${p}led)`);
      s += R(x - 3, 181, 6, 4, pre ? '#ffd27a' : '#e39b2e', 'rx="1"');
    }
    s += R(60, 156, 5, 20, '#c9302c', 'rx="1.5"');
    s += R(548, 186, 7, 24, '#3a414b') + R(542, 208, 19, 4, '#1d2228');
    if (pre) s += PA('M250 188 H520 V206 Q385 210 250 206Z', `url(#${p}k)`) + R(250, 194, 270, 1.5, altin);
    else {
      s += R(250, 190, 280, 4, eski ? '#6a6f75' : '#9aa6b6') + R(250, 199, 280, 4, eski ? '#6a6f75' : '#9aa6b6');
      for (const x of [250, 390, 526]) s += R(x, 186, 4, 18, '#4b535e');
    }
  }
  s += PA('M100 190 Q108 176 178 176 Q248 176 256 190 V192 H100Z', '#15181c');
  for (const x of ax) s += teker(p, x, wy, wr, m.jant === 'kcel' ? 'kcel' : 'kar');
  s += R(254, 192, 5, 24, '#111');

  /* ----- çekici ----- */
  s += R(536, 186, 212, 11, '#1a1e23') + R(546, 180, 50, 7, '#22272e');
  const tank = !m.etek;
  if (tank) {
    s += R(598, 186, 52, 26, eski ? '#9097a0' : `url(#${p}kr2)`, 'rx="9"');
    s += R(610, 185, 3, 28, '#3a414b') + R(636, 185, 3, 28, '#3a414b');
  }
  if (m.v8 || eski) {
    s += R(639, Y - 10, 7, 190 - Y, eski ? '#8b929b' : `url(#${p}kr2)`, 'rx="3"');
    s += R(636, Y - 12, 13, 5, eski ? '#555c64' : '#2a3038', 'rx="2"');
  }
  if (!eski && !m.v8) s += PA(`M640 ${Y + 6} L652 ${Y + 2} L652 168 L642 172 Z`, `url(#${p}k)`, 'opacity=".9"');
  if (m.kab !== 'yuksek' && !eski) s += PA(`M652 ${Y + 2} Q658 64 700 63 L728 63 Q738 ${Y - 6} 740 ${Y + 1} Z`, `url(#${p}k)`);
  const kabin = `M650 ${Y + 9} Q650 ${Y} 659 ${Y} L729 ${Y} Q739 ${Y + 1} 741 ${Y + 11} L745 152 L748 186 L748 196 L742.6 196 A26 26 0 0 0 695.4 196 L650 196 Z`;
  s += PA(kabin, `url(#${p}k)`, `stroke="${ton(c, -0.6)}" stroke-width=".6"`);
  if (eski) s += PA(kabin, `url(#${p}dirt)`);
  s += `<clipPath id="${p}kc"><path d="${kabin}"/></clipPath><g clip-path="url(#${p}kc)">` + R(650, 178, 100, 20, ton(c, -0.5), 'opacity=".6"') + (pre ? R(650, 175, 100, 2.5, altin) : '') + `</g>`;
  const wT = m.kab === 'alcak' ? Y + 8 : Y + (m.kab === 'orta' ? 16 : 26);
  const wB = wT + 38;
  const pen = m.dip ? `M666 ${wT} L714 ${wT} L717 ${wB + 12} L704 ${wB + 12} L694 ${wB} L666 ${wB} Z` : `M666 ${wT} L714 ${wT} L716 ${wB} L666 ${wB} Z`;
  s += PA(pen, `url(#${p}cm)`) + PA(`M674 ${wT + 3} L688 ${wT + 3} L677 ${wB - 2} L674 ${wB - 2} Z`, '#fff', 'opacity=".14"');
  s += PA(pen, 'none', `stroke="${ton(c, -0.55)}" stroke-width="1.6"`);
  s += PA(`M734 ${wT - 6} L741 ${wT - 4} L744 ${wB + 6} L737 ${wB + 6} Z`, `url(#${p}cm)`);
  s += PA(`M661 ${wT - 6} L720 ${wT - 6} L722 ${wB + 16} Q722 186 714 190 L661 190 Z`, 'none', `stroke="${ton(c, -0.5)}" stroke-width="1"`);
  s += `<g>` + Array.from({ length: Math.floor((176 - wB - 10) / 6) }, (_, i) => R(742, wB + 12 + i * 6, 6, 2.5, pre ? `url(#${p}kr)` : ton(c, -0.45))).join('') + `</g>`;
  s += PA(`M737 ${wT + 6} L733 ${wB - 4}`, 'none', 'stroke="#0b0f14" stroke-width="1.6" stroke-linecap="round"');
  s += R(704, wB + 18, 11, 3.5, ton(c, -0.55), 'rx="1.5"');
  if (m.kab === 'yuksek' && !eski) for (let i = 0; i < 5; i++) s += R(652, wB + 18 + i * 6, 8, 2.5, ton(c, -0.5));
  s += PA(`M722 ${Y + 2} L747 ${Y + 8} L745 ${Y + 15} L724 ${Y + 11} Z`, ton(c, -0.4));
  if (pre) {
    s += R(694, Y - 7, 50, 6, '#1b2029', 'rx="3"');
    for (let i = 0; i < 6; i++) s += C(699 + i * 8, Y - 4, 7, `url(#${p}led)`) + C(699 + i * 8, Y - 4, 2, '#fff8dc');
  }
  /* yazılar */
  const model = { bms: 'TUĞRA', fort: 'F-MAKS', valvo: 'FX 500', merkan: 'AKTOR', skandar: 'V8' }[m.id];
  if (m.v8) {
    s += R(666, wB + 14, 24, 12, '#11161d', 'rx="2" stroke="#c9d1dc" stroke-width=".8"') + T(678, wB + 23.5, 'V8', { fs: 9, fw: 900, f: altin, a: 'middle' });
    s += T(666, wB + 40, 'ALTIN SERİ', { fs: 7, fw: 900, f: altin, ls: 1 });
  } else s += T(666, wB + 24, model, { fs: 8.5, fw: 800, f: eski ? '#6d6a60' : ton(c, 0.55), ls: 1 });
  if (!eski && !pre) s += T(666, wB + 40, KISA(F, 14), { fs: 6.5, fw: 800, f: ton(c, 0.75), ls: 0.6 });
  /* ön, tampon, far */
  s += PA('M697 200 A24 24 0 0 1 741 200 Z', '#0d0f12');
  s += R(740, 180, 12, 33, '#262b32', 'rx="3"');
  if (pre) s += R(740, 180, 12, 3, `url(#${p}kr)`);
  s += R(742, 184, 10, 8, m.premium || m.id === 'merkan' ? '#f1f9ff' : '#efe3b6', 'rx="2"');
  if (pre) s += C(748, 188, 12, `url(#${p}led)`);
  s += R(743, 202, 8, 4, '#e39b2e', 'rx="1"');
  /* ayna */
  if (m.kamera) s += PA(`M741 ${wT - 2} L757 ${wT - 5}`, 'none', 'stroke="#20252c" stroke-width="3" stroke-linecap="round"') + R(753, wT - 10, 8, 10, '#20252c', 'rx="2"');
  else {
    s += PA(`M742 ${wT + 2} L752 ${wT - 1} M744 ${wB + 4} L752 ${wB + 4}`, 'none', 'stroke="#20252c" stroke-width="2.4"');
    s += R(750, wT - 8, 8, 34, pre ? `url(#${p}kr)` : '#252a31', 'rx="2"') + R(750, wB + 1, 8, 10, '#252a31', 'rx="2"');
  }
  /* basamak, etek */
  s += R(664, 198, 28, 4, `url(#${p}kr2)`, 'rx="1"') + R(664, 207, 28, 4, `url(#${p}kr2)`, 'rx="1"');
  if (!tank) s += PA('M598 190 H662 V210 Q630 213 598 210 Z', `url(#${p}k)`) + (pre ? R(598, 199, 64, 1.5, altin) : '');
  s += PA('M542 202 Q545 182 568 181 Q591 182 594 202', 'none', 'stroke="#121418" stroke-width="5"');
  s += R(538, 198, 6, 26, '#111');
  s += teker(p, 568, wy, wr, m.jant === 'kcel' ? 'kcel' : 'kar') + teker(p, 719, wy, wr, m.jant === 'kcel' ? 'kcel' : 'kon');
  if (eski) s += T(700, 224, '', {});
  return svg('0 40 780 210', s);
}

/* ======================= OTOMOBİL ======================= */
const ARABALAR = [
  { id: 'egeo', ad: 'Fiyat Egeo 1.4', esin: 'İtalyan kompakt sedan', renk: '#e9ecf0', x0: 50, x1: 446, wr: 28, wx: [138, 367], bot: 134, belt: 70, roofY: 22, rx1: 192, rx2: 290, cx: 140, ax: 345, deck: 66, hood: 80, tail: 'sedan', jant: 'y5', kapi: 4,
    not: 'Patronun ilk arabası. Sokakta herkesin bildiği ekonomik sedan.', fiyat: '1.150.000 ₺', itibar: 1, tur: 'oyun' },
  { id: 'pasat', ad: 'Folksvagen Pasar', esin: 'Alman aile sedanı', renk: '#2b3a55', x0: 44, x1: 446, wr: 28, wx: [136, 370], bot: 135, belt: 72, roofY: 28, rx1: 186, rx2: 294, cx: 132, ax: 350, deck: 68, hood: 82, tail: 'sedan', jant: 'y10', kapi: 4, krom: true,
    not: 'Ciddi iş adamı arabası. Banka görüşmelerinde kredi faizine −%1.', fiyat: '2.400.000 ₺', itibar: 2, tur: 'oyun' },
  { id: 'togu', ad: 'Togu T10 · elektrikli', esin: 'Yerli elektrikli SUV', renk: '#1f6f78', x0: 50, x1: 446, wr: 31, wx: [120, 369], bot: 127, belt: 62, roofY: 12, rx2: 300, ax: 354, deck: 58, hood: 74, tail: 'suv', jant: 'turb', kapi: 4, ev: true,
    not: 'Yerli ve elektrikli. Yerli üretici kontratlarında +%5 prim.', fiyat: '2.900.000 ₺', itibar: 3, tur: 'oyun' },
  { id: 'bav', ad: 'Bavyera 520i M Sport', esin: 'Alman üst sınıf sedan', renk: '#121722', x0: 40, x1: 445, wr: 29, wx: [137, 376], bot: 136, belt: 74, roofY: 30, rx1: 180, rx2: 282, cx: 126, ax: 338, deck: 70, hood: 84, tail: 'sedan', jant: 'cift', kapi: 4, kal: '#2b62c8',
    not: 'Uzun kaput, mavi kaliper. Yurt dışı fuarlarda ilk izlenim.', fiyat: '5.800.000 ₺', itibar: 4, tur: 'oyun' },
  { id: 'merkanS', ad: 'Merkan S 580 Uzun', esin: 'Alman makam sedanı', renk: '#5d6470', x0: 34, x1: 447, wr: 29, wx: [127, 377], bot: 136, belt: 76, roofY: 35, rx1: 174, rx2: 298, cx: 120, ax: 352, deck: 72, hood: 85, tail: 'sedan', jant: 'y10', kapi: 4, krom: true,
    not: 'Şoförlü makam aracı. Büyük alıcılarla görüşmede indirim pazarlığı +1 tur.', fiyat: '11.500.000 ₺', itibar: 5, tur: 'oyun' },
  { id: 'reng', ad: 'Rengır Vog SV', esin: 'İngiliz lüks SUV', renk: '#3b4a3a', x0: 56, x1: 436, wr: 33, wx: [144, 371], bot: 123, belt: 58, roofY: 12, rx2: 318, ax: 362, deck: 54, hood: 66, tail: 'suv', jant: 'y5', kapi: 4, krom: true, rail: true,
    not: 'Şantiyeye de, yalıya da. Liman ziyaretlerinde gümrük beklemesi −1 gün.', fiyat: '14.800.000 ₺', itibar: 5, tur: 'oyun' },
  { id: 'porsa', ad: 'Porşa 919 Turbo S · Altın Seri', esin: 'Alman spor coupe', renk: '#a3211f', x0: 48, x1: 447, wr: 28, wx: [143, 359], bot: 138, belt: 84, roofY: 38, rx1: 206, rx2: 272, cx: 182, ax: 330, deck: 78, hood: 96, tail: 'fast', jant: 'y10', kapi: 2, kal: '#f2c230', spor: true, premium: true,
    not: 'Satılmaz, kazanılır: 100 kontratı zamanında teslim et. Altın kaliper, özel kırmızı; itibar +%8.', fiyat: '100 kontrat rozeti', itibar: 5, tur: 'odul' },
];

function araba(m) {
  const p = U('a');
  const { x0, x1, wr, wx, bot: b, belt, roofY: ry, rx2, ax, deck, hood } = m;
  const c = m.renk, G = 152, wy = G - wr;
  const koyu = ton(c, -0.6);
  const ar = wr + 5, dy = b - wy, dx = Math.sqrt(Math.max(0, ar * ar - dy * dy));
  const suv = m.tail === 'suv', fast = m.tail === 'fast';
  const rx1 = suv ? x0 + 40 : m.rx1, cx = suv ? x0 + 16 : m.cx;
  let g = `M${x0 + 18} ${b} Q${x0 + 2} ${b - 1} ${x0 + 1} ${b - 20} L${x0 + 2} ${deck + 12} Q${x0 + 4} ${deck} ${x0 + 18} ${deck - 1} `;
  if (suv) g += `L${x0 + 18} ${ry + 14} Q${x0 + 20} ${ry + 1} ${x0 + 40} ${ry} `;
  else if (fast) g += `C${x0 + 70} ${deck - 6} ${rx1 - 50} ${ry + 3} ${rx1} ${ry} `;
  else g += `L${cx - 20} ${deck - 4} Q${cx - 4} ${deck - 5} ${cx + 2} ${deck - 8} C${cx + 22} ${ry + (deck - ry) * 0.35} ${rx1 - 26} ${ry + 2} ${rx1} ${ry} `;
  g += `C${rx1 + (rx2 - rx1) * 0.35} ${ry - 3} ${rx2 - (rx2 - rx1) * 0.3} ${ry - 3} ${rx2} ${ry} `;
  g += `C${rx2 + (ax - rx2) * 0.45} ${ry + 2} ${ax - 14} ${belt - 8} ${ax} ${belt - 1} `;
  g += `Q${ax + (x1 - ax) * 0.55} ${hood - 3} ${x1 - 14} ${hood} C${x1 - 2} ${hood + 1} ${x1 + 2} ${hood + 10} ${x1} ${hood + 22} L${x1 - 4} ${b - 10} Q${x1 - 8} ${b} ${x1 - 24} ${b} `;
  g += `L${f(wx[1] + dx)} ${b} A${ar} ${ar} 0 1 0 ${f(wx[1] - dx)} ${b} L${f(wx[0] + dx)} ${b} A${ar} ${ar} 0 1 0 ${f(wx[0] - dx)} ${b} Z`;
  /* cam */
  const cs = suv ? x0 + 24 : cx + 8;
  let cam = `M${cs} ${belt} `;
  if (suv) cam += `L${x0 + 26} ${ry + 10} Q${x0 + 28} ${ry + 6} ${x0 + 42} ${ry + 6} `;
  else cam += `C${cs + 18} ${ry + (belt - ry) * 0.4} ${rx1 - 22} ${ry + 7} ${rx1 + 4} ${ry + 6} `;
  cam += `L${rx2 - 4} ${ry + 6} C${rx2 + (ax - rx2) * 0.4} ${ry + 8} ${ax - 18} ${belt - 7} ${ax - 7} ${belt} Z`;
  const bx = m.kapi === 4 ? (suv ? cs + (ax - cs) * 0.5 : cs + (ax - cs) * 0.46) : null;
  let d = ortakDefs(p) + BOYA(p + 'b', c, c === '#e9ecf0' ? 0.6 : 0.45);
  d += LG(p + 'h', [[0, '#fff', 0], [0.42, '#fff', 0.22], [0.5, '#fff', 0], [0.52, '#000', 0.22], [1, '#000', 0]]);
  d += `<clipPath id="${p}bc"><path d="${g}"/></clipPath><clipPath id="${p}cc"><path d="${cam}"/></clipPath>`;
  d += LG(p + 'far', [[0, '#ffffff'], [1, '#a9d4f5']], 1, 0);
  d += LG(p + 'stp', [[0, '#ff5a4a'], [1, '#7a120c']], 0, 1);
  let s = `<defs>${d}</defs>`;
  s += golge(p, (x0 + x1) / 2, G, (x1 - x0) / 2 + 8, 7);
  s += C(wx[0], wy, ar - 1, '#07090c') + C(wx[1], wy, ar - 1, '#07090c');
  s += PA(g, `url(#${p}b)`, `stroke="${koyu}" stroke-width=".8"`);
  const hy = belt + 18;
  s += `<g clip-path="url(#${p}bc)">`;
  s += R(0, belt - 30, 480, 80, `url(#${p}h)`, `transform="translate(0 ${hy - belt - 4})"`);
  s += PA(`M${x0 + 10} ${belt + 8} Q${(x0 + x1) / 2} ${belt + 3} ${x1 - 16} ${hood + 8}`, 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="1.6"');
  s += PA(`M${x0 + 10} ${belt + 10} Q${(x0 + x1) / 2} ${belt + 5} ${x1 - 16} ${hood + 10}`, 'none', `stroke="${koyu}" stroke-opacity=".35" stroke-width="1"`);
  s += R(0, b - 14, 480, 20, koyu, 'opacity=".55"');
  s += `</g>`;
  s += PA(cam, `url(#${p}cm)`);
  s += `<g clip-path="url(#${p}cc)">`;
  s += PA(`M${cs + 40} ${ry} L${cs + 70} ${ry} L${cs + 20} ${belt + 4} L${cs - 10} ${belt + 4} Z`, '#fff', 'opacity=".1"');
  s += PA(`M${ax - 70} ${ry} L${ax - 58} ${ry} L${ax - 98} ${belt + 4} L${ax - 110} ${belt + 4} Z`, '#fff', 'opacity=".08"');
  const kol1 = bx ? [bx - 50, bx + 44] : [cs + 70];
  for (const kx of kol1) s += R(kx, ry + 12, 12, 15, '#05080d', 'rx="5" opacity=".45"');
  if (bx) s += R(bx, ry - 2, suv ? 9 : 8, belt - ry + 4, koyu);
  if (suv) s += R(x0 + 54, ry, 7, belt - ry + 2, koyu);
  if (m.kapi === 2) s += PA(`M${cs + 34} ${belt} L${cs + 48} ${ry + 6} L${cs + 52} ${ry + 6} L${cs + 40} ${belt}Z`, koyu);
  s += `</g>`;
  s += PA(cam, 'none', `stroke="${m.krom ? `url(#${p}kr)` : '#0b0f14'}" stroke-width="${m.krom ? 2 : 1.6}"`);
  /* kapılar */
  const ffx = wx[1] - ar + 2, rrx = wx[0] + ar - 2;
  const dz = (x) => `M${f(x)} ${belt + 1} L${f(x)} ${b - 6}`;
  let kd = dz(ffx - 6);
  if (bx) kd += dz(bx + 4) + `M${f(rrx + 6)} ${b - 6} Q${f(rrx + 2)} ${b - 24} ${f(rrx + 12)} ${belt + 1}`;
  else kd += dz(rrx + 12);
  s += PA(kd, 'none', `stroke="${koyu}" stroke-width="1" opacity=".75"`);
  const tut = m.ev ? 'ev' : 'n';
  const kx = bx ? [bx - 26, ax - 26 > bx + 40 ? bx + 74 : bx + 60] : [ffx - 44];
  for (const x of kx) s += tut === 'ev' ? R(x, belt + 10, 16, 2.5, '#0c1015', 'rx="1"') : R(x, belt + 9, 14, 4, `url(#${p}kr)`, 'rx="2"');
  /* ayna */
  s += PA(`M${ax - 4} ${belt - 4} L${ax + 12} ${belt - 7} Q${ax + 17} ${belt - 2} ${ax + 12} ${belt + 3} L${ax + 2} ${belt + 3} Z`, `url(#${p}b)`, `stroke="${koyu}" stroke-width=".6"`);
  /* far ve stop */
  s += `<g clip-path="url(#${p}bc)">`;
  const fp = [[x1 - 40, hood + 1], [x1 - 8, hood + 2], [x1 - 1, hood + 11], [x1 - 34, hood + 10]];
  s += PL(fp, '#0d1117') + PL([[x1 - 37, hood + 3], [x1 - 9, hood + 4], [x1 - 4, hood + 9], [x1 - 32, hood + 8]], `url(#${p}far)`);
  s += PA(`M${x1 - 36} ${hood + 3} L${x1 - 8} ${hood + 4}`, 'none', 'stroke="#fff" stroke-width="1.4"');
  if (m.ev) s += PA(`M${x0 + 4} ${deck + 3} H${x0 + 60}`, 'none', 'stroke="#ff4a3a" stroke-width="2.5"');
  s += PL([[x0 + 1, deck + 2], [x0 + 30, deck + 1], [x0 + 27, deck + 9], [x0 + 2, deck + 11]], `url(#${p}stp)`) + PA(`M${x0 + 4} ${deck + 4} H${x0 + 27}`, 'none', 'stroke="#ff8a7a" stroke-width=".8" opacity=".8"');
  s += PA(`M${x1 - 40} ${b - 14} H${x1 - 8}`, 'none', 'stroke="#0b0f14" stroke-width="6" stroke-linecap="round"') + R(x1 - 18, b - 17, 8, 4, '#dfe8f2', 'rx="2" opacity=".8"');
  s += PA(`M${x0 + 6} ${b - 16} H${x0 + 30}`, 'none', 'stroke="#0b0f14" stroke-width="3" stroke-linecap="round" opacity=".7"');
  s += `</g>`;
  if (m.krom) s += PA(`M${wx[0] + ar + 6} ${b - 3} H${wx[1] - ar - 6}`, 'none', `stroke="url(#${p}kr)" stroke-width="2"`);
  if (m.rail) s += PA(`M${x0 + 46} ${ry - 3} H${rx2 - 30}`, 'none', `stroke="url(#${p}kr)" stroke-width="3" stroke-linecap="round"`) + R(x0 + 60, ry - 3, 4, 4, '#222') + R(rx2 - 50, ry - 3, 4, 4, '#222');
  if (m.spor) s += PA(`M${x0 + 30} ${deck - 2} Q${x0 + 70} ${deck - 7} ${x0 + 110} ${deck - 14}`, 'none', 'stroke="#0b0f14" stroke-width="1.2" opacity=".6"');
  if (m.ev) s += T(x1 - 70, b - 24, 'T10', { fs: 7, fw: 800, f: ton(c, 0.6), ls: 1 });
  s += teker(p, wx[0], wy, wr, m.jant, m.kal) + teker(p, wx[1], wy, wr, m.jant, m.kal);
  return svg('0 0 480 162', s);
}

/* ======================= UÇAK ======================= */
const UCAKLAR = [
  { id: 'b73', ad: 'Boeng 73F', esin: 'Dar gövde kargo (737 sınıfı)', x0: 90, x1: 640, D: 44, nose: 68, tl: 120, mot: 'kanat2', kuyruk: 'normal', kargo: true,
    not: 'Avrupa ve Körfez hattı. 20 ton. Hava navlunu −%65; pilot ve bakım ayrı.', fiyat: '38.000.000 ₺', tur: 'oyun', stat: { kap: 2, hiz: 5, gider: 3, itibar: 3 } },
  { id: 'a33', ad: 'Erbus A33F', esin: 'Geniş gövde kargo (A330 sınıfı)', x0: 40, x1: 670, D: 60, nose: 86, tl: 150, mot: 'kanat2', kuyruk: 'normal', kargo: true, buyuk: true,
    not: '65 ton, Uzak Doğu menzili. Elektronik ve ilaç kontratları.', fiyat: '96.000.000 ₺', tur: 'oyun', stat: { kap: 4, hiz: 5, gider: 4, itibar: 4 } },
  { id: 'b74', ad: 'Boeng 74F Jumbo · Altın Seri', esin: '4 motorlu jumbo kargo (747 sınıfı)', x0: 24, x1: 684, D: 64, nose: 94, tl: 160, mot: 'kanat4', kuyruk: 'normal', kargo: true, hump: true, premium: true,
    not: 'Burnu açılır, 130 ton. Kıtalararası dev kontratlar ve uzun parça (türbin kanadı, makine) taşır.', fiyat: '1.250.000.000 ₺ · Lv.8', tur: 'oyun', stat: { kap: 5, hiz: 5, gider: 5, itibar: 5 } },
  { id: 'ses', ad: 'Sesna Sitasyon X', esin: 'Orta boy iş jeti', x0: 170, x1: 590, D: 32, nose: 64, tl: 90, mot: 'arka', kuyruk: 'T', jet: true, pencere: 6,
    not: 'Avrupa içi fuar ve müşteri ziyareti. Yurt dışı kontrat süresi −1 gün.', fiyat: '22.000.000 ₺', tur: 'oyun', stat: { kap: 1, hiz: 5, gider: 3, itibar: 4 } },
  { id: 'gal', ad: 'Galfstrim G70', esin: 'Uzun menzil iş jeti', x0: 80, x1: 650, D: 40, nose: 82, tl: 120, mot: 'arka', kuyruk: 'T', jet: true, pencere: 9,
    not: 'İstanbul’dan Şanghay’a aktarmasız. Uzak Doğu alıcıları seninle doğrudan görüşür.', fiyat: '64.000.000 ₺', tur: 'oyun', stat: { kap: 1, hiz: 5, gider: 4, itibar: 5 } },
];

function ucak(m, firma, renk) {
  const p = U('u');
  const F = firma.toLocaleUpperCase('tr-TR');
  const { x0, x1, D, nose: nl, tl } = m;
  const cy = m.hump ? 104 : 110, t = cy - D / 2, b = cy + D / 2, L = x1 - x0;
  const c = m.premium ? '#0f1b2e' : renk, altin = '#e2b65c';
  const g = `M${x0} ${f(t + D * 0.24)} L${f(x0 + tl * 0.9)} ${t} L${x1 - nl} ${t} C${f(x1 - nl * 0.5)} ${t} ${f(x1 - nl * 0.2)} ${f(cy - D * 0.3)} ${f(x1 - nl * 0.05)} ${f(cy - D * 0.1)} Q${x1} ${f(cy + D * 0.04)} ${f(x1 - nl * 0.05)} ${f(cy + D * 0.18)} C${f(x1 - nl * 0.22)} ${b} ${f(x1 - nl * 0.6)} ${b} ${x1 - nl} ${b} L${x0 + tl} ${b} C${f(x0 + tl * 0.55)} ${b} ${f(x0 + tl * 0.2)} ${f(cy + D * 0.06)} ${x0} ${f(t + D * 0.38)} Z`;
  let d = ortakDefs(p);
  d += LG(p + 'f', [[0, '#d7dee7'], [0.1, '#ffffff'], [0.32, '#f3f5f8'], [0.7, '#d6dce4'], [1, '#8c97a6']]);
  d += LG(p + 'w', [[0, '#e3e8ee'], [0.5, '#b4bdc9'], [1, '#77839397']], 0.3, 1);
  d += LG(p + 'wu', [[0, '#9aa5b4'], [1, '#c9d1db']], 0.2, 1);
  d += BOYA(p + 'e', m.jet ? '#e9edf2' : c, 0.45);
  d += BOYA(p + 'fin', c, 0.35);
  d += LG(p + 'sky', [[0, '#2f5f93'], [0.65, '#7fa9d3'], [1, '#b8d2ea']]);
  d += RG(p + 'bulut', [[0, '#ffffff', 0.75], [0.6, '#ffffff', 0.35], [1, '#ffffff', 0]]);
  d += RG(p + 'gunes', [[0, '#fff6dc', 0.9], [0.3, '#ffe7b0', 0.35], [1, '#ffe7b0', 0]]);
  d += `<clipPath id="${p}cl"><path d="${g}"/></clipPath>`;
  let s = `<defs>${d}</defs>`;
  s += R(0, 0, 700, 230, `url(#${p}sky)`) + C(640, 30, 90, `url(#${p}gunes)`);
  s += `<ellipse cx="150" cy="214" rx="230" ry="30" fill="url(#${p}bulut)"/><ellipse cx="430" cy="228" rx="200" ry="22" fill="url(#${p}bulut)"/><ellipse cx="560" cy="160" rx="120" ry="10" fill="url(#${p}bulut)" opacity=".5"/>`;
  s += `<g transform="rotate(-2.5 350 ${cy})">`;
  /* kanat geometrisi */
  const wl = x0 + L * (m.jet ? 0.6 : 0.56), ch = L * (m.jet ? 0.15 : 0.17);
  const rY = cy + D * 0.26, tipY = cy + D * (m.jet ? 1.25 : 1.65);
  const tipL = wl - ch * 1.35, tipT = tipL - ch * 0.3;
  /* uzak kanat ve uzak yatay stabilize (üstte, gövdenin arkasında) */
  s += PL([[wl - ch * 0.15, t + 6], [wl - ch * 1.1, t - D * 0.5], [wl - ch * 1.3, t - D * 0.5], [wl - ch * 0.95, t + 6]], '#8f9aab');
  if (m.kuyruk !== 'T') s += PL([[x0 + tl * 0.55, t + D * 0.25], [x0 + tl * 0.12, t - D * 0.22], [x0 + tl * 0.0, t - D * 0.22], [x0 + tl * 0.22, t + D * 0.3]], '#8f9aab');
  /* dikey kuyruk */
  const fh = D * (m.jet ? 1.45 : 1.3);
  const fin = `M${f(x0 + tl * 1.25)} ${t + 1} Q${f(x0 + tl * 0.92)} ${t - 1} ${f(x0 + tl * 0.62)} ${f(t - fh * 0.45)} L${f(x0 + tl * 0.38)} ${f(t - fh)} Q${f(x0 + tl * 0.24)} ${f(t - fh - 3)} ${f(x0 + tl * 0.1)} ${f(t - fh)} L${x0 + 2} ${f(t + D * 0.24)} Z`;
  s += PA(fin, `url(#${p}fin)`);
  s += `<clipPath id="${p}fc"><path d="${fin}"/></clipPath><g clip-path="url(#${p}fc)">`;
  s += PA(`M${x0 - 10} ${f(t - fh * 0.1)} L${x0 + tl} ${f(t - fh * 0.78)} L${x0 + tl} ${f(t - fh * 0.66)} L${x0 - 10} ${f(t + fh * 0.02)} Z`, altin);
  s += PA(`M${f(x0 + tl * 0.28)} ${f(t - fh)} L${f(x0 + tl * 0.2)} ${f(t + D * 0.2)}`, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="1"');
  s += `</g>`;
  s += T(x0 + tl * 0.4, t - fh * 0.36, F.slice(0, 1), { fs: D * 0.6, fw: 900, a: 'middle' });
  if (m.kuyruk === 'T') {
    const ty = t - fh;
    s += PL([[x0 + tl * 0.4, ty], [x0 + tl * 0.02, ty - D * 0.22], [x0 - tl * 0.06, ty - D * 0.22], [x0 + tl * 0.06, ty + 1]], '#8f9aab');
    s += PA(`M${f(x0 + tl * 0.0)} ${f(ty + 1)} Q${f(x0 + tl * 0.25)} ${f(ty - 4)} ${f(x0 + tl * 0.5)} ${f(ty + 1)} Q${f(x0 + tl * 0.25)} ${f(ty + 5)} ${f(x0 + tl * 0.0)} ${f(ty + 1)}Z`, `url(#${p}e)`);
    s += PL([[x0 + tl * 0.44, ty + 2], [x0 + tl * 0.04, ty + D * 0.3], [x0 - tl * 0.1, ty + D * 0.3], [x0 + tl * 0.08, ty + 3]], `url(#${p}w)`, 'stroke="#6e7a8a" stroke-width=".5"');
  }
  /* gövde */
  s += PA(g, `url(#${p}f)`);
  if (m.hump) {
    const xh = x1 - L * 0.37;
    s += PA(`M${f(x1 - nl * 0.3)} ${f(t + D * 0.16)} C${f(x1 - nl * 0.52)} ${f(t - D * 0.2)} ${f(x1 - nl * 1.0)} ${f(t - D * 0.28)} ${f(x1 - nl * 1.45)} ${f(t - D * 0.28)} L${f(xh)} ${f(t - D * 0.26)} C${f(xh - 30)} ${f(t - D * 0.24)} ${f(xh - 46)} ${t + 1} ${f(xh - 72)} ${t + 2} Z`, `url(#${p}f)`);
  }
  s += `<g clip-path="url(#${p}cl)">`;
  if (m.kargo) {
    s += PA(`M${x0} ${f(cy + D * 0.28)} C${x0 + L * 0.3} ${f(cy + D * 0.32)} ${x0 + L * 0.7} ${f(cy + D * 0.22)} ${x1 + 10} ${f(cy + D * 0.12)} V${b + 20} H${x0} Z`, `url(#${p}fin)`);
    s += PA(`M${x0} ${f(cy + D * 0.22)} C${x0 + L * 0.3} ${f(cy + D * 0.26)} ${x0 + L * 0.7} ${f(cy + D * 0.16)} ${x1 + 10} ${f(cy + D * 0.06)}`, 'none', `stroke="${altin}" stroke-width="${f(D * 0.045)}"`);
  } else {
    s += PA(`M${x0} ${f(cy + D * 0.24)} C${x0 + L * 0.4} ${f(cy + D * 0.26)} ${x0 + L * 0.7} ${f(cy + D * 0.2)} ${x1 + 10} ${f(cy + D * 0.14)}`, 'none', `stroke="${c}" stroke-width="${f(D * 0.14)}"`);
    s += PA(`M${x0} ${f(cy + D * 0.13)} C${x0 + L * 0.4} ${f(cy + D * 0.15)} ${x0 + L * 0.7} ${f(cy + D * 0.09)} ${x1 + 10} ${f(cy + D * 0.03)}`, 'none', `stroke="${altin}" stroke-width="${f(D * 0.035)}"`);
  }
  s += R(x0, t + D * 0.1, L, D * 0.05, '#fff', 'opacity=".9"');
  for (let i = 1; i < 9; i++) s += R(x0 + tl + ((L - tl - nl) * i) / 9, t, 0.7, D, '#5b6676', 'opacity=".12"');
  s += PA(`M${f(x1 - nl * 0.16)} ${f(cy - D * 0.36)} Q${f(x1 - nl * 0.24)} ${f(cy)} ${f(x1 - nl * 0.16)} ${f(cy + D * 0.36)}`, 'none', 'stroke="#5b6676" stroke-opacity=".35" stroke-width=".8"');
  s += `</g>`;
  /* karın kaplaması */
  s += `<ellipse cx="${f(wl - ch * 0.45)}" cy="${f(b - D * 0.02)}" rx="${f(ch * 0.85)}" ry="${f(D * 0.13)}" fill="#c3cbd6"/>`;
  /* kokpit */
  const [k1, k2, k3, k4] = m.hump ? [[x1 - nl * 0.8, t - D * 0.2], [x1 - nl * 0.56, t - D * 0.18], [x1 - nl * 0.47, t - D * 0.06], [x1 - nl * 0.78, t - D * 0.07]] : [[x1 - nl * 0.47, cy - D * 0.29], [x1 - nl * 0.2, cy - D * 0.26], [x1 - nl * 0.1, cy - D * 0.13], [x1 - nl * 0.45, cy - D * 0.15]];
  s += PL([k1, k2, k3, k4], `url(#${p}cm)`, 'stroke="#2a3442" stroke-width=".6"');
  for (const fr of [0.3, 0.55, 0.78]) s += PA(`M${f(k1[0] + (k2[0] - k1[0]) * fr)} ${f(k1[1] + (k2[1] - k1[1]) * fr)} L${f(k4[0] + (k3[0] - k4[0]) * fr)} ${f(k4[1] + (k3[1] - k4[1]) * fr)}`, 'none', 'stroke="#e9edf2" stroke-width="1.6"');
  s += PL([[k1[0] + 3, k1[1] + 1.5], [k1[0] + (k2[0] - k1[0]) * 0.25, k1[1] + 1], [k1[0] + 2, k4[1] - 1]], '#fff', 'opacity=".35"');
  /* pencereler ve kapılar */
  const kapi = (x, y, w, h) => R(x, y, w, h, 'none', `rx="${f(Math.min(w, h) * 0.25)}" stroke="#7d8898" stroke-width=".9"`) + R(x + w * 0.7, y + h * 0.45, w * 0.18, 1.6, '#7d8898');
  if (m.jet) {
    const son = x0 + tl * 1.05 + D * 1.9;
    for (let i = 0; i < m.pencere; i++) { const wx = x1 - nl - D * 0.85 - i * D * 0.9; if (wx > son) s += `<ellipse cx="${f(wx)}" cy="${f(cy - D * 0.06)}" rx="${f(D * 0.15)}" ry="${f(D * 0.13)}" fill="url(#${p}cm)" stroke="#c3cbd6" stroke-width="1.2"/>`; }
    s += kapi(x1 - nl - 2, t + D * 0.14, D * 0.36, D * 0.6);
    s += T(x1 - nl - D * 0.7, cy + D * 0.34, KISA(F, 24), { fs: D * 0.16, fw: 800, f: c, ls: 1.5, a: 'end' });
  } else {
    s += kapi(x1 - nl - 4, t + D * 0.16, D * 0.22, D * 0.44);
    s += kapi(x1 - nl - D * 1.6, t + D * 0.1, D * 1.15, D * 0.58);
    s += kapi(x0 + tl + D * 0.3, t + D * 0.2, D * 0.2, D * 0.4);
    if (m.hump) s += PA(`M${f(x1 - nl * 0.28)} ${f(t - D * 0.12)} Q${f(x1 - nl * 0.18)} ${f(cy)} ${f(x1 - nl * 0.3)} ${f(b - 2)}`, 'none', 'stroke="#7d8898" stroke-width=".9" stroke-dasharray="3 2"');
    s += T(x0 + L * 0.46, cy - D * 0.02, F, { fs: Math.min(D * 0.3, ((L * 0.44) / Math.max(8, F.length)) * 1.65), fw: 900, f: c, a: 'middle', ls: 1.5 });
    s += T(x0 + L * 0.46, cy + D * 0.15, 'AIR CARGO · HAVA KARGO', { fs: D * 0.11, fw: 700, f: c, a: 'middle', ls: 3, op: 0.75 });
  }
  s += T(x0 + tl * 0.98, b - D * 0.14, m.jet ? 'TC-PTR' : 'TC-DTP', { fs: D * 0.14, fw: 800, f: m.jet ? '#6c7787' : '#fff' });
  /* yakın yatay stabilize */
  if (m.kuyruk !== 'T') s += PL([[x0 + tl * 0.66, cy + D * 0.02], [x0 + tl * 0.22, cy + D * 0.1], [x0 - tl * 0.02, cy + D * 0.62], [x0 + tl * 0.14, cy + D * 0.6]], `url(#${p}w)`, 'stroke="#6e7a8a" stroke-width=".5"');
  /* motor */
  const motor = (fx, my, nh) => {
    const nlen = nh * 2.3, rx = fx - nlen;
    let e = PA(`M${f(fx)} ${f(my - nh / 2)} C${f(fx - nlen * 0.35)} ${f(my - nh * 0.55)} ${f(rx + nlen * 0.28)} ${f(my - nh * 0.46)} ${f(rx + nlen * 0.12)} ${f(my - nh * 0.34)} L${f(rx + nlen * 0.12)} ${f(my + nh * 0.34)} C${f(rx + nlen * 0.28)} ${f(my + nh * 0.46)} ${f(fx - nlen * 0.35)} ${f(my + nh * 0.55)} ${f(fx)} ${f(my + nh / 2)} Z`, `url(#${p}e)`);
    e += PA(`M${f(rx + nlen * 0.13)} ${f(my - nh * 0.27)} L${f(rx + nlen * 0.01)} ${f(my - nh * 0.17)} L${f(rx + nlen * 0.01)} ${f(my + nh * 0.17)} L${f(rx + nlen * 0.13)} ${f(my + nh * 0.27)} Z`, '#6b7686');
    e += PA(`M${f(rx + nlen * 0.02)} ${f(my - nh * 0.12)} Q${f(rx - nlen * 0.1)} ${f(my)} ${f(rx + nlen * 0.02)} ${f(my + nh * 0.12)} Z`, '#3a414b');
    e += PA(`M${f(fx - nlen * 0.5)} ${f(my - nh * 0.5)} V${f(my + nh * 0.5)}`, 'none', 'stroke="#000" stroke-opacity=".22" stroke-width=".8"');
    e += PA(`M${f(fx - 3)} ${f(my - nh * 0.33)} C${f(fx - nlen * 0.35)} ${f(my - nh * 0.38)} ${f(rx + nlen * 0.4)} ${f(my - nh * 0.32)} ${f(rx + nlen * 0.2)} ${f(my - nh * 0.24)}`, 'none', 'stroke="#fff" stroke-opacity=".4" stroke-width="2"');
    if (m.jet) e += PA(`M${f(fx - 4)} ${f(my + nh * 0.05)} H${f(rx + nlen * 0.25)}`, 'none', `stroke="${c}" stroke-width="${f(nh * 0.14)}"`);
    e += `<ellipse cx="${f(fx)}" cy="${f(my)}" rx="${f(nh * 0.13)}" ry="${f(nh / 2)}" fill="url(#${p}kr)"/><ellipse cx="${f(fx + 0.8)}" cy="${f(my)}" rx="${f(nh * 0.07)}" ry="${f(nh * 0.4)}" fill="#14181e"/>`;
    return e;
  };
  const kanatMotor = (fr, k = 1) => {
    const lx = wl + (tipL - wl) * fr, ly = rY + (tipY - rY) * fr;
    const nh = D * (m.buyuk || m.hump ? 0.6 : 0.5) * k, fx = lx + nh * 1.35, my = ly + nh * 0.58;
    return PL([[lx + 4, ly - 1], [lx - nh * 0.9, ly + 2], [lx - nh * 0.6, my - nh * 0.3], [fx - nh * 0.9, my - nh * 0.4]], '#9aa5b4') + motor(fx, my, nh);
  };
  if (m.mot === 'arka') {
    const nh = D * 0.55, fx = x0 + tl * 1.05 + D * 1.75, my = t + D * 0.2;
    s += PL([[fx - nh * 2.2, my + nh * 0.3], [fx - nh * 0.8, my + nh * 0.3], [fx - nh * 1.0, cy + D * 0.1], [fx - nh * 1.9, cy + D * 0.1]], '#aab3bf');
    s += motor(fx, my, nh);
  } else if (m.mot === 'kanat4') s += kanatMotor(0.68, 0.9);
  /* yakın kanat */
  const kanat = [[wl, rY], [wl - ch, rY + D * 0.07], [tipT, tipY + 2], [tipL, tipY]];
  s += PL(kanat, `url(#${p}wu)`, 'stroke="#6e7a8a" stroke-width=".6"');
  s += PL([[wl, rY], [wl - ch * 0.35, rY + D * 0.03], [tipL - ch * 0.08, tipY + 0.5], [tipL, tipY]], `url(#${p}w)`);
  s += PA(`M${wl} ${rY} L${f(tipL)} ${f(tipY)}`, 'none', 'stroke="#fff" stroke-opacity=".7" stroke-width="1.4"');
  for (const fr of [0.22, 0.45, 0.68]) {
    const ex = wl - ch + (tipT - (wl - ch)) * fr, ey = rY + D * 0.07 + (tipY + 2 - (rY + D * 0.07)) * fr;
    s += PA(`M${f(ex + 10)} ${f(ey - 3)} L${f(ex - 10)} ${f(ey + 3)}`, 'none', 'stroke="#8d98a8" stroke-width="3.2" stroke-linecap="round"');
  }
  s += PA(`M${f(tipL)} ${f(tipY)} L${f(tipL - ch * 0.1)} ${f(tipY - D * 0.45)} L${f(tipL - ch * 0.22)} ${f(tipY - D * 0.45)} L${f(tipT)} ${f(tipY + 2)} Z`, `url(#${p}fin)`);
  s += C(tipL - 1, tipY + 1, 2.2, '#ff3b30') + C(tipL - 1, tipY + 1, 5, '#ff3b30', 'opacity=".25"');
  if (m.mot !== 'arka') s += kanatMotor(m.mot === 'kanat4' ? 0.3 : 0.36);
  s += C(wl - ch * 0.4, t - 0.5, 1.8, '#ff3b30') + C(wl - ch * 0.4, b + 0.5, 1.8, '#ff3b30');
  s += `</g>`;
  return svg('0 0 700 230', s);
}

/* ======================= GEMİ ======================= */
const GEMILER = [
  { id: 'bes', ad: 'Besleyici · 1.100 TEU', esin: 'Vinçli feeder gemi', xs: 170, xb: 760, hd: 32, kat: 4, cw: 25, vinc: true, ad2: 'M/V KARADENİZ',
    not: 'Akdeniz ve Karadeniz limanları. Kendi vinci var: vinçsiz küçük limanlara da yanaşır. 14 kişilik mürettebat maaşı ayrı.', fiyat: '420.000.000 ₺', tur: 'oyun', stat: { kap: 3, hiz: 2, gider: 4, itibar: 4 } },
  { id: 'pan', ad: 'Panamaks · 4.500 TEU', esin: 'Ana hat konteyner gemisi', xs: 90, xb: 820, hd: 38, kat: 5, cw: 21, ad2: 'M/V ANADOLU YILDIZI',
    not: 'Kuzey Avrupa ve Kızıldeniz hattı. Kiralık yer (slot) yerine kendi gemin: TEU başı navlun −%55.', fiyat: '1.650.000.000 ₺', tur: 'oyun', stat: { kap: 4, hiz: 3, gider: 4, itibar: 5 } },
  { id: 'ulcv', ad: 'Ultra · 20.000 TEU · Altın Seri', esin: 'Dev Uzak Doğu gemisi', xs: 36, xb: 872, hd: 46, kat: 7, cw: 15.5, ayri: true, ad2: 'M/V İSTANBUL',
    not: 'Şanghay–İstanbul hattı. Sezonun en büyük kontratları; kendi rıhtımını kiralaman gerekir.', fiyat: '6.800.000.000 ₺ · Lv.10', tur: 'oyun', premium: true, stat: { kap: 5, hiz: 3, gider: 5, itibar: 5 } },
];
const KONT = ['#a3492a', '#2f5d8a', '#3e7d5a', '#c29a45', '#7c838e', '#8f3a2c', '#2c6e7a', '#5a4a8a', '#b8b2a6', '#d0d4da'];
function gemi(m, firma, renk) {
  const p = U('g');
  const F = firma.toLocaleUpperCase('tr-TR');
  const { xs, xb, hd } = m, W = 200, dk = W - hd;
  const c = m.premium ? '#0f1b2e' : renk, altin = '#e2b65c';
  const govde = `M${xs + 16} ${W + 20} L${xs + 4} ${W - 6} L${xs} ${dk - 4} L${xb - 70} ${dk} Q${xb - 24} ${dk - 7} ${xb} ${dk - 12} C${xb + 6} ${dk + hd * 0.4} ${xb - 8} ${W} ${xb - 30} ${W + 20} Z`;
  let d = ortakDefs(p);
  d += LG(p + 'h', [[0, ton(c, 0.3)], [0.55, c], [1, ton(c, -0.55)]]);
  d += LG(p + 's', [[0, '#2a6a9a'], [0.3, '#16476f'], [1, '#0a2640']]);
  d += LG(p + 'sky', [[0, '#35618f'], [0.7, '#8eb3d6'], [1, '#c9dcec']]);
  d += LG(p + 'w', [[0, '#ffffff'], [1, '#c7cfda']], 1, 0);
  d += `<pattern id="${p}o" width="3" height="40" patternUnits="userSpaceOnUse"><rect width="3" height="40" fill="none"/><rect width="1.4" height="40" fill="#000" opacity=".2"/></pattern>`;
  d += `<clipPath id="${p}cl"><path d="${govde}"/></clipPath>`;
  let s = `<defs>${d}</defs>`;
  s += R(0, 0, 900, 260, `url(#${p}sky)`);
  s += PA('M0 194 Q120 184 240 190 T480 188 T720 190 T900 186 V200 H0Z', '#6d8fae', 'opacity=".7"');
  /* konteynerler */
  const cw = m.cw, ch = cw * 0.52 > 13 ? 13 : Math.max(9, cw * 0.55);
  const bas = xs + (m.ayri ? 70 : 92), son = xb - (m.ayri ? 60 : 70);
  const kopru = m.ayri ? xs + (xb - xs) * 0.68 : null, baca = m.ayri ? xs + 58 : null;
  let bay = 0, cont = '';
  for (let x = bas; x + cw < son; x += cw + 1.2 + (bay % 2 ? 3 : 0), bay++) {
    if (kopru && x + cw > kopru - 4 && x < kopru + 50) continue;
    const kalan = (son - x) / (son - bas);
    const kat = m.kat - (kalan < 0.08 ? 2 : kalan < 0.16 ? 1 : 0) - (m.vinc && bay % 6 === 5 ? m.kat : 0);
    for (let r = 0; r < kat; r++) {
      const y = dk - (r + 1) * (ch + 0.6);
      const benim = (bay * 7 + r * 3) % 11 === 0 || (bay * 3 + r) % 13 === 0;
      const k = benim ? c : KONT[(bay * 5 + r * 3 + ((bay * r) % 4)) % KONT.length];
      cont += R(x, y, cw, ch, k) + R(x, y, cw, ch, `url(#${p}o)`) + R(x, y, cw, 1, '#fff', 'opacity=".2"');
      if (benim && cw > 14) cont += T(x + cw / 2, y + ch * 0.75, F.slice(0, 1), { fs: ch * 0.7, fw: 900, f: altin, a: 'middle' });
    }
    if (bay % 2 === 1) cont += R(x + cw + 0.4, dk - 2 * (ch + 0.6), 1.4, 2 * (ch + 0.6), '#e2b65c', 'opacity=".55"');
  }
  s += cont;
  /* vinçler */
  if (m.vinc) {
    for (const vx of [xs + 92 + 5 * (cw + 2.7), xs + 92 + 11 * (cw + 2.7) + 4]) {
      s += R(vx, dk - 52, 10, 52, '#e2b65c') + R(vx - 4, dk - 62, 18, 12, '#d0a24a') + R(vx + 2, dk - 60, 6, 5, '#13213a');
      s += PA(`M${vx + 10} ${dk - 56} L${vx + 78} ${dk - 104}`, 'none', 'stroke="#e2b65c" stroke-width="4"');
      s += PA(`M${vx + 5} ${dk - 62} L${vx + 78} ${dk - 104} M${vx + 78} ${dk - 104} V${dk - 70}`, 'none', 'stroke="#c9d1dc" stroke-width=".8"');
    }
  }
  /* köprü üstü */
  const kx = m.ayri ? kopru : xs + 22;
  const kh = hd + (m.ayri ? 104 : m.kat * 13 + 26);
  const kw = m.ayri ? 46 : 62;
  s += R(kx, dk - kh + 8, kw, kh - 8, `url(#${p}w)`);
  s += R(kx - 12, dk - kh + 8, kw + 24, 7, '#e8ecf1') + R(kx - 10, dk - kh + 10, kw + 20, 3, '#13213a');
  const katS = Math.floor((kh - 20) / 11);
  for (let i = 0; i < katS; i++) s += R(kx + 5, dk - kh + 20 + i * 11, kw - 10, 3.5, '#1a2a42', `opacity="${i === 0 ? 1 : 0.65}"`);
  s += PA(`M${kx + kw / 2} ${dk - kh + 8} V${dk - kh - 14} M${kx + kw / 2 - 8} ${dk - kh - 8} H${kx + kw / 2 + 8}`, 'none', 'stroke="#c9d1dc" stroke-width="1.6"');
  /* baca */
  const bx = m.ayri ? baca : kx - 6;
  const bh = m.ayri ? 70 : kh - 24;
  s += PA(`M${bx} ${dk} L${bx + 2} ${dk - bh} L${bx + 26} ${dk - bh} L${bx + 26} ${dk}Z`, c);
  s += R(bx + 1.5, dk - bh + 8, 24.5, 9, altin) + T(bx + 14, dk - bh + 30, F.slice(0, 1), { fs: 13, fw: 900, a: 'middle' });
  s += R(bx + 1, dk - bh - 3, 26, 4, '#1a1e23');
  if (!m.ayri) s += PA(`M${kx + kw} ${dk - 40} H${kx + kw + 16} Q${kx + kw + 18} ${dk - 32} ${kx + kw + 10} ${dk - 28} H${kx + kw + 4}Z`, '#f07d2a');
  /* gövde */
  s += PA(govde, `url(#${p}h)`);
  s += `<g clip-path="url(#${p}cl)">` + R(0, W - 8, 900, 30, '#9a2e24') + R(0, W - 12, 900, 4, '#111') + R(0, dk, 900, 3, '#fff', 'opacity=".45"') + (m.premium ? R(0, dk + 8, 900, 2, altin) : '') + `</g>`;
  s += PA(`M${xb - 76} ${dk - 1} L${xb - 70} ${dk - 10} L${xb + 2} ${dk - 18} L${xb} ${dk - 12} Q${xb - 24} ${dk - 7} ${xb - 70} ${dk}Z`, `url(#${p}h)`);
  s += R(xb - 30, dk - 34, 2, 22, '#c9d1dc') + R(xb - 36, dk - 30, 14, 2, '#c9d1dc');
  s += T((xs + xb) / 2, dk + hd * 0.62, F, { fs: Math.min(hd * 0.62, ((xb - xs) * 0.62) / Math.max(10, F.length) * 1.6), fw: 900, a: 'middle', ls: 4 });
  s += T(xb - 40, dk + 12, m.ad2, { fs: 7.5, fw: 800, a: 'end' }) + T(xs + 12, dk + 14, 'İSTANBUL', { fs: 7, fw: 700, op: 0.85 });
  for (let i = 0; i < 4; i++) s += T(xb - 24, W - 4 - i * 7, 14 - i * 2 + 'M', { fs: 5, fw: 700, op: 0.8 });
  s += C(xb - 34, dk + 8, 3, '#0a0d11');
  /* deniz */
  s += R(0, W, 900, 60, `url(#${p}s)`, 'opacity=".96"');
  s += PA(`M${xb - 30} ${W} Q${xb + 4} ${W - 3} ${xb + 30} ${W + 6} Q${xb} ${W + 4} ${xb - 40} ${W + 3}Z`, '#fff', 'opacity=".75"');
  s += PA(`M${xs + 10} ${W + 1} Q${xs - 60} ${W + 4} ${xs - 160} ${W + 12} L${xs - 160} ${W + 6} Q${xs - 60} ${W} ${xs + 10} ${W - 1}Z`, '#fff', 'opacity=".35"');
  for (const [x, y, w] of [[40, 214, 120], [300, 226, 180], [560, 216, 140], [140, 242, 90], [700, 238, 120], [420, 248, 70]]) s += R(x, y, w, 1.3, '#5bb8e8', 'opacity=".3"');
  return svg('0 20 900 240', s);
}

/* ======================= OFİS ======================= */
const OFISLER = [
  { lv: 1, ad: 'Laleli’de han odası', alt: '1 masa · sen ve bir telefon', kira: '18.000 ₺/ay' },
  { lv: 2, ad: 'Plaza ofisi · Şişli', alt: '4 masa · 2 personel', kira: '95.000 ₺/ay' },
  { lv: 3, ad: 'Levent’te yönetim katı', alt: 'Patron odası · Boğaz manzarası', kira: '420.000 ₺/ay' },
  { lv: 4, ad: 'Operasyon merkezi', alt: '16 operatör · 7/24 filo takibi', kira: '1.600.000 ₺/ay' },
];
const DEKOR = [
  { id: 'tabela', ad: 'Pirinç firma tabelası', fiyat: '45.000 ₺', etki: 'İtibar +2' },
  { id: 'tablo', ad: 'Yağlı boya: Haliç’te kadırga', fiyat: '380.000 ₺', etki: 'İtibar +4' },
  { id: 'maket', ad: 'Vitrinde gemi maketi', fiyat: '120.000 ₺', etki: 'İtibar +2' },
  { id: 'hali', ad: 'El dokuma Uşak halısı', fiyat: '260.000 ₺', etki: 'İtibar +3' },
  { id: 'kitap', ad: 'Ceviz kütüphane', fiyat: '150.000 ₺', etki: 'Personel verimi +%3' },
  { id: 'bitki', ad: 'Zeytin ağacı ve kauçuk', fiyat: '18.000 ₺', etki: 'Personel verimi +%2' },
  { id: 'koltuk', ad: 'Deri misafir koltukları', fiyat: '210.000 ₺', etki: 'Pazarlık +1 tur' },
];
const DUNYA = [
  '                                                  ',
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
  '            #                                     ',
];

function ofis(lv, firma, renk, ac) {
  const p = U('o');
  const F = firma.toLocaleUpperCase('tr-TR');
  const S = 1.75;
  const P = (x, y, dd) => { const k = 1 + (S - 1) * dd; return [400 + (x - 400) * k, 150 + (y - 150) * k]; };
  const pl = (a, fill, o = '') => PL(a, fill, o);
  const dG = (dd, inner) => { const k = 1 + (S - 1) * dd; return `<g transform="matrix(${f(k)} 0 0 ${f(k)} ${f(400 - 400 * k)} ${f(150 - 150 * k)})">${inner}</g>`; };
  function kutu(x1, x2, yT, yB, d1, d2, cc, o = {}) {
    let s = '';
    if (x2 < 400) s += pl([P(x2, yT, d1), P(x2, yT, d2), P(x2, yB, d2), P(x2, yB, d1)], o.yan || ton(cc, -0.35));
    if (x1 > 400) s += pl([P(x1, yT, d1), P(x1, yT, d2), P(x1, yB, d2), P(x1, yB, d1)], o.yan || ton(cc, -0.35));
    if (yT > 150) s += pl([P(x1, yT, d1), P(x2, yT, d1), P(x2, yT, d2), P(x1, yT, d2)], o.ust || ton(cc, 0.18));
    s += pl([P(x1, yT, d2), P(x2, yT, d2), P(x2, yB, d2), P(x1, yB, d2)], o.on || cc);
    return s;
  }
  const altin = '#e2b65c';
  const pal = [
    null,
    { duvar: '#c9bc9b', yan: '#b3a585', tavan: '#d8cfb8', zemin: '#7d7563', zemin2: '#6f6755' },
    { duvar: '#e9ecef', yan: '#d6dadf', tavan: '#f4f5f7', zemin: '#8a9099', zemin2: '#7d838c' },
    { duvar: '#3a2a20', yan: '#2f221a', tavan: '#e8e2d8', zemin: '#6d4a2e', zemin2: '#5e3f27' },
    { duvar: '#121a27', yan: '#0e1520', tavan: '#0b111b', zemin: '#1a2230', zemin2: '#151c28' },
  ][lv];
  let d = '';
  d += LG(p + 'gok', lv === 3 ? [[0, '#3b4f7a'], [0.45, '#c9805a'], [0.7, '#f2b56b'], [1, '#f6d39a']] : [[0, '#8fb6dc'], [1, '#d7e6f3']]);
  d += LG(p + 'su', [[0, '#d89a64'], [0.25, '#3c5d84'], [1, '#1d3452']]);
  d += LG(p + 'ahs', [[0, '#7a5232'], [0.5, '#5a3a22'], [1, '#3e2716']], 1, 0);
  d += LG(p + 'isik', [[0, '#fff', 0.35], [1, '#fff', 0]]);
  d += RG(p + 'par', [[0, '#9fd3ff', 0.55], [1, '#9fd3ff', 0]]);
  d += RG(p + 'lamba', [[0, '#ffe6a8', 0.5], [1, '#ffe6a8', 0]]);
  d += LG(p + 'ekran', [[0, '#0c2340'], [1, '#081629']]);
  d += LG(p + 'deri', [[0, '#4a2b1c'], [1, '#22130b']]);
  let s = `<defs>${d}</defs>`;
  /* oda */
  s += pl([P(170, 40, 0), P(630, 40, 0), P(630, 40, 1), P(170, 40, 1)], pal.tavan);
  s += pl([P(170, 40, 0), P(170, 290, 0), P(170, 290, 1), P(170, 40, 1)], pal.yan);
  s += pl([P(630, 40, 0), P(630, 290, 0), P(630, 290, 1), P(630, 40, 1)], ton(pal.yan, -0.06));
  s += pl([P(170, 290, 0), P(630, 290, 0), P(630, 290, 1), P(170, 290, 1)], pal.zemin);
  s += R(170, 40, 460, 250, pal.duvar);
  /* zemin dokusu */
  if (lv === 1) {
    for (let i = 0; i <= 10; i++) s += `<line x1="${f(P(170 + i * 46, 290, 0)[0])}" y1="290" x2="${f(P(170 + i * 46, 290, 1)[0])}" y2="${f(P(0, 290, 1)[1])}" stroke="${pal.zemin2}" stroke-width="1.2"/>`;
    for (const dd of [0.12, 0.27, 0.45, 0.66, 0.9]) s += `<line x1="${f(P(170, 290, dd)[0])}" y1="${f(P(170, 290, dd)[1])}" x2="${f(P(630, 290, dd)[0])}" y2="${f(P(630, 290, dd)[1])}" stroke="${pal.zemin2}" stroke-width="1.2"/>`;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const ds = [0, 0.12, 0.27, 0.45, 0.66, 0.9]; s += pl([P(170 + i * 46, 290, ds[j]), P(216 + i * 46, 290, ds[j]), P(216 + i * 46, 290, ds[j + 1]), P(170 + i * 46, 290, ds[j + 1])], '#000', 'opacity=".08"'); }
  } else {
    const n = lv === 4 ? 12 : 18;
    for (let i = 0; i <= n; i++) s += `<line x1="${f(P(170 + (i * 460) / n, 290, 0)[0])}" y1="290" x2="${f(P(170 + (i * 460) / n, 290, 1)[0])}" y2="${f(P(0, 290, 1)[1])}" stroke="${pal.zemin2}" stroke-width="${lv === 4 ? 0.8 : 1}"/>`;
    if (lv === 3) for (let i = 0; i < n; i++) for (const dd of [0.2 + (i % 3) * 0.13, 0.62 + (i % 2) * 0.17]) s += `<line x1="${f(P(170 + (i * 460) / n, 290, dd)[0])}" y1="${f(P(0, 290, dd)[1])}" x2="${f(P(170 + ((i + 1) * 460) / n, 290, dd)[0])}" y2="${f(P(0, 290, dd)[1])}" stroke="${pal.zemin2}" stroke-width="1"/>`;
  }
  /* tavan ışığı */
  if (lv === 1) s += pl([P(330, 40, 0.45), P(470, 40, 0.45), P(470, 40, 0.5), P(330, 40, 0.5)], '#fbfdf2') + pl([P(330, 40, 0.5), P(470, 40, 0.5), P(470, 44, 0.5), P(330, 44, 0.5)], '#cfd3c4');
  else for (const dd of lv === 4 ? [0.15, 0.4, 0.65, 0.9] : [0.25, 0.65]) for (const x of lv === 4 ? [220, 360, 500] : [260, 480]) s += pl([P(x, 40, dd), P(x + (lv === 4 ? 80 : 60), 40, dd), P(x + (lv === 4 ? 80 : 60), 40, dd + 0.05), P(x, 40, dd + 0.05)], lv === 4 ? '#7fc4ff' : '#ffffff', lv === 4 ? 'opacity=".55"' : '');

  if (lv === 1) {
    /* pencere: karşı binanın tuğlası */
    s += R(206, 86, 120, 110, '#6b3a2a');
    for (let r = 0; r < 14; r++) for (let k = 0; k < 9; k++) s += R(206 + k * 14 - (r % 2 ? 7 : 0), 86 + r * 8, 13, 7, r % 3 ? '#8a4a34' : '#7a3f2c');
    s += R(206, 86, 120, 110, `url(#${p}isik)`, 'opacity=".5"');
    s += R(200, 80, 132, 122, 'none', 'stroke="#efe8d6" stroke-width="8"') + R(264, 84, 4, 114, '#efe8d6') + R(204, 140, 124, 4, '#efe8d6');
    /* takvim, kâğıt tabela */
    s += R(470, 80, 56, 70, '#f7f3e8') + R(470, 80, 56, 16, '#b8322a') + T(498, 92, 'OCAK 2027', { fs: 7, fw: 800, a: 'middle' });
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) s += R(474 + k * 8.5, 100 + i * 11, 6, 7, '#d9d2bf');
    s += R(360, 170, 112, 34, '#fbfaf5', 'transform="rotate(-1.5 416 187)"') + T(416, 185, KISA(F, 22), { fs: F.length > 16 ? 8.5 : 10, fw: 900, f: '#1a1a1a', a: 'middle' }) + T(416, 197, 'İthalat · İhracat', { fs: 6.5, fw: 600, f: '#444', a: 'middle' });
    s += R(362, 168, 14, 5, '#e8dca0', 'opacity=".8"') + R(456, 168, 14, 5, '#e8dca0', 'opacity=".8"');
    /* dolap, masa, sandalye */
    s += kutu(560, 615, 170, 290, 0.02, 0.2, '#8a8f87');
    for (const y of [196, 228, 260]) s += pl([P(566, y, 0.2), P(609, y, 0.2), P(609, y + 2, 0.2), P(566, y + 2, 0.2)], '#5c6158');
    s += dG(0.1, R(574, 160, 18, 10, '#d6d0c2', 'rx="3"') + R(590, 162, 6, 3, '#d6d0c2'));
    s += kutu(384, 446, 206, 262, 0.3, 0.34, '#3f3f3f');
    s += kutu(330, 490, 226, 290, 0.42, 0.54, '#7b7f86', { ust: '#9ca1a8' });
    s += pl([P(338, 234, 0.54), P(482, 234, 0.54), P(482, 290, 0.54), P(338, 290, 0.54)], '#6a6e75');
    s += dG(0.47, R(340, 206, 44, 16, '#222', 'rx="2"') + R(338, 221, 48, 3, '#333') + R(342, 208, 40, 12, '#2c4a6a') + R(420, 214, 26, 8, '#1e1e1e', 'rx="3"') + R(412, 216, 12, 4, '#1e1e1e', 'rx="2"') + R(462, 206, 22, 16, '#f3f0e8') + R(464, 202, 22, 16, '#fbfaf5', 'transform="rotate(-6 475 210)"'));
    
  }
  if (lv === 2) {
    /* geniş pencere: şehir */
    s += R(196, 70, 250, 140, `url(#${p}gok)`);
    const kule = [[200, 150, 22], [226, 120, 16], [246, 160, 26], [276, 100, 20], [300, 138, 24], [330, 112, 14], [348, 150, 30], [382, 128, 18], [404, 160, 24], [428, 140, 18]];
    for (const [x, y, w] of kule) { s += R(x, y, w, 210 - y, '#8ea2b8'); for (let yy = y + 6; yy < 206; yy += 8) s += R(x + 3, yy, w - 6, 2, '#c9d8e6', 'opacity=".7"'); }
    s += R(196, 190, 250, 20, '#6e8196');
    for (const x of [258, 320, 382]) s += R(x, 70, 4, 140, '#b4bcc6');
    s += R(192, 66, 258, 148, 'none', 'stroke="#b4bcc6" stroke-width="8"');
    /* logo, beyaz tahta */
    s += R(476, 84, 128, 66, ton(renk, 0.85)) + T(540, 112, KISA(F, 26), { fs: F.length > 20 ? 7.5 : F.length > 14 ? 9 : 12, fw: 900, f: renk, a: 'middle', ls: 1 }) + R(500, 120, 80, 2, altin) + T(540, 136, 'DIŞ TİCARET', { fs: 7, fw: 700, f: renk, a: 'middle', ls: 3 });
    s += pl([P(170, 90, 0.25), P(170, 90, 0.55), P(170, 190, 0.55), P(170, 190, 0.25)], '#fbfbfb', 'stroke="#aab2bc" stroke-width="2"');
    s += PA(`M${f(P(170, 160, 0.3)[0])} ${f(P(170, 160, 0.3)[1])} Q${f(P(170, 110, 0.4)[0])} ${f(P(170, 110, 0.4)[1])} ${f(P(170, 130, 0.5)[0])} ${f(P(170, 130, 0.5)[1])}`, 'none', 'stroke="#2f6fd6" stroke-width="2" stroke-dasharray="5 4"');
    /* masalar ve personel */
    const masa = (x1, x2, dd, kisi) => {
      let o = kutu(x1, x2, 224, 290, dd, dd + 0.12, '#f2f3f5', { ust: '#ffffff', yan: '#c9ced5' });
      const mx = (x1 + x2) / 2;
      if (kisi) o += dG(dd - 0.04, PA(`M${mx - 4} 236 Q${mx - 2} 210 ${mx + 16} 208 Q${mx + 34} 210 ${mx + 36} 236 Z`, kisi.giysi) + R(mx + 12, 200, 8, 9, ton(kisi.ten, -0.15)) + `<ellipse cx="${mx + 16}" cy="194" rx="10" ry="11.5" fill="${kisi.ten}"/>` + PA(`M${mx + 5} 192 Q${mx + 6} 181 ${mx + 16} 181 Q${mx + 27} 181 ${mx + 27} 192 Q${mx + 21} 186 ${mx + 5} 192Z`, kisi.sac));
      o += dG(dd + 0.03, R(mx - 52, 192, 44, 28, '#2a2f37', 'rx="2"') + R(mx - 50, 194, 40, 24, '#3a4049') + R(mx - 33, 220, 6, 5, '#2a2f37') + R(mx + 30, 214, 30, 10, '#e6e9ee', 'rx="1"'));
      return o;
    };
    s += masa(214, 344, 0.22, { ten: '#d9a77f', sac: '#3a2418', giysi: '#2f4a6e' });
    s += masa(456, 586, 0.22, { ten: '#c48d65', sac: '#1a1410', giysi: '#7a2e3a' });
    s += kutu(345, 455, 262, 290, 0.66, 0.78, '#c9ced5', { ust: '#e3e6ea' }) + dG(0.7, C(400, 252, 6, '#fff') + R(396, 250, 8, 4, '#6b4428'));
    s += dG(0.05, R(604, 228, 22, 62, '#6a7a8a') + C(615, 206, 26, '#3c7a4a') + C(600, 196, 16, '#4d9160') + C(628, 194, 14, '#2f6b3d'));
  }
  if (lv === 3) {
    /* ahşap panel duvar */
    for (let i = 0; i < 10; i++) s += R(170 + i * 46, 40, 1.5, 250, '#000', 'opacity=".25"');
    s += R(170, 40, 460, 250, `url(#${p}ahs)`, 'opacity=".35"');
    /* tavandan tabana cam: Boğaz */
    s += R(250, 52, 300, 196, `url(#${p}gok)`);
    s += C(452, 168, 18, '#ffe6b0', 'opacity=".9"') + C(452, 168, 40, '#ffd38a', 'opacity=".2"');
    s += PA('M250 176 Q290 164 330 170 Q380 158 420 168 Q470 160 520 170 L550 168 V188 H250Z', '#4a3a52');
    for (let i = 0; i < 40; i++) s += R(256 + ((i * 37) % 290), 172 + ((i * 13) % 12), 2, 1.5, '#ffd59a', 'opacity=".8"');
    s += PA('M300 172 Q304 158 312 158 Q320 158 324 172Z', '#3a2c42') + R(296, 150, 2, 22, '#3a2c42') + R(326, 150, 2, 22, '#3a2c42') + R(310, 148, 3, 10, '#3a2c42');
    s += R(250, 186, 300, 62, `url(#${p}su)`);
    s += R(288, 118, 6, 87, '#2c2232') + R(497, 118, 6, 87, '#2c2232') + R(286, 140, 10, 3, '#2c2232') + R(495, 140, 10, 3, '#2c2232');
    s += PA('M250 200 L550 200', 'none', 'stroke="#2c2232" stroke-width="3"');
    s += PA('M291 124 Q395 200 499 124', 'none', 'stroke="#2c2232" stroke-width="1.6"');
    for (let x = 300; x < 495; x += 10) { const yy = 124 + (1 - Math.pow((x - 395) / 104, 2)) * -1 * 0 + 76 * (1 - Math.pow((x - 395) / 104, 2)) * 0; s += `<line x1="${x}" y1="${f(124 + 76 * (1 - Math.pow((x - 395) / 104, 2)) * 0.98 - 0)}" x2="${x}" y2="200" stroke="#2c2232" stroke-width=".5" opacity=".6"/>`; void yy; }
    for (let i = 0; i < 12; i++) s += R(430 + i * 4, 212 + (i % 3) * 7, 12 - (i % 4) * 2, 1.2, '#ffd59a', 'opacity=".6"');
    for (const x of [325, 400, 475]) s += R(x, 52, 3, 196, '#1d140e');
    s += R(246, 48, 308, 204, 'none', 'stroke="#1d140e" stroke-width="8"');
    /* tabela */
    /* kütüphane (sol duvar) */
    if (ac.kitap) {
      s += pl([P(170, 70, 0.08), P(170, 70, 0.38), P(170, 290, 0.38), P(170, 290, 0.08)], '#4a2e1c');
      for (let r = 0; r < 5; r++) {
        const y = 84 + r * 40;
        s += pl([P(170, y + 30, 0.09), P(170, y + 30, 0.37), P(170, y + 34, 0.37), P(170, y + 34, 0.09)], '#2b1a10');
        for (let k = 0; k < 9; k++) { const d1 = 0.1 + k * 0.03, d2 = d1 + 0.022; const hh = 18 + ((k * 7 + r * 3) % 10); s += pl([P(170, y + 30 - hh, d1), P(170, y + 30 - hh, d2), P(170, y + 30, d2), P(170, y + 30, d1)], ['#7a2e2a', '#2f4a6e', '#3e6a4a', '#b8893a', '#5a4a3a'][(k + r) % 5]); }
      }
    }
    /* tablo (sağ duvar) */
    if (ac.tablo) {
      const fr = [P(630, 96, 0.14), P(630, 96, 0.42), P(630, 196, 0.42), P(630, 196, 0.14)];
      s += pl(fr, '#b8893a');
      const ic = [P(630, 104, 0.16), P(630, 104, 0.4), P(630, 188, 0.4), P(630, 188, 0.16)];
      s += pl(ic, '#2a3e5a');
      const q = (y, dd) => P(630, y, dd);
      s += pl([q(150, 0.16), q(150, 0.4), q(188, 0.4), q(188, 0.16)], '#1f3348');
      s += pl([q(104, 0.16), q(104, 0.4), q(130, 0.4), q(130, 0.16)], '#c98a52', 'opacity=".55"');
      s += pl([q(150, 0.22), q(146, 0.34), q(158, 0.33), q(160, 0.23)], '#3a2416');
      s += pl([q(112, 0.27), q(146, 0.27), q(146, 0.25)], '#efe3c6') + pl([q(118, 0.3), q(146, 0.31), q(146, 0.29)], '#efe3c6');
      s += pl([P(630, 92, 0.25), P(630, 92, 0.31), P(630, 94, 0.31), P(630, 94, 0.25)], '#ffe6a8');
    }
    /* halı */
    if (ac.hali) {
      s += pl([P(250, 290, 0.32), P(550, 290, 0.32), P(550, 290, 0.92), P(250, 290, 0.92)], '#7a1f22');
      s += pl([P(262, 290, 0.35), P(538, 290, 0.35), P(538, 290, 0.89), P(262, 290, 0.89)], 'none', 'stroke="#d9b36a" stroke-width="3"');
      s += pl([P(330, 290, 0.5), P(470, 290, 0.5), P(470, 290, 0.75), P(330, 290, 0.75)], 'none', 'stroke="#1f3a5a" stroke-width="5"');
      s += pl([P(400, 290, 0.52), P(450, 290, 0.625), P(400, 290, 0.73), P(350, 290, 0.625)], '#d9b36a', 'opacity=".8"');
    }
    /* koltuk ve masa */
    s += dG(0.27, PA('M368 236 L366 186 Q366 166 400 164 Q434 166 434 186 L432 236 Z', `url(#${p}deri)`) + PA('M376 230 L375 190 Q376 176 400 175 Q424 176 425 190 L424 230Z', 'none', 'stroke="#0f0805" stroke-width="1" opacity=".6"'));
    s += kutu(300, 500, 220, 290, 0.36, 0.52, '#4a2c18', { ust: '#6b4428', on: `url(#${p}ahs)` });
    s += pl([P(300, 222, 0.52), P(500, 222, 0.52), P(500, 226, 0.52), P(300, 226, 0.52)], altin, 'opacity=".7"');
    if (ac.tabela) s += dG(0.52, R(330, 246, 140, 22, '#1c120b', 'rx="2"') + R(332, 248, 136, 18, 'none', `stroke="${altin}" stroke-width=".8"`) + T(400, 261, KISA(F, 24), { fs: F.length > 18 ? 8 : 9.5, fw: 800, f: altin, a: 'middle', ls: 2 }));
    s += dG(0.42, R(330, 204, 50, 16, '#14181e', 'rx="2"') + R(333, 206, 44, 12, '#1e3d66') + R(330, 219, 52, 2.5, '#2a3038') + C(452, 214, 7, '#3b5a8a') + R(450, 214, 4, 8, '#7a5a2a') + R(440, 221, 24, 2, '#b8893a') + R(396, 212, 30, 9, '#f5efe2'));
    s += dG(0.42, C(470, 200, 20, `url(#${p}lamba)`) + R(468, 202, 4, 18, altin) + PA('M460 202 L480 202 L476 190 L464 190Z', '#f0e6c8'));
    if (ac.koltuk) {
      s += kutu(190, 260, 238, 290, 0.6, 0.78, '#3a2418', { ust: '#5a3826', on: `url(#${p}deri)` });
      s += kutu(190, 260, 206, 248, 0.58, 0.62, '#2a1810', { on: `url(#${p}deri)` });
      s += kutu(540, 610, 238, 290, 0.6, 0.78, '#3a2418', { ust: '#5a3826', on: `url(#${p}deri)` });
      s += kutu(540, 610, 206, 248, 0.58, 0.62, '#2a1810', { on: `url(#${p}deri)` });
    }
    if (ac.maket) {
      s += kutu(560, 618, 250, 290, 0.1, 0.22, '#2b1a10');
      s += kutu(560, 618, 196, 250, 0.1, 0.22, '#9fc6e8', { on: '#bcd8ef', ust: '#d8e9f6' });
      s += pl([P(560, 196, 0.22), P(618, 196, 0.22), P(618, 250, 0.22), P(560, 250, 0.22)], '#ffffff', 'opacity=".12"');
      s += dG(0.16, PA('M566 236 L612 236 L608 244 L572 244Z', renk) + R(570, 226, 6, 10, '#e9edf2') + R(578, 228, 30, 8, '#a3492a') + R(590, 222, 10, 6, '#2f5d8a'));
    }
    if (ac.bitki) s += dG(0.08, R(196, 248, 26, 42, '#3a2a20') + C(209, 214, 26, '#4a6a3a') + C(196, 228, 16, '#5a7a44') + C(222, 200, 15, '#3e5e30') + R(207, 230, 3, 20, '#5a4030'));
  }
  if (lv === 4) {
    /* video duvarı */
    s += R(186, 58, 428, 168, '#05080d') + R(190, 62, 420, 160, `url(#${p}ekran)`);
    for (const x of [330, 470]) s += R(x, 62, 2, 160, '#05080d');
    s += R(190, 141, 420, 2, '#05080d');
    const cs = 5.2, ox = 336, oy = 74;
    DUNYA.forEach((row, r) => { for (let k = 0; k < row.length; k++) if (row[k] === '#') s += C(ox - 130 + k * cs * 1.05 + 120 - 120 + 0, oy + r * cs * 1.18, 1.5, '#3e7cb8', 'opacity=".85"'); });
    const tr = [ox - 130 + 27 * 5.46, oy + 5 * 6.14];
    for (const [hx, hy] of [[ox - 130 + 8 * 5.46, oy + 3 * 6.14], [ox - 130 + 41 * 5.46, oy + 6 * 6.14], [ox - 130 + 31 * 5.46, oy + 10 * 6.14], [ox - 130 + 22 * 5.46, oy + 2 * 6.14], [ox - 130 + 44 * 5.46, oy + 14 * 6.14]]) {
      const mx = (tr[0] + hx) / 2, my = Math.min(tr[1], hy) - 22;
      s += PA(`M${f(tr[0])} ${f(tr[1])} Q${f(mx)} ${f(my)} ${f(hx)} ${f(hy)}`, 'none', `stroke="${altin}" stroke-width="1.3" stroke-dasharray="3 2"`) + C(hx, hy, 2.4, altin);
    }
    s += C(tr[0], tr[1], 4, altin) + C(tr[0], tr[1], 9, altin, 'opacity=".25"');
    s += T(196, 74, 'FİLO · CANLI', { fs: 6.5, fw: 800, f: '#7fc4ff', ls: 1 });
    /* sol paneller */
    const kpi = [['GEMİ', '6'], ['TIR', '84'], ['UÇAK', '3'], ['KONTRAT', '41']];
    kpi.forEach(([a, v], i) => { s += T(200 + (i % 2) * 64, 92 + Math.floor(i / 2) * 26, a, { fs: 6, fw: 700, f: '#7f93ad' }) + T(200 + (i % 2) * 64, 106 + Math.floor(i / 2) * 26, v, { fs: 14, fw: 900, f: '#e9f1fb' }); });
    s += PA('M200 210 L220 196 L240 200 L260 182 L280 186 L300 168 L320 172', 'none', 'stroke="#3ecf8e" stroke-width="1.6"') + T(200, 160, 'AYLIK KÂR', { fs: 6, fw: 700, f: '#7f93ad' });
    for (let i = 0; i < 6; i++) { s += R(480, 152 + i * 11, 120, 8, '#0f2846') + R(480, 152 + i * 11, 40 + ((i * 29) % 70), 8, i === 2 ? '#d0312d' : '#2f6fd6', 'opacity=".8"'); }
    s += T(480, 74, 'LİMANLAR', { fs: 6.5, fw: 800, f: '#7fc4ff', ls: 1 });
    [['Ambarlı', 'yanaştı'], ['Mersin', 'gümrükte'], ['Hamburg', 'yolda 3g'], ['Şanghay', 'yükleniyor'], ['Cebeli Ali', 'yolda 9g']].forEach(([a, b], i) => { s += T(480, 90 + i * 10, a, { fs: 6.5, fw: 700, f: '#c9d6e6' }) + T(604, 90 + i * 10, b, { fs: 6.5, fw: 600, f: i === 1 ? '#ffb347' : '#3ecf8e', a: 'end' }); });
    s += C(400, 150, 210, `url(#${p}par)`, 'opacity=".25"');
    /* tabela */
    s += R(300, 36, 200, 18, '#0b111b') + T(400, 49, KISA(F, 26) + ' · OPERASYON', { fs: 8, fw: 900, f: altin, a: 'middle', ls: 2 });
    /* konsollar ve operatörler */
    const sira = (dd, xs) => {
      let o = kutu(196, 604, 232, 290, dd, dd + 0.1, '#1c2533', { ust: '#2a3546', yan: '#141b26' });
      o += pl([P(196, 232, dd + 0.1), P(604, 232, dd + 0.1), P(604, 236, dd + 0.1), P(196, 236, dd + 0.1)], '#7fc4ff', 'opacity=".35"');
      for (const x of xs) {
        o += dG(dd + 0.02, R(x - 34, 196, 32, 22, '#0a0f17', 'rx="1.5"') + R(x - 32, 198, 28, 18, '#123a66') + R(x + 2, 196, 32, 22, '#0a0f17', 'rx="1.5"') + R(x + 4, 198, 28, 18, '#0f3a2e') + R(x - 30, 202, 18, 2, '#7fc4ff', 'opacity=".7"') + R(x + 6, 206, 22, 2, '#3ecf8e', 'opacity=".7"') + R(x - 2, 218, 4, 14, '#0a0f17'));
        o += dG(dd + 0.14, R(x - 16, 232, 32, 30, '#0d1219', 'rx="6"') + C(x, 222, 9, '#2a1d16') + PA(`M${x - 18} 252 Q${x - 16} 232 ${x} 231 Q${x + 16} 232 ${x + 18} 252Z`, ['#2f4a6e', '#3a3f46', '#5a2e3a', '#2f5a4a'][x % 4]));
      }
      return o;
    };
    s += sira(0.22, [250, 330, 470, 550]);
    s += sira(0.55, [240, 320, 400, 480, 560]);
  }
  /* ön plan ışık süzmesi */
  if (lv !== 4) s += pl([P(170, 290, 0.05), P(630, 290, 0.05), P(630, 290, 1), P(170, 290, 1)], '#000', 'opacity=".08"');
  return svg('0 0 800 395', s);
}

if (typeof module !== 'undefined') module.exports = { TIRLAR, ARABALAR, UCAKLAR, GEMILER, OFISLER, DEKOR, tir, araba, ucak, gemi, ofis };

/* ======================= DEPO ======================= */
const DEPOLAR = [
  { id: 'liman', ad: 'Liman ardiyesi', esin: 'Varsayılan · herkes kullanır', tur: 'kira', fiyat: 'TEU başı günlük',
    not: 'İlk 5 gün ucuz, sonra her gün katlanarak artar. Gümrükte bekleyen yük buraya düşer. Kalabalık dönemde yer bulunmayabilir.' },
  { id: 'kira', ad: 'Kiralık depo · 2.000 m²', esin: 'Esnek, aylık kira', tur: 'oyun', fiyat: '300.000 ₺/ay',
    not: '3, 6 ya da 12 aylık sözleşme; uzun sözleşme ucuz ama erken çıkarsan 2 aylık ceza. Üzerinde değişiklik yapamazsın; soğuk oda kurulamaz.' },
  { id: 'mulk', ad: 'Kendi lojistik merkezin · 10.000 m²', esin: 'Satın alınır · çok pahalı', tur: 'oyun', fiyat: '110.000.000 ₺', premium: true,
    not: 'Kira yok, yalnızca bakım ve emlak vergisi. Soğuk oda, antrepo lisansı, raf sistemi kurulabilir. Değeri yılda %8 artar, kredide teminat olur, boş alanı başkasına kiraya verebilirsin.' },
];
function depo(m, firma, renk) {
  const p = U('d');
  const F = firma.toLocaleUpperCase('tr-TR');
  const G = 222, altin = '#e2b65c';
  let d = ortakDefs(p);
  d += LG(p + 'bg', [[0, '#1d3352'], [1, '#0e1a2c']]);
  d += `<pattern id="${p}ol" width="6" height="200" patternUnits="userSpaceOnUse"><rect width="6" height="200" fill="none"/><rect width="2.5" height="200" fill="#000" opacity=".16"/><rect x="3" width="1.5" height="200" fill="#fff" opacity=".08"/></pattern>`;
  d += `<pattern id="${p}pn" width="200" height="14" patternUnits="userSpaceOnUse"><rect width="200" height="14" fill="none"/><rect y="13" width="200" height="1" fill="#000" opacity=".18"/></pattern>`;
  d += `<pattern id="${p}ko" width="3" height="40" patternUnits="userSpaceOnUse"><rect width="3" height="40" fill="none"/><rect width="1.4" height="40" fill="#000" opacity=".2"/></pattern>`;
  d += LG(p + 'cam', [[0, '#5f86b4'], [0.5, '#22405f'], [1, '#0f2238']]);
  d += LG(p + 'dv', [[0, '#e9edf2'], [1, '#b9c2ce']]);
  d += LG(p + 'esk', [[0, '#b9b2a2'], [1, '#8a8474']]);
  let s = `<defs>${d}</defs>` + R(0, 0, 700, 260, `url(#${p}bg)`) + R(0, G, 700, 38, '#1a2029') + R(0, G, 700, 1.5, '#2e3a4b');
  s += golge(p, 350, G + 1, 330, 6);
  if (m.id === 'liman') {
    for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) {
      if (r === 3 && k % 3 === 1) continue;
      const x = 40 + k * 34, y = G - (r + 1) * 22;
      s += R(x, y, 32, 21, KONT[(k * 7 + r * 3 + ((k * r) % 5)) % KONT.length]) + R(x, y, 32, 21, `url(#${p}ko)`) + R(x, y, 32, 1.2, '#fff', 'opacity=".2"');
    }
    const kx = 200;
    s += R(kx, 70, 8, G - 70, '#e2b65c') + R(kx + 260, 70, 8, G - 70, '#e2b65c') + R(kx - 6, 62, 280, 12, '#d0a24a') + R(kx + 110, 74, 28, 18, '#13213a') + R(kx + 116, 78, 16, 8, `url(#${p}cam)`);
    s += PA(`M${kx + 124} 92 V140`, 'none', 'stroke="#c9d1dc" stroke-width="1.2"') + R(kx + 108, 140, 34, 6, '#3a414b');
    s += T(36, 40, 'LİMAN ARDİYESİ', { fs: 13, fw: 900, f: '#c9d6e6', ls: 2 }) + T(36, 56, 'Gün 1–5: 400 ₺/TEU · Gün 6–10: 1.200 ₺ · Gün 11+: 3.000 ₺', { fs: 9, fw: 700, f: '#8e9bb1' });
    return svg('0 0 700 260', s);
  }
  if (m.id === 'kira') {
    const bina = 'M90 222 V120 L350 92 L610 120 V222 Z';
    s += PA(bina, `url(#${p}esk)`) + PA(bina, `url(#${p}ol)`);
    s += PA('M84 122 L350 88 L616 122', 'none', 'stroke="#6f6a5d" stroke-width="5"');
    for (const x of [150, 300, 450]) {
      s += R(x, 150, 90, 72, '#3e4248');
      for (let i = 0; i < 12; i++) s += R(x, 150 + i * 6, 90, 1, '#000', 'opacity=".35"');
      s += R(x - 4, 146, 98, 4, '#5c5a52');
    }
    s += R(560, 176, 26, 46, '#5c5a52') + C(580, 200, 1.6, '#c9c1ad');
    s += R(238, 104, 224, 34, '#b8322a', 'rx="2"') + T(350, 126, 'KİRALIK DEPO · 2.000 m²', { fs: 14, fw: 900, a: 'middle', ls: 1 });
    s += R(160, 196, 70, 18, '#f4f1e8', 'transform="rotate(-2 195 205)"') + T(195, 209, KISA(F, 14), { fs: 6.5, fw: 900, f: '#222', a: 'middle' });
    for (const x of [70, 630]) s += R(x - 2, 200, 4, 22, '#ffb000') + R(x - 2, 206, 4, 3, '#1a1a1a');
    return svg('0 0 700 260', s);
  }
  /* kendi lojistik merkezin */
  s += R(40, 84, 520, 138, `url(#${p}dv)`) + R(40, 84, 520, 138, `url(#${p}pn)`);
  s += R(40, 70, 520, 26, renk) + R(40, 96, 520, 3, altin);
  s += T(300, 89, F, { fs: F.length > 18 ? 15 : 18, fw: 900, a: 'middle', ls: 3 });
  for (const x of [80, 150, 220]) s += R(x, 60, 40, 10, '#8d98a8') + R(x + 4, 56, 32, 4, '#5d6878');
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 64;
    s += R(x - 3, 136, 50, 4, '#20252c') + R(x, 140, 44, 54, '#2a3038');
    for (let k = 0; k < 9; k++) s += R(x, 140 + k * 6, 44, 1, '#000', 'opacity=".35"');
    s += R(x - 4, 136, 4, 58, '#111') + R(x + 44, 136, 4, 58, '#111') + R(x - 2, 194, 48, 28, '#3a414b') + R(x + 18, 198, 8, 6, i < 2 ? '#3ecf8e' : '#d0312d');
  }
  /* soğuk oda bölümü */
  s += R(452, 120, 100, 102, '#dbe8f3') + R(452, 120, 100, 102, `url(#${p}pn)`) + R(452, 120, 100, 14, '#2f6fd6') + T(502, 131, 'SOĞUK ODA', { fs: 7.5, fw: 900, a: 'middle', ls: 1.5 }) + T(502, 158, '−25 °C', { fs: 16, fw: 900, f: '#2f6fd6', a: 'middle' }) + R(476, 170, 52, 52, '#c4d4e2', 'stroke="#8aa4bd" stroke-width="1"');
  /* cam ofis bloğu */
  s += R(560, 60, 110, 162, `url(#${p}cam)`);
  for (let r = 0; r < 6; r++) s += R(560, 60 + r * 27, 110, 2, '#c9d1dc');
  for (const x of [596, 633]) s += R(x, 60, 2, 162, '#c9d1dc');
  s += R(560, 56, 110, 6, renk) + R(598, 190, 34, 32, '#0b1420') + R(610, 186, 10, 4, altin);
  s += T(615, 52, 'ANTREPO · LİSANSLI', { fs: 7, fw: 800, f: altin, a: 'middle', ls: 1 });
  /* yanaşmış tır */
  const t = tir(TIRLAR[3], firma, renk, true).replace('<svg ', '<svg x="14" y="159" width="260" height="70" ');
  s += t;
  for (const x of [276, 340, 404]) s += R(x, 202, 5, 20, '#ffb000') + R(x, 208, 5, 3, '#1a1a1a');
  return svg('0 0 700 260', s);
}
if (typeof module !== 'undefined') module.exports.depo = depo, module.exports.DEPOLAR = DEPOLAR;
