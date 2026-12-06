import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useGame } from '@/store/game';

import { colors, font, space } from './theme';

const TONE = { iyi: colors.profit, kotu: colors.warn, notr: colors.cyan };

/** Haber bandı: son haberleri sırayla gösterir. */
export function NewsTicker() {
  const items = useGame((s) => s.game.news);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => x + 1), 6000);
    return () => clearInterval(t);
  }, []);
  const top = items.slice(0, 6);
  if (top.length === 0) return null;
  const n = top[i % top.length];
  return (
    <View style={styles.bar} accessibilityRole="text" accessibilityLiveRegion="polite">
      <Text style={styles.tag}>HABER</Text>
      <View style={[styles.dot, { backgroundColor: TONE[n.tone] }]} />
      <Text style={styles.text} numberOfLines={1}>
        {n.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, height: 22, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.s, backgroundColor: 'rgba(6,12,22,0.88)', borderBottomWidth: 1, borderBottomColor: colors.line },
  tag: { fontFamily: font.display, fontSize: 10, color: colors.gold, letterSpacing: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { flex: 1, fontFamily: font.body, fontSize: 11, color: colors.ink },
});
