import { StyleSheet, Text, View } from 'react-native';

import { tl } from '@/game/format';
import { useGame } from '@/store/game';

import { mono } from './Monitor';
import { colors, space } from './theme';

/** Oyun saati 1. gün 08:00'de (İstanbul) başlar. */
const START = 8 * 3_600_000;
const ZONES = [
  ['İSTANBUL', 0],
  ['HAMBURG', -2],
  ['DUBAİ', 1],
  ['ŞANGHAY', 5],
] as const;

function hhmm(ms: number): string {
  const m = Math.floor(ms / 60_000);
  const h = (((Math.floor(m / 60) % 24) + 24) % 24).toString().padStart(2, '0');
  return `${h}:${(m % 60).toString().padStart(2, '0')}`;
}

function Light({ label, on }: { label: string; on: boolean }) {
  const c = on ? colors.profit : colors.warn;
  return (
    <View style={styles.lightRow}>
      <View style={[styles.dot, { backgroundColor: c, shadowColor: c }]} />
      <Text style={styles.lightText}>{label}</Text>
    </View>
  );
}

export function CommandHeader({ title = 'Komuta Odası' }: { title?: string }) {
  const clock = useGame((s) => s.game.clock);
  const cash = useGame((s) => s.game.cash);
  const shipments = useGame((s) => s.game.shipments);
  const slots = useGame((s) => s.game.slots);
  const profit = useGame((s) => s.game.stats.profit);
  const t = START + clock;
  const day = Math.floor(t / 86_400_000) + 1;
  const customsOk = !shipments.some((s) => s.customs?.status === 'aktif');
  const slotsOk = shipments.length < slots;

  return (
    <View style={styles.bar}>
      <View>
        <Text style={styles.kicker}>{title.toLocaleUpperCase('tr')}</Text>
        <Text style={styles.firm}>Mahmutpaşa Ofisi · Gün {day}</Text>
      </View>
      <View style={styles.sep} />
      <View style={styles.clocks}>
        {ZONES.map(([name, off]) => (
          <View key={name} style={{ alignItems: 'center' }}>
            <Text style={[styles.clock, mono]}>{hhmm(t + off * 3_600_000)}</Text>
            <Text style={styles.zone}>{name}</Text>
          </View>
        ))}
      </View>
      <View style={styles.sep} />
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Light label="GÜMRÜK" on={customsOk} />
        <Light label={`YUVA ${shipments.length}/${slots}`} on={slotsOk} />
      </View>
      <View style={{ marginLeft: 'auto', alignItems: 'flex-end' }}>
        <Text style={[styles.cash, mono]} accessibilityLabel={`Nakit ${tl(cash)}`}>
          {tl(cash)}
        </Text>
        <Text style={[styles.sub, mono, { color: profit >= 0 ? colors.profit : colors.warn }]}>Toplam kâr {tl(profit)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 40, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.s },
  kicker: { fontSize: 9, letterSpacing: 2.2, fontWeight: '800', color: colors.gold },
  firm: { fontSize: 13, fontWeight: '800', color: colors.ink },
  sep: { width: 1, height: 24, backgroundColor: colors.line },
  clocks: { flexDirection: 'row', gap: space.m },
  clock: { fontSize: 13, fontWeight: '700', color: colors.ink },
  zone: { fontSize: 8, letterSpacing: 1.2, color: colors.mute },
  lightRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, shadowOpacity: 0.9, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  lightText: { fontSize: 9, letterSpacing: 1, color: colors.mute, fontWeight: '600' },
  cash: { fontSize: 18, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 10 },
});
