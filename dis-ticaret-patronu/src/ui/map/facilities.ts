import { CITIES } from '@/game/data/cities';
import { ROUTES } from '@/game/data/routes';
import { project } from '@/game/geo';
import type { LonLat, Mode } from '@/game/types';

/** Rotalardan türetilen tesisler: liman, havalimanı (şehirde), sınır kapısı ve kanal/boğaz (yolda). */
export type FacilityKind = 'liman' | 'havalimani' | 'kapi' | 'kanal';

export interface Facility {
  id: string;
  kind: FacilityKind;
  name: string;
  x: number;
  y: number;
}

const SEA: Mode[] = ['gemi', 'roro'];
/** Kıyı şehirleri: iç bölgeden çıkan deniz rotalarının limanı şehirde değildir, simge gösterilmez. */
const COASTAL = new Set([
  'istanbul', 'izmir', 'mersin', 'kocaeli', 'hatay', 'antalya', 'samsun', 'trabzon', 'rize', 'tekirdag', 'rotterdam', 'hamburg', 'trieste',
  'shenzhen', 'sanghay', 'dubai', 'newyork', 'novorossiysk', 'kostence', 'marsilya', 'barselona', 'iskenderiye', 'cidde', 'kazablanka',
  'mumbai', 'singapur', 'tokyo', 'houston', 'losangeles', 'santos', 'seul', 'baku', 'londra',
]);

/** Geçiş noktaları (rota `via` ve gümrük yeri adlarından). */
export const GATES: { id: string; name: string; kind: FacilityKind; pos: LonLat; match: string }[] = [
  { id: 'kapikule', name: 'Kapıkule', kind: 'kapi', pos: [26.65, 41.72], match: 'kapikule' },
  { id: 'habur', name: 'Habur', kind: 'kapi', pos: [42.5, 37.12], match: 'habur' },
  { id: 'kapikoy', name: 'Kapıköy', kind: 'kapi', pos: [44.3, 38.32], match: 'kapikoy' },
  { id: 'sarp', name: 'Sarp', kind: 'kapi', pos: [41.55, 41.52], match: 'Sarp' },
  { id: 'suveys', name: 'Süveyş', kind: 'kanal', pos: [32.35, 30.55], match: 'suveys' },
  { id: 'cebelitarik', name: 'Cebelitarık', kind: 'kanal', pos: [-5.6, 35.95], match: 'cebelitarik' },
];

export const GATE_POS: Record<string, LonLat> = Object.fromEntries(GATES.map((g) => [g.id, g.pos]));

/** Şehir tesisleri (liman/havalimanı) şehir noktasının yanına, geçişler kendi yerine konur. */
export const FACILITIES: Facility[] = (() => {
  const ports = new Set<string>();
  const airports = new Set<string>();
  const used = new Set<string>();
  for (const r of ROUTES) {
    const set = SEA.includes(r.mode) ? ports : r.mode === 'ucak' ? airports : null;
    set?.add(r.from);
    set?.add(r.to);
    for (const v of r.via ?? []) used.add(v);
    for (const g of GATES) if (r.customsPlace.includes(g.match)) used.add(g.id);
  }
  const out: Facility[] = [];
  for (const id of ports) {
    const c = CITIES[id];
    if (!c || !COASTAL.has(id)) continue;
    const [x, y] = project(c.pos);
    out.push({ id: `p-${id}`, kind: 'liman', name: c.name, x, y });
  }
  for (const id of airports) {
    const c = CITIES[id];
    if (!c) continue;
    const [x, y] = project(c.pos);
    out.push({ id: `a-${id}`, kind: 'havalimani', name: c.name, x, y });
  }
  for (const g of GATES) {
    if (!used.has(g.id)) continue;
    const [x, y] = project(g.pos);
    out.push({ id: `g-${g.id}`, kind: g.kind, name: g.name, x, y });
  }
  return out;
})();
