import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPEEDS, useGame, type Speed } from '@/store/game';

import { TabIcon, type TabIconName } from './icons';
import { colors, font, radius, space } from './theme';

const ICON: Record<string, TabIconName> = { index: 'harita', piyasa: 'piyasa', depo: 'depo', filo: 'filo', ofis: 'ofis', banka: 'banka', borsa: 'borsa', patron: 'patron' };

function SpeedKeys() {
  const speed = useGame((s) => s.speed);
  const setSpeed = useGame((s) => s.setSpeed);
  const pending = useGame((s) => s.game.decisions.length + s.game.shipments.filter((x) => x.customs?.status === 'aktif').length);
  return (
    <View style={styles.speed} accessibilityRole="radiogroup" accessibilityLabel="Oyun hızı">
      {SPEEDS.map((v: Speed) => {
        const on = v === speed;
        return (
          <Pressable
            key={v}
            accessibilityRole="radio"
            accessibilityLabel={v === 0 ? 'Duraklat' : `${v} kat hız`}
            accessibilityState={{ selected: on }}
            onPress={() => setSpeed(v)}
            style={[styles.speedKey, on && { backgroundColor: v === 0 ? colors.warn : colors.gold }]}>
            <Text style={[styles.speedText, on && { color: colors.bg }]}>{v === 0 ? 'II' : `${v}×`}</Text>
          </Pressable>
        );
      })}
      {pending > 0 && <View style={styles.alert} accessibilityLabel={`${pending} bekleyen karar`} />}
    </View>
  );
}

/** Alt konsol: sekmeler fiziksel tuşlar gibi; sağda hız ve duraklat. */
export function Console({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.wrap, { paddingLeft: Math.max(insets.left, space.s), paddingRight: Math.max(insets.right, space.s), paddingBottom: Math.max(insets.bottom, 4) }]}>
      <View style={styles.deck}>
        {state.routes.map((route, i) => {
          const on = state.index === i;
          const title = descriptors[route.key].options.title ?? route.name;
          const tint = on ? colors.gold : colors.ink;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={title}
              onPress={() => !on && navigateToTab(route.key)}
              style={({ pressed }) => [styles.key, on && styles.keyOn, pressed && { transform: [{ translateY: 1 }] }]}>
              <TabIcon name={ICON[route.name] ?? 'harita'} color={tint} size={16} />
              <Text style={[styles.keyText, { color: tint }]} numberOfLines={1}>
                {title.toLocaleUpperCase('tr')}
              </Text>
            </Pressable>
          );
        })}
        <View style={{ flex: 1, minWidth: 4 }} />
        <SpeedKeys />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg, paddingTop: 4 },
  deck: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 3, padding: 3, borderRadius: radius.m, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.panel },
  key: {
    height: 42,
    flexShrink: 1,
    minWidth: 52,
    width: 70,
    paddingHorizontal: 2,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.line,
    borderBottomWidth: 3,
    borderBottomColor: '#050a12',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  keyOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.16)' },
  keyText: { fontSize: 10, fontFamily: font.bold, letterSpacing: 0.8 },
  speed: { flexDirection: 'row', gap: 2, padding: 2, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line, backgroundColor: '#050a12' },
  speedKey: { width: 38, height: 38, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  speedText: { fontFamily: font.display, fontSize: 13, color: colors.ink },
  alert: { position: 'absolute', top: -3, right: -3, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.warn },
});
