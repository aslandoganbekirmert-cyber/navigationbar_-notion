import { ScrollView, View } from 'react-native';

import { DAY, MONTH_NAMES } from '@/game/engine';
import { useGame } from '@/store/game';
import { Empty, T } from '@/ui/kit';
import { ModalShell } from '@/ui/ModalShell';
import { colors, space } from '@/ui/theme';

const TONE = { iyi: colors.profit, kotu: colors.warn, notr: colors.cyan };

function when(at: number) {
  const d = Math.floor(at / DAY);
  return `${(d % 30) + 1} ${MONTH_NAMES[Math.floor((d % 360) / 30)]}`;
}

export default function HaberlerModal() {
  const news = useGame((s) => s.game.news);
  return (
    <ModalShell title="Haberler">
      <ScrollView contentContainerStyle={{ padding: space.m, gap: space.s }}>
        {news.length === 0 && <Empty>Henüz haber yok.</Empty>}
        {news.map((n, i) => (
          <View key={n.id} style={{ flexDirection: 'row', gap: space.m, paddingBottom: space.s, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <View style={{ width: 4, borderRadius: 2, backgroundColor: TONE[n.tone] }} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="kicker" color={TONE[n.tone]}>
                {when(n.at)}
                {n.tone === 'kotu' ? ' · SON DAKİKA' : n.tone === 'iyi' ? ' · İYİ HABER' : ''}
              </T>
              <T v={i === 0 ? 'title' : 'body'} style={i === 0 ? { fontSize: 17 } : undefined}>
                {n.text}
              </T>
            </View>
          </View>
        ))}
      </ScrollView>
    </ModalShell>
  );
}
