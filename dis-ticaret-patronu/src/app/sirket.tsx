import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signedTl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, Card, Row, SectionTitle, styles as kit } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';
import { TopBar } from '@/ui/TopBar';

const SPEEDS = [1, 10, 60];

export default function CompanyScreen() {
  const stats = useGame((s) => s.game.stats);
  const slots = useGame((s) => s.game.slots);
  const logEntries = useGame((s) => s.game.log);
  const speed = useGame((s) => s.speed);
  const setSpeed = useGame((s) => s.setSpeed);
  const reset = useGame((s) => s.reset);
  const [confirm, setConfirm] = useState(false);

  return (
    <SafeAreaView style={kit.screen} edges={['top', 'left', 'right']}>
      <TopBar title="Şirket" />
      <ScrollView contentContainerStyle={kit.content}>
        <Card>
          <Text style={[kit.title, { fontSize: 17 }]}>Mahmutpaşa ofisi</Text>
          <Text style={kit.small}>Kademe 1 · Tek oda</Text>
          <Row label="Sefer yuvası" value={String(slots)} />
          <Row label="Tamamlanan sefer" value={String(stats.delivered)} />
          <Row label="Toplam kâr" value={signedTl(stats.profit)} color={stats.profit >= 0 ? colors.profit : colors.warn} />
        </Card>

        <SectionTitle>Son olaylar</SectionTitle>
        <Card>
          {logEntries.slice(0, 12).map((e) => (
            <Text key={e.id} style={{ fontSize: 15, color: colors.ink }}>
              {e.text}
            </Text>
          ))}
        </Card>

        <SectionTitle>Geliştirici</SectionTitle>
        <Card>
          <Text style={kit.small}>Test için oyun hızı. Mağaza sürümünde kaldırılacak.</Text>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {SPEEDS.map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityState={{ selected: speed === n }}
                onPress={() => setSpeed(n)}
                style={{ flex: 1, minHeight: 44, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', backgroundColor: speed === n ? colors.gold : 'transparent' }}>
                <Text style={{ fontWeight: '600', color: speed === n ? colors.bg : colors.ink }}>{n}×</Text>
              </Pressable>
            ))}
          </View>
          <Button
            kind="secondary"
            label={confirm ? 'Emin misin? Tüm ilerleme silinir' : 'Kaydı sıfırla'}
            onPress={() => {
              if (confirm) {
                reset();
                setConfirm(false);
              } else setConfirm(true);
            }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
