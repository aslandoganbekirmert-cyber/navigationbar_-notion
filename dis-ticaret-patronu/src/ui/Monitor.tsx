import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, font, radius, space } from './theme';

/** Komuta odasındaki monitör paneli: başlık şeridi, durum ışığı ve içerik. */
export function Monitor({
  title,
  light = colors.gold,
  right,
  children,
  style,
}: {
  title: string;
  light?: string;
  right?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.box, style]}>
      <View style={styles.head}>
        <View style={[styles.light, { backgroundColor: light, shadowColor: light }]} />
        <Text style={styles.title}>{title}</Text>
        {right ? <Text style={[styles.right, { color: light }]}>{right}</Text> : null}
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

export const mono = { fontVariant: ['tabular-nums' as const], letterSpacing: 0.3 };

const styles = StyleSheet.create({
  box: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, borderRadius: radius.s, overflow: 'hidden' },
  head: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  light: { width: 6, height: 6, borderRadius: 3, shadowOpacity: 0.9, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  title: { fontSize: 11, letterSpacing: 1.4, fontFamily: font.bold, color: colors.mute },
  right: { marginLeft: 'auto', fontSize: 11, fontFamily: font.bold },
  body: { flexGrow: 1, flexShrink: 1, padding: space.s },
});
