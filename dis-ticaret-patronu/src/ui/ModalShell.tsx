import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { T } from './kit';
import { colors, radius, space } from './theme';

/** Yarı saydam açılır pencere kabuğu: başlık, kapat düğmesi, gövde. */
export function ModalShell({ title, right, children, width = '86%' }: { title: string; right?: ReactNode; children: ReactNode; width?: `${number}%` | number }) {
  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => router.back()} accessibilityLabel="Kapat" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']} pointerEvents="box-none">
        <View style={[styles.panel, { width }]}>
          <View style={styles.head}>
            <T v="h1" style={{ flex: 1, fontSize: 18 }} lines={1}>
              {title}
            </T>
            {right}
            <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kapat" style={styles.close}>
              <T v="title" color={colors.mute}>
                ✕
              </T>
            </Pressable>
          </View>
          <View style={{ flex: 1 }}>{children}</View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2,6,12,0.82)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.s },
  panel: { height: '100%', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.edge, borderRadius: radius.m, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingLeft: space.m, paddingRight: space.xs, minHeight: 44, borderBottomWidth: 1, borderBottomColor: colors.line },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
