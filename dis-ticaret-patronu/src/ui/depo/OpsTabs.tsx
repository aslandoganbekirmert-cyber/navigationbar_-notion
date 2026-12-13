import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius } from '@/ui/theme';

export type OpsTab = 'genel' | 'personel' | 'yazilim';

/** Depo sağ sütunu sekmeleri: dar sütunda eşit genişlik, 44pt dokunma alanı. */
export function OpsTabs({ value, onChange, alert }: { value: OpsTab; onChange: (v: OpsTab) => void; alert?: OpsTab }) {
  const items: { value: OpsTab; label: string }[] = [
    { value: 'genel', label: 'Genel' },
    { value: 'personel', label: 'Personel' },
    { value: 'yazilim', label: 'Yazılım' },
  ];
  return (
    <View style={s.row} accessibilityRole="tablist">
      {items.map((it) => {
        const on = it.value === value;
        return (
          <Pressable
            key={it.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={alert === it.value ? `${it.label}, dikkat gerekiyor` : it.label}
            onPress={() => onChange(it.value)}
            style={[s.tab, on && s.on]}>
            <Text style={[s.text, on && { color: colors.gold }]} numberOfLines={1}>
              {it.label.toLocaleUpperCase('tr')}
            </Text>
            {alert === it.value ? <View style={s.dot} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  tab: { flex: 1, minHeight: 44, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 },
  on: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.12)' },
  text: { fontFamily: font.bold, fontSize: 11, letterSpacing: 0.8, color: colors.ink },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.warn },
});
