import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useGame } from '@/store/game';

import { Button } from './kit';
import { colors, font, radius, space } from './theme';

function sinceText(minutes: number): string {
  if (minutes < 60) return `${minutes} dakika`;
  const h = Math.floor(minutes / 60);
  return `${h} saat${minutes % 60 ? ` ${minutes % 60} dakika` : ''}`;
}

/** Uygulama kapalıyken olanları özetler (Sabah Gazetesi'nin ilk hali). */
export function OfflineReport() {
  const report = useGame((s) => s.offlineReport);
  const dismiss = useGame((s) => s.dismissReport);
  return (
    <Modal visible={!!report} transparent animationType="fade" supportedOrientations={["landscape"]} onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Sabah gazetesi</Text>
          <Text style={styles.sub}>Sen yokken {report ? sinceText(report.minutes) : ''} geçti. Çevrimdışı ilerleme en fazla 2 saat sayılır.</Text>
          <ScrollView style={{ maxHeight: 200 }} contentContainerStyle={{ gap: space.s }}>
            {report?.events.length ? (
              report.events.map((e) => (
                <Text key={e.id} style={styles.item}>
                  {e.text}
                </Text>
              ))
            ) : (
              <Text style={styles.item}>Sakin bir dönemdi, yeni bir gelişme yok.</Text>
            )}
          </ScrollView>
          <Button label="Tamam" onPress={dismiss} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: space.l },
  sheet: { width: '100%', maxWidth: 520, backgroundColor: colors.card, borderRadius: radius.m, padding: space.xl, gap: space.m },
  title: { fontSize: 24, fontFamily: font.displayX, color: colors.ink },
  sub: { fontSize: 14, fontFamily: font.body, color: colors.mute },
  item: { fontSize: 13, fontFamily: font.body, color: colors.ink, paddingVertical: space.xs, borderTopWidth: 1, borderTopColor: colors.line },
});
