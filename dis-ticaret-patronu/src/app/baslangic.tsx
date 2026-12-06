import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CITY_CLASS, PROVINCES, PROVINCE_BY_ID } from '@/game/data/provinces';
import { startGame } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, Card, ErrorLine, Pill, Row, T } from '@/ui/kit';
import { FIRM_COLORS } from '@/ui/patron/colors';
import { colors, font, radius, space } from '@/ui/theme';

const MAX_NAME = 28;

export default function StartScreen() {
  const [firm, setFirm] = useState('');
  const [color, setColor] = useState<string>(FIRM_COLORS[0].value);
  const [province, setProvince] = useState('istanbul');
  const [error, setError] = useState<string | null>(null);
  const p = PROVINCE_BY_ID[province];
  const name = firm.trim();

  const found = () => {
    if (!name) {
      setError('Firmana bir ad ver.');
      return;
    }
    const err = useGame.getState().run((g) => startGame(g, name, color, province));
    if (err) {
      setError('Firma kurulamadı. Adı ve ili kontrol et.');
      return;
    }
    router.replace('/');
  };

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right', 'bottom']}>
      <View style={s.cols}>
        {/* Sol: firma */}
        <ScrollView style={s.left} contentContainerStyle={s.col} keyboardShouldPersistTaps="handled">
          <View>
            <T v="kicker" color={colors.gold}>
              YENİ FİRMA
            </T>
            <T style={s.logo}>DIŞ TİCARET PATRONU</T>
          </View>
          <T v="small">
            Mal al, yurt dışına sat ya da dışarıdan getir. Gemi, tır, tren ve uçakla sevkiyat yap. Küçük bir ofisten başla, dünyaya açılan bir firma kur.
          </T>

          <View style={{ gap: space.xs }}>
            <T v="kicker">FİRMA ADI</T>
            <TextInput
              value={firm}
              onChangeText={(v) => {
                setFirm(v);
                setError(null);
              }}
              maxLength={MAX_NAME}
              placeholder="Örn. Anadolu Dış Ticaret"
              placeholderTextColor={colors.mute}
              style={[s.input, { borderColor: name ? color : colors.edge }]}
              accessibilityLabel="Firma adı"
              autoCorrect={false}
              returnKeyType="done"
            />
            <T v="tiny">
              {firm.length}/{MAX_NAME}
            </T>
          </View>

          <View style={{ gap: space.xs }}>
            <T v="kicker">FİRMA RENGİ</T>
            <View style={s.swatches} accessibilityRole="radiogroup">
              {FIRM_COLORS.map(({ value: hex, name }) => {
                const on = hex === color;
                return (
                  <Pressable
                    key={hex}
                    accessibilityRole="radio"
                    accessibilityLabel={name}
                    accessibilityState={{ selected: on }}
                    onPress={() => setColor(hex)}
                    style={[s.swatchHit, on && { borderColor: colors.ink }]}>
                    <View style={[s.swatch, { backgroundColor: hex }]} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Card style={{ borderColor: color }}>
            <T v="title" lines={1} color={color}>
              {name || 'Firman'}
            </T>
            <T v="small">
              Merkez: {p.name} · Başlangıç sermayesi {tl(600_000 * (1 + p.support))}
            </T>
          </Card>

          <Button label="Firmayı kur" onPress={found} disabled={!name} hint={`${p.name} merkezli firmayı kurar ve oyunu başlatır`} />
          <ErrorLine error={error} />
        </ScrollView>

        {/* Orta: il listesi */}
        <View style={s.mid}>
          <T v="kicker" style={{ marginBottom: space.xs }}>
            MERKEZ İLİ SEÇ
          </T>
          <ScrollView contentContainerStyle={{ gap: 4, paddingBottom: space.l }}>
            {PROVINCES.map((pr) => {
              const on = pr.id === province;
              return (
                <Pressable
                  key={pr.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${pr.name}, ${CITY_CLASS[pr.cls].name}, ${pr.specialty}`}
                  onPress={() => setProvince(pr.id)}
                  style={[s.prov, on && s.provOn]}>
                  <View style={{ flex: 1 }}>
                    <T v="title" color={on ? colors.gold : colors.ink}>
                      {pr.name}
                    </T>
                    <T v="tiny" lines={1}>
                      {pr.specialty}
                    </T>
                  </View>
                  {pr.support ? <T v="tiny" color={colors.profit}>+%{Math.round(pr.support * 100)}</T> : null}
                  <Pill label={pr.cls} color={on ? colors.gold : colors.mute} />
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Sağ: seçilen il */}
        <ScrollView style={s.right} contentContainerStyle={s.col}>
          <View>
            <T v="h1">{p.name}</T>
            <T v="small">
              {CITY_CLASS[p.cls].name} ({p.cls} sınıfı) · Teşvik bölgesi {p.incentive}
            </T>
          </View>
          <Row dense label="Kapı" value={p.gate} />
          <Row dense label="Uzmanlık" value={p.specialty} />
          <Row dense label="Başlangıç desteği" value={p.support ? `+%${Math.round(p.support * 100)} sermaye` : 'Yok'} color={p.support ? colors.profit : colors.mute} />
          <View style={s.note}>
            <T v="kicker" color={colors.profit}>
              ARTI
            </T>
            <T v="small" color={colors.ink}>
              {p.plus}
            </T>
          </View>
          <View style={s.note}>
            <T v="kicker" color={colors.warn}>
              EKSİ
            </T>
            <T v="small" color={colors.ink}>
              {p.minus}
            </T>
          </View>
          <T v="tiny">Merkez ili sonradan değişmez. Büyüyünce başka illerde ofis açabilirsin.</T>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  cols: { flex: 1, flexDirection: 'row', gap: space.m, paddingHorizontal: space.m, paddingTop: space.s },
  left: { flex: 1.15 },
  mid: { flex: 1 },
  right: { flex: 1 },
  col: { gap: space.m, paddingBottom: space.l },
  logo: { fontFamily: font.displayX, fontSize: 26, color: colors.ink, letterSpacing: 1 },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radius.s,
    paddingHorizontal: space.m,
    color: colors.ink,
    backgroundColor: colors.card,
    fontFamily: font.semi,
    fontSize: 16,
  },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  swatchHit: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  prov: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingHorizontal: space.s,
    paddingVertical: 4,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  provOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.10)' },
  note: { gap: 2, paddingLeft: space.s, borderLeftWidth: 2, borderLeftColor: colors.edge },
});
