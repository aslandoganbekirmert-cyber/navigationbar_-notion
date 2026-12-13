import { CITIES } from '@/game/data/cities';
import { ARDIYE, DEPOT_SIZES } from '@/game/data/depots';
import { VOLUMES } from '@/game/data/modes';
import { PROVINCE_BY_ID } from '@/game/data/provinces';
import { DAY, MONTH_DAYS, depotCapacity, px } from '@/game/engine';
import type { DepotKind, DepotSize, GameState } from '@/game/types';
import { colors } from '@/ui/theme';

export const KIND_LABEL: Record<DepotKind, string> = { ardiye: 'Liman ardiyesi', kira: 'Kiralık depo', mulk: 'Kendi deposun' };

export const cityName = (id: string) => CITIES[id]?.name ?? id;

/** Gün cinsinden yaş (oyun günü). */
export const ageDays = (g: GameState, at: number) => Math.max(0, (g.clock - at) / DAY);

/**
 * Motorun günlük ardiye hesabının aynısı (time.ts stepDepots):
 * kapasiteyi aşan her parti için TEU × günlük ücret × 1,25^(gün − 5).
 */
export function ardiyeDaily(g: GameState, city: string): { total: number; byItem: Record<string, number> } {
  const d = g.depots[city];
  const byItem: Record<string, number> = {};
  if (!d) return { total: 0, byItem };
  const cap = depotCapacity(g, city);
  let used = 0;
  let total = 0;
  for (const it of d.items) {
    const teu = VOLUMES[it.volume]?.teu ?? 1;
    used += teu;
    if (used <= cap) continue;
    const extra = Math.max(0, ageDays(g, it.arrivedAt) - ARDIYE.freeDays);
    const fee = px(g, ARDIYE.perTeuDay) * teu * Math.pow(ARDIYE.growth, Math.min(20, extra));
    byItem[it.id] = fee;
    total += fee;
  }
  return { total, byItem };
}

/** rentDepot ile aynı aylık kira hesabı. */
export function rentPrice(g: GameState, city: string, size: DepotSize, months: number): number {
  const disc = months >= 12 ? 0.85 : months >= 6 ? 0.92 : 1;
  const pricey = (PROVINCE_BY_ID[city]?.mods.rent ?? 1) > 1;
  return Math.round((px(g, DEPOT_SIZES[size].rent) * disc * (pricey ? 1.3 : 1)) / 100) * 100;
}

export const isPriceyCity = (city: string) => (PROVINCE_BY_ID[city]?.mods.rent ?? 1) > 1;

/** endLease erken çıkış sayar mı? (bitişe 1 aydan fazla varsa) */
export const earlyExit = (g: GameState, leaseUntil?: number) => (leaseUntil ?? 0) > g.clock + MONTH_DAYS * DAY;

export const pct = (x: number) => `%${Math.round(x * 100)}`;

export const SW_STATUS: Record<'yok' | 'kurulum' | 'calisiyor' | 'coktu' | 'onarimda', { label: string; color: string }> = {
  yok: { label: 'yok', color: colors.mute },
  kurulum: { label: 'kuruluyor', color: colors.cyan },
  calisiyor: { label: 'çalışıyor', color: colors.profit },
  coktu: { label: 'çöktü', color: colors.warn },
  onarimda: { label: 'onarımda', color: colors.warn },
};

/** Aylık çökme olasılığını sade dile çevirir. */
export const reliabilityText = (p: number) => (p >= 0.1 ? 'Sık çöker' : p >= 0.06 ? 'Ara sıra çöker' : p >= 0.03 ? 'Nadiren çöker' : 'Çok sağlam');
