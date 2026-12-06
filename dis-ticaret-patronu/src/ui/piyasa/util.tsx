import { View } from 'react-native';

import { CITIES } from '@/game/data/cities';
import { COUNTRIES } from '@/game/data/countries';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { DAY } from '@/game/engine';
import { tl } from '@/game/format';
import type { DocId, Offer, RouteDef } from '@/game/types';
import { Pill } from '@/ui/kit';
import { colors } from '@/ui/theme';

/** Belge adlarının kısa hali (liste satırları için). */
export const DOC_SHORT: Record<DocId, string> = {
  mense: 'Menşe',
  eur1: 'EUR.1',
  atr: 'A.TR',
  ce: 'CE',
  helal: 'Helal',
  bitki: 'Bitki',
};

export const offerRoute = (o: Offer): RouteDef => ROUTE_BY_ID[o.routeId];

/** Rotanın yabancı ucundaki ülke adı. */
export function foreignCountry(r: RouteDef): string {
  const foreign = CITIES[r.from].domestic ? r.to : r.from;
  return COUNTRIES[CITIES[foreign].country]?.name ?? '';
}

export function routeText(r: RouteDef): string {
  return `${CITIES[r.from].name} → ${CITIES[r.to].name}`;
}

/** Oyun günü cinsinden kalan süre metni. */
export function daysLeft(until: number, clock: number): string {
  const d = (until - clock) / DAY;
  if (d <= 0) return 'bitti';
  if (d < 1) return 'son gün';
  return `${Math.ceil(d)} gün`;
}

export function daysText(days: number): string {
  return `${days.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} gün`;
}

/** Teklif etiketleri: kontrat, fuar, ihale, pazarlık. */
export function OfferPills({ offer }: { offer: Offer }) {
  const pills: { label: string; color: string }[] = [];
  if (offer.deadline) pills.push({ label: offer.bonus ? `Kontrat +${tl(offer.bonus)}` : 'Kontrat', color: colors.cyan });
  if (offer.tag === 'fuar') pills.push({ label: 'Fuar', color: colors.gold });
  if (offer.tag === 'ihale') pills.push({ label: 'İhale', color: '#B9A7FF' });
  if (offer.tag === 'distributor') pills.push({ label: 'Distribütör', color: colors.gold });
  if (offer.nego) pills.push({ label: 'Pazarlık yapıldı', color: colors.profit });
  if (!pills.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {pills.map((p) => (
        <Pill key={p.label} label={p.label} color={p.color} />
      ))}
    </View>
  );
}

/** Motorun düz sayılarını (ör. "Teklifi: 1234500") okunur paraya çevirir. */
export function moneyInText(text: string): string {
  return text.replace(/\d{4,}/g, (m) => tl(Number(m)));
}
