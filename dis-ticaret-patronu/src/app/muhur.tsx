import { ScrollView, View } from 'react-native';

import { RANKS } from '@/game/data/company';
import { MAX_EXTRA_SLOTS, MUHUR_PACKS, STORE_ENABLED, buySlot, claimDaily, dailyReward, refreshOffersNow, refreshPrice, slotPrice } from '@/game/engine';
import { useGame } from '@/store/game';
import { todayKey } from '@/store/today';
import { Button, Card, ErrorLine, Row, SectionTitle, T, useAction } from '@/ui/kit';
import { ModalShell } from '@/ui/ModalShell';
import { MuhurAmount, MuhurIcon, PayChoice } from '@/ui/muhur/Muhur';
import { colors, space } from '@/ui/theme';

export default function MuhurModal() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const today = todayKey();
  const claimed = g.daily.key === today;
  const nextStreak = claimed ? g.daily.streak + 1 : g.daily.key ? g.daily.streak + 1 : 1;
  const slot = slotPrice(g);

  return (
    <ModalShell title="Mühür" right={<MuhurAmount n={g.muhur} size={18} color={colors.gold} />}>
      <ScrollView contentContainerStyle={{ padding: space.m, gap: space.m }}>
        <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
          <MuhurIcon size={44} />
          <T v="small" style={{ flex: 1 }} color={colors.ink}>
            Mühür, firmanın özel parası. Sevkiyatı anında vardırmak, şubeyi hemen açmak, ek sefer yuvası ya da yeni teklif almak için harcanır. Her şeyi nakitle de alabilirsin; nakit fiyatı biraz daha yüksektir.
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: space.m }}>
          <Card style={{ flex: 1 }}>
            <SectionTitle>Günlük ödül</SectionTitle>
            <T v="small">Her gün oyuna gir, seri büyüdükçe ödül artar. 7. günde +5 ek.</T>
            <Row dense label="Seri" value={`${g.daily.streak} gün`} />
            <Button
              label={claimed ? `Yarın: ${dailyReward(g.daily.streak + 1)} Mühür` : `Bugünkü ödülü al · ${dailyReward(nextStreak)} Mühür`}
              disabled={claimed}
              onPress={() => act((s) => claimDaily(s, today))}
            />
          </Card>
          <Card style={{ flex: 1 }}>
            <SectionTitle>Nasıl kazanılır?</SectionTitle>
            <Row dense label="Her görev" value="3" />
            <Row dense label="Her seviye" value="5–14" />
            <Row dense label="Yeni unvan" value={`${RANKS[1].muhur}–${RANKS[RANKS.length - 1].muhur}`} />
            <Row dense label="Aylık ligde ilk 3" value="3–8" />
            <Row dense label="Günlük giriş" value="1–10" />
          </Card>
        </View>
        <Card>
          <SectionTitle>Harca</SectionTitle>
          <View style={{ flexDirection: 'row', gap: space.m }}>
            <View style={{ flex: 1, gap: 4 }}>
              <T v="title">Ek sefer yuvası</T>
              <T v="small">Aynı anda bir sefer daha yola çıkar. En fazla {MAX_EXTRA_SLOTS}; şu an +{g.extraSlots}.</T>
              {slot ? <PayChoice price={slot} onPay={(w) => act((s) => buySlot(s, w))} /> : <T v="small" color={colors.profit}>Hepsi açık.</T>}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <T v="title">Teklifleri yenile</T>
              <T v="small">Piyasadaki sıradan tekliflerin yarısı gider, yenileri gelir.</T>
              <PayChoice price={refreshPrice(g)} onPay={(w) => act((s) => refreshOffersNow(s, w))} />
            </View>
          </View>
          <T v="tiny">Sevkiyat hızlandırma sevkiyat kartında, şube kurulumunu bitirme Ofis › Genişleme’de.</T>
          <ErrorLine error={error} />
        </Card>
        <Card>
          <SectionTitle>Mühür paketleri</SectionTitle>
          {STORE_ENABLED ? null : <T v="small">Mağaza yakında açılacak. Şimdilik tüm Mühürler oynayarak kazanılır.</T>}
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {MUHUR_PACKS.map((p) => (
              <View key={p.id} style={{ flex: 1, alignItems: 'center', gap: 4, padding: space.s, borderWidth: 1, borderColor: colors.line, borderRadius: 6, opacity: STORE_ENABLED ? 1 : 0.5 }}>
                <MuhurAmount n={p.muhur} size={18} />
                <T v="tiny">{p.label}</T>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </ModalShell>
  );
}
