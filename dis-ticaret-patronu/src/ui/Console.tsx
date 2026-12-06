import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TabIcon } from './icons';
import { colors, radius, space } from './theme';

type Key = 'harita' | 'piyasa' | 'depo' | 'sirket';
const ICON: Record<string, Key> = { index: 'harita', piyasa: 'piyasa', depo: 'depo', sirket: 'sirket' };

/** Alt konsol: sekmeler fiziksel tuşlar gibi; sağda ana eylem. */
export function Console({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const market = state.routes.find((r) => r.name === 'piyasa');
  return (
    <View style={[styles.wrap, { paddingLeft: Math.max(insets.left, space.s), paddingRight: Math.max(insets.right, space.s), paddingBottom: Math.max(insets.bottom, space.s) }]}>
      <View style={styles.deck}>
        {state.routes.map((route, i) => {
          const on = state.index === i;
          const label = (descriptors[route.key].options.title ?? route.name).toLocaleUpperCase('tr');
          const tint = on ? colors.gold : colors.ink;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={descriptors[route.key].options.title}
              onPress={() => !on && navigateToTab(route.key)}
              style={({ pressed }) => [styles.key, on && styles.keyOn, pressed && { transform: [{ translateY: 1 }] }]}>
              <TabIcon name={ICON[route.name] ?? 'harita'} color={tint} size={18} />
              <Text style={[styles.keyText, { color: tint }]}>{label}</Text>
            </Pressable>
          );
        })}
        <View style={{ flex: 1 }} />
        <Pressable
          accessibilityRole="button"
          onPress={() => market && navigateToTab(market.key)}
          style={({ pressed }) => [styles.go, pressed && { opacity: 0.85 }]}>
          <Text style={styles.goText}>SEVKİYAT BAŞLAT</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg, paddingTop: 4 },
  deck: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 3,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  key: {
    height: 46,
    minWidth: 72,
    paddingHorizontal: space.s,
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
  keyText: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  go: {
    height: 46,
    paddingHorizontal: space.l,
    borderRadius: radius.s,
    backgroundColor: colors.warn,
    borderBottomWidth: 3,
    borderBottomColor: '#a33a31',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goText: { color: '#fff', fontWeight: '800', fontSize: 12, letterSpacing: 1.2 },
});
