import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useGame } from '@/store/game';

import { Button } from './kit';
import { colors, radius, space } from './theme';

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
    <Modal visible={!!report} transparent animationType="fade" onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Sen yokken</Text>
          <Text style={styles.sub}>{report ? sinceText(report.minutes) : ''} geçti.</Text>
          <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ gap: space.s }}>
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
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: space.xl },
  sheet: { backgroundColor: colors.card, borderRadius: radius.m, padding: space.xl, gap: space.m },
  title: { fontSize: 24, fontWeight: '700', color: colors.ink },
  sub: { fontSize: 15, color: colors.mute },
  item: { fontSize: 15, color: colors.ink, paddingVertical: space.xs, borderTopWidth: 1, borderTopColor: colors.line },
});
