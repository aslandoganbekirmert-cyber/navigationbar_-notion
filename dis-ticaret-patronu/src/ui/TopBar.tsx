import { StyleSheet, Text, View } from 'react-native';

import { tl } from '@/game/format';
import { useGame } from '@/store/game';

import { colors, space } from './theme';

export function TopBar({ title }: { title: string }) {
  const cash = useGame((s) => s.game.cash);
  const used = useGame((s) => s.game.shipments.length);
  const slots = useGame((s) => s.game.slots);
  return (
    <View style={styles.bar}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>
          Seferler {used}/{slots}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.sub}>Nakit</Text>
        <Text style={styles.cash} accessibilityLabel={`Nakit ${tl(cash)}`}>
          {tl(cash)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.bg,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 13, color: colors.mute },
  cash: { fontSize: 24, fontWeight: '700', color: colors.ink, fontVariant: ['tabular-nums'] },
});
