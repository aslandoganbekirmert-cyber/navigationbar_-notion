import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ActionError, ActionResult } from '@/game/engine';
import type { GameState } from '@/game/types';
import { errorText, useGame } from '@/store/game';

import { CommandHeader } from './CommandHeader';
import { colors, font, radius, space } from './theme';

// ---------- metin ----------

type TVariant = 'body' | 'small' | 'tiny' | 'title' | 'h1' | 'kicker' | 'num' | 'bignum';

/** Oyunun tek metin bileşeni: yazı tipleri buradan gelir. */
export function T({ v = 'body', color, style, children, lines }: { v?: TVariant; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  return (
    <Text style={[styles[v], color ? { color } : null, style]} numberOfLines={lines}>
      {children}
    </Text>
  );
}

// ---------- kutular ----------

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Sekme ekranlarının ortak kabuğu: üst komuta şeridi + yatay gövde. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <CommandHeader title={title} />
      <View style={styles.frame}>{children}</View>
    </SafeAreaView>
  );
}

// ---------- düğmeler ----------

export function Button({
  label,
  onPress,
  kind = 'primary',
  size = 'm',
  disabled,
  style,
  hint,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 's' | 'm';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  hint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        size === 's' && styles.btnS,
        kind === 'secondary' && styles.btnAlt,
        kind === 'danger' && { backgroundColor: colors.warn },
        kind === 'ghost' && { backgroundColor: 'transparent' },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.75 },
        style,
      ]}>
      <Text style={[styles.btnText, size === 's' && { fontSize: 12 }, (kind === 'secondary' || kind === 'ghost') && { color: colors.ink }, kind === 'danger' && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

/** Seçim düğmeleri (ör. 1 / 3 / 6 / 12 ay). */
export function Segmented<V extends string | number>({ options, value, onChange, style }: { options: { value: V; label: string }[]; value: V; onChange: (v: V) => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.seg, style]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={String(o.value)} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)} style={[styles.segItem, on && { backgroundColor: colors.gold }]}>
            <Text style={[styles.segText, on && { color: colors.bg }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Aç/kapa satırı. */
export function Toggle({ label, value, onChange, note }: { label: string; value: boolean; onChange: (v: boolean) => void; note?: string }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <T>{label}</T>
        {note ? <T v="tiny">{note}</T> : null}
      </View>
      <View style={[styles.switch, value && { backgroundColor: colors.gold, borderColor: colors.gold }]}>
        <View style={[styles.knob, value && { alignSelf: 'flex-end', backgroundColor: colors.bg }]} />
      </View>
    </Pressable>
  );
}

/** Liste öğesi seçimi için sekme şeridi (ekran içi alt bölümler). */
export function Tabs<V extends string>({ items, value, onChange }: { items: { value: V; label: string; badge?: number }[]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {items.map((it) => {
        const on = it.value === value;
        return (
          <Pressable key={it.value} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(it.value)} style={[styles.tab, on && styles.tabOn]}>
            <Text style={[styles.tabText, on && { color: colors.gold }]}>{it.label.toLocaleUpperCase('tr')}</Text>
            {it.badge ? <Text style={styles.badge}>{it.badge}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- veri ----------

export function Row({ label, value, color, dense }: { label: string; value: string; color?: string; dense?: boolean }) {
  const f = dense ? { fontSize: 12 } : null;
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, f]}>{label}</Text>
      <Text style={[styles.rowValue, f, color ? { color } : null]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function Stat({ label, value, color, sub }: { label: string; value: string; color?: string; sub?: string }) {
  return (
    <View style={styles.stat}>
      <T v="kicker">{label}</T>
      <T v="bignum" color={color}>
        {value}
      </T>
      {sub ? <T v="tiny">{sub}</T> : null}
    </View>
  );
}

export function Bar({ value, color = colors.gold, height = 4 }: { value: number; color?: string; height?: number }) {
  return (
    <View style={{ height, backgroundColor: colors.line, borderRadius: height, overflow: 'hidden' }}>
      <View style={{ height, width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }} />
    </View>
  );
}

export function Pill({ label, color = colors.mute }: { label: string; color?: string }) {
  return (
    <View style={[styles.pill, { borderColor: color }]}>
      <Text style={[styles.pillText, { color }]}>{label.toLocaleUpperCase('tr')}</Text>
    </View>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <T v="small" style={{ textAlign: 'center', paddingVertical: space.l }}>{children}</T>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

// ---------- eylem ----------

/**
 * Motor eylemini çalıştırır ve hata metnini tutar.
 * const { act, error } = useAction(); act((g) => buyVehicle(g, id))
 */
export function useAction() {
  const run = useGame((s) => s.run);
  const [error, setError] = useState<string | null>(null);
  const act = (fn: (g: GameState) => ActionResult): ActionError | undefined => {
    const err = run(fn);
    setError(err ? errorText[err] : null);
    return err;
  };
  return { act, error, setError };
}

export function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <T v="small" color={colors.warn} style={{ marginTop: 2 }}>
      {error}
    </T>
  );
}

export const styles = StyleSheet.create({
  body: { fontFamily: font.body, fontSize: 14, color: colors.ink },
  small: { fontFamily: font.body, fontSize: 13, color: colors.mute },
  tiny: { fontFamily: font.body, fontSize: 11, color: colors.mute },
  title: { fontFamily: font.bold, fontSize: 15, color: colors.ink },
  h1: { fontFamily: font.displayX, fontSize: 22, color: colors.ink, letterSpacing: 0.5 },
  kicker: { fontFamily: font.bold, fontSize: 10, letterSpacing: 1.4, color: colors.mute },
  num: { fontFamily: font.semi, fontSize: 14, color: colors.ink, fontVariant: ['tabular-nums'] },
  bignum: { fontFamily: font.display, fontSize: 18, color: colors.ink, fontVariant: ['tabular-nums'] },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: radius.m, padding: space.m, gap: space.s },
  btn: { backgroundColor: colors.gold, borderRadius: radius.s, minHeight: 44, paddingHorizontal: space.l, alignItems: 'center', justifyContent: 'center' },
  btnS: { minHeight: 38, paddingHorizontal: space.m },
  btnAlt: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.edge },
  btnText: { color: colors.bg, fontSize: 14, fontFamily: font.bold, letterSpacing: 0.4 },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: colors.edge, borderRadius: radius.s, overflow: 'hidden' },
  segItem: { flex: 1, minHeight: 40, paddingHorizontal: space.s, alignItems: 'center', justifyContent: 'center' },
  segText: { fontFamily: font.bold, fontSize: 13, color: colors.ink },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 40 },
  switch: { width: 40, height: 22, borderRadius: 11, borderWidth: 1, borderColor: colors.edge, padding: 2, justifyContent: 'center' },
  knob: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.mute },
  tabs: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  tab: { minHeight: 40, paddingHorizontal: space.m, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 6 },
  tabOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.12)' },
  tabText: { fontFamily: font.bold, fontSize: 12, letterSpacing: 1.2, color: colors.ink },
  badge: { fontFamily: font.bold, fontSize: 10, color: colors.bg, backgroundColor: colors.warn, borderRadius: 8, paddingHorizontal: 5, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  rowLabel: { fontFamily: font.body, color: colors.mute, fontSize: 14 },
  rowValue: { fontFamily: font.semi, color: colors.ink, fontSize: 14, fontVariant: ['tabular-nums'], flexShrink: 1, textAlign: 'right' },
  stat: { gap: 2, minWidth: 90 },
  pill: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 1, alignSelf: 'flex-start' },
  pillText: { fontFamily: font.bold, fontSize: 10, letterSpacing: 1 },
  section: { fontFamily: font.display, fontSize: 15, color: colors.ink, letterSpacing: 0.6, marginTop: space.s },
  screen: { flex: 1, backgroundColor: colors.bg },
  frame: { flex: 1, paddingHorizontal: space.s, paddingBottom: 2 },
  content: { padding: space.m, gap: space.m, paddingBottom: space.xl },
});
