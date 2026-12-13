/**
 * Şehir adlarının ekran uzayında çakışmasız yerleşimi. Saf işlev: harita birimi + k (birim/piksel) alır,
 * yerleşen etiketleri döndürür. Öncelik sırasıyla yerleştirir; hiçbir aday yerde sığmayan ad atlanır.
 */

export interface LabelIn {
  id: string;
  text: string;
  /** Şehir noktası, harita birimi. */
  x: number;
  y: number;
  /** Yazı boyu, ekran pikseli. */
  size: number;
  bold?: boolean;
  /** Büyük önce yerleşir. */
  prio: number;
}

export interface LabelOut extends LabelIn {
  /** Yazının çapa noktası (harita birimi) ve hizası. */
  lx: number;
  ly: number;
  anchor: 'start' | 'middle' | 'end';
}

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const hit = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** Yaklaşık yazı genişliği (piksel). */
export const textWidth = (text: string, size: number, bold?: boolean) => text.length * size * (bold ? 0.6 : 0.55);

/**
 * @param dots Tüm şehir noktaları (harita birimi); etiketler bunların üstüne binmez.
 * @param blocked Ekstra dolu alanlar (harita birimi).
 */
export function placeLabels(items: LabelIn[], k: number, dots: { x: number; y: number }[], blocked: Rect[] = []): LabelOut[] {
  const pad = 2;
  const placed: Rect[] = blocked.map((b) => ({ x0: b.x0 / k, y0: b.y0 / k, x1: b.x1 / k, y1: b.y1 / k }));
  const dotRects: Rect[] = dots.map((d) => ({ x0: d.x / k - 4, y0: d.y / k - 4, x1: d.x / k + 4, y1: d.y / k + 4 }));
  const out: LabelOut[] = [];
  const sorted = [...items].sort((a, b) => b.prio - a.prio || a.text.localeCompare(b.text, 'tr'));
  for (const it of sorted) {
    const px = it.x / k;
    const py = it.y / k;
    const w = textWidth(it.text, it.size, it.bold);
    const h = it.size;
    const g = 6;
    // Adaylar: sağ, sol, sağ üst, sağ alt, üst, alt. (dx, dy: yazı taban çizgisi, anchor)
    const cands: [number, number, LabelOut['anchor']][] = [
      [g, h * 0.36, 'start'],
      [-g, h * 0.36, 'end'],
      [g - 2, -g + 1, 'start'],
      [g - 2, h + 2, 'start'],
      [0, -g - 1, 'middle'],
      [0, h + g, 'middle'],
      [-g + 2, -g + 1, 'end'],
      [-g + 2, h + 2, 'end'],
    ];
    for (const [dx, dy, anchor] of cands) {
      const x0 = px + dx - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
      const r: Rect = { x0: x0 - pad, x1: x0 + w + pad, y0: py + dy - h * 0.82 - pad, y1: py + dy + h * 0.2 + pad };
      if (placed.some((p) => hit(p, r))) continue;
      // Kendi noktası dışındaki noktaların üstüne binmesin (genel merkez/ofis/aktif şehir adları hariç: onlar her zaman yazılır).
      if (it.prio < 70 && dotRects.some((d) => hit(d, r) && !(Math.abs((d.x0 + d.x1) / 2 - px) < 0.5 && Math.abs((d.y0 + d.y1) / 2 - py) < 0.5))) continue;
      placed.push(r);
      out.push({ ...it, lx: (px + dx) * k, ly: (py + dy) * k, anchor });
      break;
    }
  }
  return out;
}
