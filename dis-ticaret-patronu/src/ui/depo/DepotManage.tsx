import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ARDIYE, DEPOT_SIZES, DEPOT_UPGRADES, LEASE_MONTHS } from '@/game/data/depots';
import { DAY, addDepotUpgrade, buyDepot, depotCapacity, depotUsed, endLease, px, rentDepot, theftRisk } from '@/game/engine';
import { tl } from '@/game/format';
import type { DepotSize, DepotUpgrade, GameState } from '@/game/types';
import { Button, ErrorLine, Pill, Row, SectionTitle, Segmented, T, useAction } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

import { KIND_LABEL, ardiyeDaily, earlyExit, isPriceyCity, rentPrice } from './calc';
import { DepotArt, Fit } from '@/ui/art';
import { DepotSummary } from './DepotSummary';

const SIZES = Object.keys(DEPOT_SIZES) as DepotSize[];
const UPGRADES = Object.keys(DEPOT_UPGRADES) as DepotUpgrade[];
const monthLabel = (m: number) => (m >= 12 ? `${m} ay −%15` : m >= 6 ? `${m} ay −%8` : `${m} ay`);

export function DepotManage({ g, city }: { g: GameState; city: string }) {
  const { act, error } = useAction();
  const [months, setMonths] = useState<number>(LEASE_MONTHS[0]);
  const d = g.depots[city];
  if (!d) return null;
  const cap = depotCapacity(g, city);
  const used = depotUsed(g, city);
  const fee = ardiyeDaily(g, city).total;
  const theft = theftRisk(d, g.clock) * 100;

  return (
    <ScrollView contentContainerStyle={s.list}>
      <Fit aspect={2.4} max={260}>{(w) => <DepotArt kind={d.kind} size={d.size} width={w} />}</Fit>
      <T v="kicker">{KIND_LABEL[d.kind].toLocaleUpperCase('tr')}</T>
      <ErrorLine error={error} />
      <DepotSummary g={g} city={city} />

      {d.kind === 'ardiye' ? (
        <View style={s.box}>
          <T v="small">
            Kendi deponun yoksa mal limanda bekler. TEU başına günde {tl(px(g, ARDIYE.perTeuDay))} ödersin; {ARDIYE.freeDays} günden sonra ücret her gün %{Math.round((ARDIYE.growth - 1) * 100)} artar.
          </T>
          <Row dense label="Şu anki ardiye" value={`${tl(fee)}/gün`} color={fee > 0 ? colors.warn : undefined} />
        </View>
      ) : null}

      {d.kind === 'kira' ? (
        <View style={s.box}>
          <T v="small">{d.size ? DEPOT_SIZES[d.size].name : ''}</T>
          <Row dense label="Aylık kira" value={tl(d.rent ?? 0)} />
          <Row dense label="Sözleşme bitişi" value={`${Math.max(0, Math.ceil(((d.leaseUntil ?? 0) - g.clock) / DAY))} gün`} />
          <T v="tiny">Süre dolunca sözleşme kendiliğinden 6 ay uzar ve kira %20–40 artar.</T>
          {earlyExit(g, d.leaseUntil) ? <T v="tiny" color={colors.warn}>Erken çıkış cezası: 2 aylık kira ({tl((d.rent ?? 0) * 2)}).</T> : null}
          <T v="tiny">Sözleşme biterse depo personeli ayrılır ve yazılım sözleşmesi de biter.</T>
          <Button size="s" kind="danger" label={earlyExit(g, d.leaseUntil) ? `Sözleşmeyi boz · ${tl((d.rent ?? 0) * 2)}` : 'Sözleşmeyi bitir'} hint="Mallar liman ardiyesine geçer" onPress={() => act((st) => endLease(st, city))} />
        </View>
      ) : null}

      {d.kind === 'mulk' && d.size ? (
        <View style={s.box}>
          <T v="small">{DEPOT_SIZES[d.size].name}</T>
          <Row dense label="Aylık bakım ve vergi" value={tl(px(g, DEPOT_SIZES[d.size].upkeep * (d.upgrades.includes('gunes') ? 0.4 : 1)))} />
          {d.upgrades.includes('kiraya') ? <Row dense label="Boş alan kira geliri" value={`${tl(px(g, Math.max(0, cap - used) * 2_500))}/ay`} color={colors.profit} /> : null}
        </View>
      ) : null}

      {cap > 0 ? (
        <T v="tiny">
          Kapasite {cap} TEU. Sığmayan mal limanda kalır ve ardiye öder.
        </T>
      ) : null}
      <T v="tiny">Hırsızlık riski: günde %{String(Math.round(theft * 100) / 100).replace('.', ',')}.</T>

      {d.kind === 'ardiye' ? (
        <>
          <SectionTitle>Depo kirala</SectionTitle>
          <Segmented options={LEASE_MONTHS.map((m) => ({ value: m as number, label: monthLabel(m) }))} value={months} onChange={setMonths} />
          <T v="tiny">İlk ay peşin, sonra her ay sonu.{isPriceyCity(city) ? ' Bu ilde kiralar %30 pahalı.' : ''}</T>
          <T v="tiny" color={colors.ink}>Kendi depon olunca: mal limanda ardiye ödemez, personel alıp yazılım kurarak depoyu işletirsin.</T>
          {SIZES.map((sz) => {
            const rent = rentPrice(g, city, sz, months);
            return (
              <View key={sz} style={s.opt}>
                <View style={{ flex: 1 }}>
                  <T v="small" color={colors.ink} lines={1}>
                    {DEPOT_SIZES[sz].name}
                  </T>
                  <T v="tiny">
                    {DEPOT_SIZES[sz].teu} TEU · {tl(rent)}/ay
                  </T>
                </View>
                <Button size="s" label="Kirala" hint={`${months} ay, ilk ay ${tl(rent)}`} onPress={() => act((st) => rentDepot(st, city, sz, months))} />
              </View>
            );
          })}
        </>
      ) : null}

      <SectionTitle>{d.kind === 'mulk' ? 'Büyüt' : 'Satın al'}</SectionTitle>
      <T v="tiny">Kira yok; sadece aylık bakım ve vergi. Geliştirme yalnız kendi deponda yapılır.</T>
      {SIZES.filter((sz) => !(d.kind === 'mulk' && d.size && DEPOT_SIZES[d.size].teu >= DEPOT_SIZES[sz].teu)).map((sz) => {
        const price = px(g, DEPOT_SIZES[sz].price);
        return (
          <View key={sz} style={s.opt}>
            <View style={{ flex: 1 }}>
              <T v="small" color={colors.ink} lines={1}>
                {DEPOT_SIZES[sz].name}
              </T>
              <T v="tiny">
                {tl(price)} · bakım {tl(px(g, DEPOT_SIZES[sz].upkeep))}/ay
              </T>
            </View>
            <Button size="s" kind="secondary" label="Satın al" onPress={() => act((st) => buyDepot(st, city, sz))} />
          </View>
        );
      })}
      {d.kind === 'kira' ? <T v="tiny">Satın alırsan kira sözleşmesi cezasız biter.</T> : null}

      {d.kind === 'mulk' ? (
        <>
          <SectionTitle>Geliştirmeler</SectionTitle>
          {UPGRADES.map((up) => {
            const u = DEPOT_UPGRADES[up];
            const have = d.upgrades.includes(up);
            const cost = px(g, u.cost);
            return (
              <View key={up} style={s.opt}>
                <View style={{ flex: 1 }}>
                  <T v="small" color={colors.ink} lines={1}>
                    {u.name}
                  </T>
                  <T v="tiny">{u.desc}</T>
                </View>
                {have ? (
                  <Pill label="Var" color={colors.profit} />
                ) : (
                  <Button size="s" label={cost ? tl(cost) : 'Aç'} hint={u.desc} onPress={() => act((st) => addDepotUpgrade(st, city, up))} />
                )}
              </View>
            );
          })}
        </>
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  list: { gap: space.s, paddingBottom: space.l },
  box: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 4 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: space.s, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: space.xs },
});
