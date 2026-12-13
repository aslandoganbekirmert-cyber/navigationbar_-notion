import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { DAY, dateText, level, reputation, slots } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { todayKey } from '@/store/today';
import { MuhurAmount } from '@/ui/muhur/Muhur';

import { mono } from './Monitor';
import { colors, font, space } from './theme';

/** Oyun saati: bir oyun günü 24 oyun saati, gün 08:00'de başlar. */
const START_H = 8;
const ZONES = [
  ['İST', 0],
  ['HAM', -2],
  ['DXB', 1],
  ['SHA', 5],
] as const;

function hhmm(clock: number, offH: number): string {
  const mins = Math.floor((clock / DAY) * 24 * 60) + (START_H + offH) * 60;
  const h = (((Math.floor(mins / 60) % 24) + 24) % 24).toString().padStart(2, '0');
  return `${h}:${(((mins % 60) + 60) % 60).toString().padStart(2, '0')}`;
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
  const g = useGame((s) => s.game);
  const speed = useGame((s) => s.speed);
  const customsOk = !g.shipments.some((s) => s.customs?.status === 'aktif');
  const n = slots(g);
  const wide = useWindowDimensions().width >= 900;
  return (
    <View style={styles.bar}>
      <View style={{ maxWidth: 170 }}>
        <Text style={styles.kicker} numberOfLines={1}>
          {title.toLocaleUpperCase('tr')}
        </Text>
        <Text style={[styles.firm, { color: g.profile.color || colors.ink }]} numberOfLines={1}>
          {g.profile.firm || 'Dış Ticaret Patronu'}
        </Text>
      </View>
      <View style={styles.sep} />
      <View>
        <Text style={styles.date}>{dateText(g.clock)}</Text>
        {wide ? (
          <View style={styles.clocks}>
            {ZONES.map(([name, off]) => (
              <Text key={name} style={[styles.clock, mono]}>
                <Text style={styles.zone}>{name} </Text>
                {hhmm(g.clock, off)}
              </Text>
            ))}
          </View>
        ) : (
          <Text style={[styles.clock, mono]}>{hhmm(g.clock, 0)}</Text>
        )}
      </View>
      <View style={styles.sep} />
      <View style={{ gap: 2 }}>
        <Light label={speed === 0 ? 'DURAKLATILDI' : `GÜMRÜK`} on={speed !== 0 && customsOk} />
        <Light label={`YUVA ${g.shipments.length}/${n}`} on={g.shipments.length < n} />
      </View>
      {wide ? (
        <>
          <View style={styles.sep} />
          <View>
            <Text style={styles.small}>
              SV <Text style={styles.strong}>{level(g)}</Text> · İTİBAR <Text style={styles.strong}>{reputation(g)}</Text>
            </Text>
            <Text style={[styles.small, mono]}>
              $ {g.fx.usd.toFixed(2)} · € {g.fx.eur.toFixed(2)}
            </Text>
          </View>
        </>
      ) : null}
      <Pressable
        onPress={() => router.push('/muhur')}
        hitSlop={6}
        style={styles.muhur}
        accessibilityRole="button"
        accessibilityLabel={`${g.muhur} Mühür. Mühür ekranını aç.`}>
        <MuhurAmount n={g.muhur} size={16} />
        {g.daily.key !== todayKey() ? <View style={styles.badge} /> : null}
      </Pressable>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.cash, mono, g.cash < 0 && { color: colors.warn }]} accessibilityLabel={`Nakit ${tl(g.cash)}`}>
          {tl(g.cash)}
        </Text>
        <Text style={[styles.small, mono, { color: g.stats.profit >= 0 ? colors.profit : colors.warn }]}>Toplam kâr {tl(g.stats.profit)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 46, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.s },
  kicker: { fontSize: 10, letterSpacing: 2, fontFamily: font.bold, color: colors.gold },
  firm: { fontSize: 16, fontFamily: font.display },
  sep: { width: 1, height: 24, backgroundColor: colors.line },
  date: { fontSize: 13, fontFamily: font.semi, color: colors.ink },
  clocks: { flexDirection: 'row', gap: space.s },
  clock: { fontSize: 11, fontFamily: font.semi, color: colors.ink },
  zone: { fontSize: 8, color: colors.mute, fontFamily: font.bold },
  lightRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, shadowOpacity: 0.9, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  lightText: { fontSize: 10, letterSpacing: 1, color: colors.mute, fontFamily: font.bold },
  small: { fontSize: 11, color: colors.mute, fontFamily: font.body },
  strong: { color: colors.ink, fontFamily: font.bold },
  muhur: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.edge, backgroundColor: colors.card },
  badge: { position: 'absolute', top: -2, right: -2, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.warn },
  cash: { fontSize: 21, fontFamily: font.displayX, color: colors.ink },
});
