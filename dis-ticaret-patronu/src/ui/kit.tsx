import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, space } from './theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        kind === 'secondary' && styles.btnAlt,
        (pressed || disabled) && { opacity: disabled ? 0.45 : 0.75 },
        style,
      ]}>
      <Text style={[styles.btnText, kind === 'secondary' && { color: colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ label, value, color, dense }: { label: string; value: string; color?: string; dense?: boolean }) {
  const f = dense ? { fontSize: 12 } : null;
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, f]}>{label}</Text>
      <Text style={[styles.rowValue, f, color ? { color } : null]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.m,
    padding: space.l,
    gap: space.s,
  },
  btn: {
    backgroundColor: colors.gold,
    borderRadius: radius.s,
    minHeight: 46,
    paddingHorizontal: space.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnAlt: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  btnText: { color: colors.bg, fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  rowLabel: { color: colors.mute, fontSize: 15 },
  rowValue: { color: colors.ink, fontSize: 15, fontVariant: ['tabular-nums'], flexShrink: 1, textAlign: 'right' },
  section: { fontSize: 17, fontWeight: '700', color: colors.ink, marginTop: space.s },
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.l, gap: space.m, paddingBottom: space.xl * 2 },
  title: { fontSize: 15, fontWeight: '600', color: colors.ink },
  small: { fontSize: 13, color: colors.mute },
  num: { fontVariant: ['tabular-nums'] },
});
