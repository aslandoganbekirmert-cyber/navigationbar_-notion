import type { ReactNode } from 'react';
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';

import { T } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

/** Yatay ekranda yan yana sütunlar. */
export function Columns({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, flexDirection: 'row', gap: space.s }}>{children}</View>;
}

/** Kendi içinde kayan sütun. */
export function Col({ children, flex = 1, width }: { children: ReactNode; flex?: number; width?: number }) {
  return (
    <ScrollView style={width ? { width, flexGrow: 0 } : { flex }} contentContainerStyle={{ gap: space.s, paddingBottom: space.l }} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

/** Sekmeli ekran gövdesi: üstte sekmeler, altta içerik. */
export function TabBody({ tabs, children }: { tabs: ReactNode; children: ReactNode }) {
  return (
    <View style={{ flex: 1, gap: space.s, paddingTop: space.xs }}>
      {tabs}
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

/** Şart satırı: sahip olunan / gereken, karşılandıysa yeşil. */
export function Req({ label, have, need, ok }: { label: string; have: string; need: string; ok: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s }}>
      <T v="small">{label}</T>
      <T v="num" color={ok ? colors.profit : colors.warn}>
        {have} / {need}
      </T>
    </View>
  );
}

/** Listede seçilebilir satır (≥44pt). */
export function PickRow({ selected, onPress, label, children, style }: { selected: boolean; onPress: () => void; label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 44,
          paddingHorizontal: space.m,
          paddingVertical: space.s,
          borderRadius: radius.s,
          borderWidth: 1,
          borderColor: selected ? colors.gold : colors.line,
          backgroundColor: selected ? 'rgba(226,182,92,0.10)' : colors.card,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.s,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}>
      {children}
    </Pressable>
  );
}

/** Notlar için sade açıklama kutusu. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <View style={{ borderLeftWidth: 2, borderLeftColor: colors.cyan, paddingLeft: space.s, paddingVertical: 2 }}>
      <T v="small">{children}</T>
    </View>
  );
}

// ---------- sayı biçimleri ----------

/** 12345.6 → "12.346" */
export function num(n: number, digits = 0): string {
  const fixed = Math.abs(n).toFixed(digits);
  const [int, dec] = fixed.split('.');
  const g = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '−' : '') + g + (dec ? ',' + dec : '');
}

/** 0.034 → "%3,4" */
export function pct(x: number, digits = 1): string {
  return '%' + num(x * 100, digits);
}

/** 0.034 → "+%3,4", −0.01 → "−%1,0" */
export function signedPct(x: number, digits = 1): string {
  return (x >= 0 ? '+' : '−') + '%' + num(Math.abs(x) * 100, digits);
}

/** Kur gösterimi: 42.18 → "₺42,18" */
export function rate(n: number): string {
  return '₺' + num(n, 2);
}
