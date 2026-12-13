import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { News } from '@/game/types';
import { useGame } from '@/store/game';

import { colors, font, radius, space } from './theme';

const TONE = { iyi: colors.profit, kotu: colors.warn, notr: colors.cyan };
export const TICKER_H = 36;

/** Haber bandı: son haberleri sırayla gösterir; dokununca tüm haberler açılır. */
export function NewsTicker({ style }: { style?: StyleProp<ViewStyle> }) {
  const items = useGame((s) => s.game.news);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => x + 1), 5000);
    return () => clearInterval(t);
  }, []);
  const top = items.slice(0, 6);
  if (top.length === 0) return null;
  const n = top[i % top.length];
  return (
    <Pressable
        style={[styles.bar, style]}
        onPress={() => router.push('/haberler')}
        accessibilityRole="button"
        accessibilityLabel={`Haber: ${n.text}. Tüm haberler için dokun.`}>
        <View style={[styles.tagBox, { backgroundColor: n.tone === 'kotu' ? colors.warn : colors.gold }]}>
          <Text style={styles.tag}>{n.tone === 'kotu' ? 'SON DAKİKA' : 'HABER'}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: TONE[n.tone] }]} />
        <Text style={styles.text} numberOfLines={1}>
          {n.text}
        </Text>
        <Text style={styles.more}>TÜMÜ ›</Text>
    </Pressable>
  );
}

/** Önemli (iyi/kötü) yeni haber gelince haritanın ortasında birkaç saniye manşet gösterir. */
export function Headline() {
  const latest = useGame((s) => s.game.news[0]);
  // Ekran açıldığında zaten var olan haber manşete çıkmaz.
  const [firstId] = useState(latest?.id);
  const [closed, setClosed] = useState<string | undefined>();
  const id = latest?.id;
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => setClosed(id), 5500);
    return () => clearTimeout(t);
  }, [id]);
  if (!latest || latest.id === firstId || latest.tone === 'notr' || closed === latest.id) return null;
  return <HeadlineCard key={latest.id} n={latest} onClose={() => setClosed(latest.id)} />;
}

function HeadlineCard({ n, onClose }: { n: News; onClose: () => void }) {
  const [fade] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [fade]);
  const c = TONE[n.tone];
  return (
    <Animated.View style={[styles.headWrap, { opacity: fade }]} pointerEvents="box-none">
      <Pressable onPress={onClose} style={[styles.head, { borderColor: c }]} accessibilityRole="button" accessibilityLabel={`Manşet: ${n.text}. Kapatmak için dokun.`}>
        <Text style={[styles.headKicker, { color: c }]}>{n.tone === 'kotu' ? 'SON DAKİKA' : 'MANŞET'}</Text>
        <Text style={styles.headText}>{n.text}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: TICKER_H,
    borderRadius: radius.m,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.edge,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: space.s,
    backgroundColor: 'rgba(6,12,22,0.94)',
  },
  tagBox: { height: '100%', justifyContent: 'center', paddingHorizontal: 8 },
  tag: { fontFamily: font.displayX, fontSize: 12, color: colors.bg, letterSpacing: 0.5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { flex: 1, fontFamily: font.semi, fontSize: 13, color: colors.ink },
  more: { fontFamily: font.bold, fontSize: 11, color: colors.gold },
  headWrap: { position: 'absolute', top: TICKER_H + 70, left: 0, right: 0, alignItems: 'center', paddingHorizontal: space.l },
  head: {
    maxWidth: 440,
    backgroundColor: 'rgba(6,12,22,0.96)',
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: radius.m,
    paddingVertical: space.m,
    paddingHorizontal: space.l,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  headKicker: { fontFamily: font.displayX, fontSize: 12, letterSpacing: 1 },
  headText: { fontFamily: font.display, fontSize: 19, lineHeight: 24, color: colors.ink },
});
