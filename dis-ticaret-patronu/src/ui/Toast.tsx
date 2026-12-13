import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useGame } from '@/store/game';

import { colors, font, radius, space } from './theme';

/** Oyun günlüğüne düşen son olayı birkaç saniye gösterir. */
export function Toast() {
  const latest = useGame((s) => s.game.log[0]);
  const latestId = latest?.id;
  const [hiddenId, setHiddenId] = useState<string | undefined>();
  useEffect(() => {
    if (!latestId) return;
    const t = setTimeout(() => setHiddenId(latestId), 4000);
    return () => clearTimeout(t);
  }, [latestId]);
  if (!latest || hiddenId === latest.id) return null;
  return (
    <View style={styles.toast} pointerEvents="none" accessibilityLiveRegion="polite">
      <Text style={styles.text}>{latest.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: '28%',
    right: '28%',
    bottom: space.s,
    backgroundColor: 'rgba(6,12,22,0.9)',
    borderColor: colors.line,
    borderLeftColor: colors.gold,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderRadius: radius.s,
    paddingVertical: 6,
    paddingHorizontal: space.s,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  text: { fontSize: 12, color: colors.ink, fontFamily: font.body },
});
