import type { LonLat } from './types';

/** Harita çizim ölçeği: 1 derece = 8 birim. */
export const MAP_SCALE = 8;
export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 536;

const RAD = Math.PI / 180;
/** Mercator: gerçek haritalardaki gibi kıyı biçimleri korunur. */
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(84, lat)) * RAD) / 2)) / RAD;
const TOP = merc(62);

export function project([lon, lat]: LonLat): [number, number] {
  return [(lon + 12) * MAP_SCALE, (TOP - merc(lat)) * MAP_SCALE];
}

export interface ProjectedPath {
  points: [number, number][];
  lengths: number[];
  total: number;
}

export function projectPath(path: LonLat[]): ProjectedPath {
  const points = path.map(project);
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  return { points, lengths, total: lengths[lengths.length - 1] };
}

/** Yol üzerinde t (0–1) konumundaki nokta ve hareket yönü (derece). */
export function pointAt(p: ProjectedPath, t: number): { x: number; y: number; angle: number } {
  const target = p.total * Math.min(1, Math.max(0, t));
  let i = 1;
  while (i < p.lengths.length - 1 && p.lengths[i] < target) i++;
  const [ax, ay] = p.points[i - 1];
  const [bx, by] = p.points[i];
  const seg = p.lengths[i] - p.lengths[i - 1] || 1;
  const f = (target - p.lengths[i - 1]) / seg;
  return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, angle: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
}

export function pathD(points: [number, number][], close = false): string {
  return 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + (close ? 'Z' : '');
}
