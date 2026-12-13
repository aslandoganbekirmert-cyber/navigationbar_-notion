import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PRODUCTS } from '@/game/data/products';
import { negoPrice, type NegoMove } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import { errorText, useGame } from '@/store/game';
import { Bar, Button, ErrorLine, Pill, T } from '@/ui/kit';
import { colors, font, radius, space } from '@/ui/theme';

export default function PazarlikModal() {
  const nego = useGame((s) => s.nego);
  const negoMove = useGame((s) => s.negoMove);
  const closeNego = useGame((s) => s.closeNego);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  // Ürün adı açılışta alınır: masadan kalkınca teklif listeden silinir.
  const [title] = useState(() => {
    const st = useGame.getState();
    const t = st.nego?.target;
    if (!t) return '';
    const pid = t.kind === 'offer' ? st.game.offers.find((o) => o.id === t.id)?.productId : st.game.depots[t.city]?.items.find((i) => i.id === t.id)?.productId;
    return pid ? PRODUCTS[pid]?.name ?? '' : '';
  });

  const close = () => {
    closeNego();
    router.back();
  };

  if (!nego) {
    return (
      <Shell>
        <View style={[styles.panel, styles.center]}>
          <T v="title">Masada kimse yok</T>
          <Button label="Kapat" onPress={close} />
        </View>
      </Shell>
    );
  }

  const sell = nego.side === 'sat';
  const start = negoPrice(nego, 1);
  const cur = negoPrice(nego);
  const delta = cur - start;
  const good = sell ? delta > 0 : delta < 0;
  const open = nego.status === 'masada';
  const noRounds = nego.rounds <= 0;
  const teaLeft = Math.max(0, nego.tea - nego.teaUsed);
  const moodColor = nego.mood > 50 ? colors.profit : nego.mood > 25 ? colors.gold : colors.warn;
  const offerTarget = nego.target.kind === 'offer' ? nego.target.id : undefined;

  const move = (m: NegoMove) => {
    const err = negoMove(m);
    setError(err ? errorText[err] : null);
  };

  const goOrder = () => {
    if (!offerTarget) return;
    closeNego();
    router.replace({ pathname: '/siparis/[id]', params: { id: offerTarget } });
  };

  return (
    <Shell>
      <View style={styles.panel}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <T v="kicker">PAZARLIK MASASI</T>
            <T v="title" lines={1}>
              {title || (sell ? 'Satış' : 'Alış')} · {sell ? 'sen satıyorsun' : 'sen alıyorsun'}
            </T>
          </View>
          {open ? (
            <Pill label={noRounds ? 'Tur bitti' : `${nego.rounds} tur kaldı`} color={noRounds ? colors.warn : colors.gold} />
          ) : (
            <Pill label={nego.status === 'anlasma' ? 'Anlaşma' : 'Masa dağıldı'} color={nego.status === 'anlasma' ? colors.profit : colors.warn} />
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.left}>
            {/* masa: iki taraf karşı karşıya */}
            <View style={styles.table}>
              <View style={styles.side}>
                <T v="kicker">SEN</T>
                <T v="small" color={colors.ink}>
                  {sell ? 'Satıcı' : 'Alıcı'}
                </T>
                <T v="tiny">Başlangıç {tl(start)}</T>
              </View>
              <View style={styles.mid}>
                <T v="kicker">{sell ? 'TEKLİF' : 'İSTENEN'}</T>
                <T v="h1" style={{ fontVariant: ['tabular-nums'] }}>
                  {tl(cur)}
                </T>
                <T v="small" color={delta === 0 ? colors.mute : good ? colors.profit : colors.warn}>
                  {delta === 0 ? 'değişmedi' : signedTl(delta)}
                </T>
              </View>
              <View style={[styles.side, { alignItems: 'flex-end' }]}>
                <T v="kicker">KARŞI TARAF</T>
                <T v="small" color={colors.ink} lines={1}>
                  {nego.buyer}
                </T>
                <T v="tiny">Çay: {nego.tea ? `${teaLeft} kaldı` : 'sevmez'}</T>
              </View>
            </View>

            <View style={{ gap: 3 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="kicker">KEYİF</T>
                <T v="tiny" color={moodColor}>
                  {nego.mood > 50 ? 'İyi' : nego.mood > 25 ? 'Gergin' : 'Kalkmak üzere'}
                </T>
              </View>
              <Bar value={nego.mood / 100} color={moodColor} height={6} />
              <T v="tiny" style={{ fontFamily: font.semi }} color={colors.cyan}>
                İpucu: {nego.hint}
              </T>
            </View>

            {open ? (
              <View style={styles.moves}>
                <Button label="Kabul et" size="s" onPress={() => move('kabul')} style={styles.move} hint={`${tl(cur)} ile anlaşır`} />
                <Button label={sell ? 'Artır (zorla)' : 'İndir (zorla)'} size="s" kind="secondary" disabled={noRounds} onPress={() => move('artir')} style={styles.move} hint="Keyfi düşürür" />
                <Button label="Çay ikram et" size="s" kind="secondary" disabled={noRounds} onPress={() => move('cay')} style={styles.move} hint="Havayı yumuşatır" />
                <Button label="Blöf: “Başka alıcım var”" size="s" kind="secondary" disabled={noRounds} onPress={() => move('blof')} style={styles.move} hint="Tutarsa fiyat iyileşir, tutmazsa keyif bozulur" />
                <Button label="Masadan kalk" size="s" kind="danger" onPress={() => move('ayril')} style={styles.move} hint="Teklif listeden düşer" />
              </View>
            ) : (
              <View style={{ gap: space.xs }}>
                <T v="small" color={nego.status === 'anlasma' ? colors.profit : colors.warn}>
                  {nego.status === 'anlasma' ? `Anlaştınız: ${tl(cur)}. Yeni fiyat teklife işlendi.` : 'Masa dağıldı. Bu teklif artık yok.'}
                </T>
                <View style={styles.moves}>
                  {nego.status === 'anlasma' && offerTarget ? <Button label="Sipariş ver" onPress={goOrder} style={styles.move} /> : null}
                  <Button label="Kapat" kind={nego.status === 'anlasma' && offerTarget ? 'secondary' : 'primary'} onPress={close} style={styles.move} />
                </View>
              </View>
            )}
            <ErrorLine error={error} />
          </View>

          <View style={styles.right}>
            <T v="kicker" style={{ paddingHorizontal: space.s, paddingTop: space.s }}>
              KONUŞMA
            </T>
            <ScrollView ref={scroll} contentContainerStyle={{ padding: space.s, gap: 6 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
              {nego.lines.map((l, i) => {
                const mine = l.startsWith('Masadan kalktın') || l.startsWith('Çay geldi');
                return (
                  <View key={i} style={[styles.bubble, mine ? styles.bubbleMine : null]}>
                    <T v="small" color={colors.ink}>
                      {l}
                    </T>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </View>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <View style={styles.backdrop}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2,6,12,0.82)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.s },
  panel: { width: '92%', height: '100%', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.edge, borderRadius: radius.m, overflow: 'hidden' },
  center: { height: undefined, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.xl },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m, paddingVertical: space.xs, borderBottomWidth: 1, borderBottomColor: colors.line },
  body: { flex: 1, flexDirection: 'row' },
  left: { flex: 1.35, padding: space.m, gap: space.s },
  right: { flex: 1, borderLeftWidth: 1, borderLeftColor: colors.line, backgroundColor: colors.bg },
  table: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    padding: space.m,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#5A4322',
    backgroundColor: '#2A1E10',
  },
  side: { flex: 1, gap: 2 },
  mid: { flex: 1.3, alignItems: 'center', gap: 1, paddingVertical: 2, borderRadius: radius.s, backgroundColor: 'rgba(0,0,0,0.25)' },
  moves: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  move: { flexGrow: 1 },
  bubble: { alignSelf: 'flex-start', maxWidth: '92%', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.s, paddingHorizontal: space.s, paddingVertical: 4 },
  bubbleMine: { alignSelf: 'flex-end', borderColor: colors.gold },
});
