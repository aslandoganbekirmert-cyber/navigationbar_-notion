import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RANKS } from '@/game/data/company';
import { level } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { todayKey } from '@/store/today';
import { Button, T } from '@/ui/kit';
import { MuhurAmount } from '@/ui/muhur/Muhur';
import { colors, font, radius, space } from '@/ui/theme';
import { WorldMap } from '@/ui/WorldMap';

/** Açılış ekranı: Devam / Yeni oyun / Ayarlar. */
export default function TitleScreen() {
  const g = useGame((s) => s.game);
  const enter = useGame((s) => s.enter);
  const reset = useGame((s) => s.reset);
  const [confirm, setConfirm] = useState(false);
  const started = g.profile.started;

  const go = () => {
    enter(todayKey());
    router.replace(started ? '/' : '/baslangic');
  };
  const fresh = () => {
    if (started && !confirm) {
      setConfirm(true);
      return;
    }
    reset();
    enter(todayKey());
    router.replace('/baslangic');
  };
  const settings = () => {
    useGame.getState().setWantSettings(true);
    enter(todayKey());
    router.replace(started ? '/patron' : '/baslangic');
  };

  return (
    <View style={s.root}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <WorldMap style={{ flex: 1 }} initialRegion="dunya" controls={false} />
      </View>
      <View style={[StyleSheet.absoluteFill, s.shade]} pointerEvents="none" />
      <SafeAreaView style={s.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.brand}>
          <T v="kicker" color={colors.gold} style={s.kick}>
            İTHALAT · İHRACAT · LOJİSTİK
          </T>
          <T style={s.title}>DIŞ TİCARET</T>
          <T style={s.title2}>PATRONU</T>
          <View style={s.rule} />
          <T v="small" style={{ maxWidth: 330 }}>
            Mal al, dünyaya sat. Gemiyle, tırla, trenle, uçakla taşı. Esnaftan holdinge uzanan yolu sen çiz.
          </T>
        </View>

        <View style={s.menu}>
          {started ? (
            <View style={[s.save, { borderColor: g.profile.color }]}>
              <T v="title" color={g.profile.color} lines={1}>
                {g.profile.firm}
              </T>
              <T v="small" lines={1}>
                {RANKS[g.rank ?? 0].name} · Seviye {level(g)} · {tl(g.cash)}
              </T>
              <MuhurAmount n={g.muhur} />
            </View>
          ) : null}
          {started ? <Button label="Devam et" onPress={go} hint="Kayıtlı oyuna döner" /> : <Button label="Yeni firma kur" onPress={go} />}
          {started ? (
            <Button
              kind={confirm ? 'danger' : 'secondary'}
              label={confirm ? 'Eminsen tekrar dokun: kayıt silinir' : 'Yeni oyun'}
              onPress={fresh}
              hint="Mevcut kaydı silip sıfırdan başlar"
            />
          ) : null}
          <Button kind="ghost" label="Ayarlar" onPress={settings} />
          <T v="tiny" style={{ textAlign: 'center' }}>
            Her gün gir, Mühür ödülünü al.
          </T>
        </View>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  shade: { backgroundColor: 'rgba(6,12,22,0.62)' },
  safe: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, gap: space.xl },
  brand: { flex: 1.2, gap: 2 },
  kick: { letterSpacing: 3, marginBottom: space.s },
  title: { fontFamily: font.displayX, fontSize: 46, lineHeight: 48, color: colors.ink, letterSpacing: 1 },
  title2: { fontFamily: font.displayX, fontSize: 46, lineHeight: 48, color: colors.gold, letterSpacing: 6 },
  rule: { width: 64, height: 3, backgroundColor: colors.gold, borderRadius: 2, marginVertical: space.m },
  menu: { flex: 1, maxWidth: 300, gap: space.s },
  save: { gap: 3, padding: space.m, borderWidth: 1, borderLeftWidth: 4, borderRadius: radius.m, backgroundColor: 'rgba(12,22,38,0.92)', marginBottom: space.xs },
});
