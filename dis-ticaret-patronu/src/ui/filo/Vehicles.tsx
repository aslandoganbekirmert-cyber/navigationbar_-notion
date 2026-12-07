import { ScrollView, StyleSheet, View } from 'react-native';

import { VEHICLES, VEHICLE_BY_ID, type VehicleModel } from '@/game/data/fleet';
import { MODES } from '@/game/data/modes';
import { DAY, buyVehicle, level, maintainVehicle, maintenanceCost, px, sellVehicle } from '@/game/engine';
import { tl } from '@/game/format';
import type { GameState, Vehicle } from '@/game/types';
import { ModeIcon } from '@/ui/icons';
import { Bar, Button, Empty, ErrorLine, Pill, T, useAction } from '@/ui/kit';
import { colors, modeColor, radius, space } from '@/ui/theme';
import { Fit, VehicleArt } from '@/ui/art';

const MIN_CONDITION = 15;
const num = (n: number) => String(n).replace('.', ',');
const condColor = (c: number) => (c <= MIN_CONDITION ? colors.warn : c < 50 ? colors.gold : colors.profit);

/** Motordaki sellVehicle ile aynı hesap. */
const resale = (g: GameState, v: Vehicle) => {
  const m = VEHICLE_BY_ID[v.modelId];
  return Math.round((px(g, m.price) * 0.6 * (0.5 + v.condition / 200)) / 100) * 100;
};

/** Ödül araçlarının nasıl kazanıldığı (time.ts monthEnd). */
const REWARD_HOW: Record<string, string> = {
  lig: 'Ödül: ihracat liginde 3 kez ayı ilk 3’te bitir; sonra ilk 10’da bitirdiğin ay filona katılır.',
};

export function Vehicles({ g }: { g: GameState }) {
  const { act, error } = useAction();
  const lv = level(g);
  return (
    <View style={s.cols}>
      <View style={s.col}>
        <ScrollView contentContainerStyle={s.list}>
          <T v="kicker">FİLON · {g.fleet.length} ARAÇ</T>
          <ErrorLine error={error} />
          {g.fleet.length === 0 ? <Empty>Henüz aracın yok. Sağdan ilk tırını al.</Empty> : null}
          {g.fleet.map((v) => {
            const m = VEHICLE_BY_ID[v.modelId];
            const busy = v.busyUntil > g.clock;
            const cost = maintenanceCost(g, v.id);
            return (
              <View key={v.id} style={s.item}>
                <Fit aspect={2.4} max={260}>{(w) => <VehicleArt modelId={v.modelId} width={w} color={g.profile.color} />}</Fit>
                <View style={s.head}>
                  <ModeIcon mode={m.mode} color={modeColor[m.mode]} />
                  <T v="title" lines={1} style={{ flex: 1 }}>
                    {m.name}
                  </T>
                  <Pill label={busy ? `Yolda · ${Math.ceil((v.busyUntil - g.clock) / DAY)} gün` : 'Garajda'} color={busy ? colors.cyan : colors.mute} />
                </View>
                <View style={s.head}>
                  <View style={{ flex: 1 }}>
                    <Bar value={v.condition / 100} color={condColor(v.condition)} height={6} />
                  </View>
                  <T v="tiny" color={condColor(v.condition)}>
                    Durum %{Math.round(v.condition)}
                  </T>
                  <T v="tiny">· {v.trips} sefer</T>
                </View>
                {v.condition <= MIN_CONDITION ? (
                  <T v="tiny" color={colors.warn}>
                    Bakım yapmadan sefere çıkamaz.
                  </T>
                ) : null}
                <View style={s.actions}>
                  <Button size="s" label={`Bakım · ${tl(cost)}`} disabled={busy || v.condition >= 100} hint="Durumu %100 yapar" onPress={() => act((st) => maintainVehicle(st, v.id))} />
                  {m.reward ? (
                    <Pill label="Ödül · satılmaz" color={colors.gold} />
                  ) : (
                    <Button size="s" kind="secondary" label={`Sat · ${tl(resale(g, v))}`} disabled={busy} onPress={() => act((st) => sellVehicle(st, v.id))} />
                  )}
                </View>
              </View>
            );
          })}
          <View style={s.info}>
            <T v="tiny">Kendi aracın = daha ucuz navlun. Sefer kurarken aracın boşta (garajda) olmalı ve rotanın taşıma türüne uymalı.</T>
            <T v="tiny">Her seferde durum düşer (tır %6, diğerleri %4). Durumu %{MIN_CONDITION} ve altındaki araç kullanılamaz.</T>
            <T v="tiny">Her aracın aylık sabit gideri var (şoför, mürettebat, sigorta).</T>
          </View>
        </ScrollView>
      </View>
      <View style={s.col}>
        <ScrollView contentContainerStyle={s.list}>
          <T v="kicker">ARAÇ PAZARI · SEVİYEN {lv}</T>
          {VEHICLES.map((m) => (
            <Market key={m.id} g={g} m={m} lv={lv} onBuy={() => act((st) => buyVehicle(st, m.id))} />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

function Market({ g, m, lv, onBuy }: { g: GameState; m: VehicleModel; lv: number; onBuy: () => void }) {
  const locked = !m.reward && lv < m.level;
  const owned = g.fleet.filter((v) => v.modelId === m.id).length;
  return (
    <View style={[s.item, (locked || m.reward) && { opacity: 0.85 }]}>
      <Fit aspect={2.4} max={300}>{(w) => <VehicleArt modelId={m.id} width={w} />}</Fit>
      <View style={s.head}>
        <ModeIcon mode={m.mode} color={modeColor[m.mode]} />
        <T v="title" lines={1} style={{ flex: 1 }}>
          {m.name}
        </T>
        <T v="tiny">{MODES[m.mode].name}</T>
      </View>
      <View style={s.tags}>
        <Pill label={`Navlun −%${Math.round(m.freightCut * 100)}`} color={colors.profit} />
        {m.speed !== 1 ? <Pill label={`Hız ×${num(m.speed)}`} color={colors.cyan} /> : null}
        {m.frigo ? <Pill label="Frigo" color={colors.cyan} /> : null}
        {!m.reward ? <Pill label={`Seviye ${m.level}`} color={locked ? colors.warn : colors.mute} /> : null}
        {owned ? <Pill label={`${owned} adet sende`} color={colors.gold} /> : null}
      </View>
      <T v="tiny">{m.note}</T>
      <T v="tiny">Aylık gider: {tl(px(g, m.upkeep))}</T>
      {m.reward ? (
        <T v="tiny" color={colors.gold}>
          {REWARD_HOW[m.reward] ?? `Ödül: ${m.reward}`}
        </T>
      ) : (
        <View style={s.actions}>
          <Button size="s" label={locked ? `Seviye ${m.level} gerekli` : `Satın al · ${tl(px(g, m.price))}`} disabled={locked} onPress={onBuy} />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cols: { flex: 1, flexDirection: 'row', gap: space.s },
  col: { flex: 1 },
  list: { gap: space.s, paddingBottom: space.l },
  item: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, alignItems: 'center' },
  info: { gap: 3, padding: space.s, borderRadius: radius.m, borderWidth: 1, borderColor: colors.edge },
});
