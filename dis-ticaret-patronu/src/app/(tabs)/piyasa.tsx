import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { DOCS } from '@/game/data/countries';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { DAY, defaultOptions, quote, slots } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import type { Offer } from '@/game/types';
import { useGame } from '@/store/game';
import { ModeIcon } from '@/ui/icons';
import { Button, Empty, Pill, Screen, T, Tabs } from '@/ui/kit';
import { QuoteView } from '@/ui/piyasa/QuoteView';
import { DOC_SHORT, OfferPills, daysLeft, foreignCountry, offerRoute, routeText } from '@/ui/piyasa/util';
import { colors, modeColor, radius, riskLabel, space } from '@/ui/theme';

type Filter = 'hepsi' | 'ithalat' | 'ihracat' | 'kontrat' | 'fuar';

const match = (o: Offer, f: Filter) =>
  f === 'hepsi' ||
  (f === 'ithalat' && o.direction === 'ithalat') ||
  (f === 'ihracat' && o.direction === 'ihracat') ||
  (f === 'kontrat' && !!o.deadline) ||
  (f === 'fuar' && (o.tag === 'fuar' || o.tag === 'ihale'));

export default function PiyasaScreen() {
  const g = useGame((s) => s.game);
  const openNego = useGame((s) => s.openNego);
  const [filter, setFilter] = useState<Filter>('hepsi');
  const [selId, setSelId] = useState<string | undefined>();

  const rows = useMemo(() => g.offers.map((o) => ({ o, q: quote(g, o, defaultOptions(o)) })), [g]);
  const list = rows.filter((r) => match(r.o, filter));
  const sel = list.find((r) => r.o.id === selId) ?? list[0];

  const used = g.shipments.length;
  const total = slots(g);
  const full = used >= total;
  const count = (f: Filter) => rows.filter((r) => match(r.o, f)).length;

  const startNego = (id: string) => {
    if (openNego({ kind: 'offer', id })) router.push('/pazarlik');
  };

  return (
    <Screen title="Piyasa">
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Tabs
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'hepsi', label: 'Tümü', badge: count('hepsi') || undefined },
              { value: 'ithalat', label: 'İthalat' },
              { value: 'ihracat', label: 'İhracat' },
              { value: 'kontrat', label: 'Kontrat' },
              { value: 'fuar', label: 'Fuar' },
            ]}
          />
        </View>
        <View style={styles.slots} accessibilityLabel={`Sefer yuvası ${used} / ${total}`}>
          <T v="kicker">YUVA</T>
          <T v="num" color={full ? colors.warn : colors.ink}>
            {used}/{total}
          </T>
        </View>
      </View>
      {full ? (
        <T v="tiny" color={colors.warn} style={{ marginBottom: 2 }}>
          Tüm sefer yuvaları dolu. Bir seferin varmasını bekle ya da ofisi büyüt.
        </T>
      ) : null}

      <View style={styles.body}>
        <ScrollView style={{ flex: 1.65 }} contentContainerStyle={{ gap: 4, paddingBottom: space.s }}>
          {list.length === 0 ? (
            <Empty>{g.offers.length === 0 ? 'Şu an teklif yok. Yeni teklifler her 2 günde gelir.' : 'Bu filtrede teklif yok. Yeni teklifler her 2 günde gelir.'}</Empty>
          ) : (
            list.map(({ o, q }) => <OfferRow key={o.id} offer={o} profit={q.profit} clock={g.clock} on={sel?.o.id === o.id} onPress={() => setSelId(o.id)} />)
          )}
        </ScrollView>

        <View style={styles.detail}>
          {sel ? (
            <ScrollView contentContainerStyle={{ gap: space.s, padding: space.s }}>
              <Detail offer={sel.o} clock={g.clock} />
              <QuoteView q={sel.q} offer={sel.o} />
              <T v="tiny">Döküm varsayılan seçeneklerle. Siparişte değiştirebilirsin.</T>
            </ScrollView>
          ) : (
            <Empty>Bir teklif seç.</Empty>
          )}
          {sel ? (
            <View style={styles.actions}>
              <Button
                label="Pazarlık"
                kind="secondary"
                disabled={!!sel.o.nego}
                hint={sel.o.nego ? 'Bu teklifte pazarlık yapıldı' : 'Pazarlık masasını açar'}
                onPress={() => startNego(sel.o.id)}
                style={{ flex: 1 }}
              />
              <Button
                label="Sipariş ver"
                disabled={full}
                hint={full ? 'Sefer yuvası dolu' : 'Sipariş seçeneklerini açar'}
                onPress={() => router.push({ pathname: '/siparis/[id]', params: { id: sel.o.id } })}
                style={{ flex: 1.3 }}
              />
            </View>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

function OfferRow({ offer, profit, clock, on, onPress }: { offer: Offer; profit: number; clock: number; on: boolean; onPress: () => void }) {
  const r = offerRoute(offer);
  const prod = PRODUCTS[offer.productId];
  const urgent = offer.expiresAt - clock < 2 * DAY;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${prod.name}, ${routeText(r)}, kâr ${signedTl(profit)}`}
      onPress={onPress}
      style={[styles.row, on && styles.rowOn]}>
      <View style={[styles.icon, { borderColor: modeColor[r.mode] }]}>
        <ModeIcon mode={r.mode} size={18} color={modeColor[r.mode]} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <View style={styles.line}>
          <T v="title" lines={1} style={{ flexShrink: 1 }}>
            {prod.name}
          </T>
          <T v="tiny" color={offer.direction === 'ihracat' ? colors.cyan : colors.gold}>
            {offer.direction === 'ihracat' ? 'İHRACAT' : 'İTHALAT'}
          </T>
          <T v="tiny" lines={1}>
            {offer.volume}
          </T>
        </View>
        <T v="small" lines={1}>
          {routeText(r)} · {foreignCountry(r)}
        </T>
        <View style={styles.line}>
          <OfferPills offer={offer} />
          {offer.docs.map((d) => (
            <T key={d} v="tiny" color={colors.mute}>
              {DOC_SHORT[d]}
            </T>
          ))}
        </View>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <T v="num" color={profit >= 0 ? colors.profit : colors.warn}>
          {signedTl(profit)}
        </T>
        <T v="tiny" color={urgent ? colors.warn : colors.mute}>
          {daysLeft(offer.expiresAt, clock)} kaldı
        </T>
      </View>
    </Pressable>
  );
}

function Detail({ offer, clock }: { offer: Offer; clock: number }) {
  const r = offerRoute(offer);
  const prod = PRODUCTS[offer.productId];
  return (
    <View style={{ gap: 3 }}>
      <View style={styles.line}>
        <ModeIcon mode={r.mode} size={16} color={modeColor[r.mode]} />
        <T v="title" lines={1} style={{ flexShrink: 1 }}>
          {prod.name}
        </T>
      </View>
      <T v="small">
        {routeText(r)} · {foreignCountry(r)}
      </T>
      <T v="tiny">
        {MODES[r.mode].name} · {offer.volume} · {riskLabel[r.risk]}
      </T>
      <OfferPills offer={offer} />
      {offer.valueFx && offer.currency ? (
        <T v="tiny">
          Alıcı öder: {offer.valueFx.toLocaleString('tr-TR')} {offer.currency === 'eur' ? '€' : '$'}
        </T>
      ) : null}
      {offer.deadline ? (
        <T v="tiny" color={colors.cyan}>
          Son teslim: {daysLeft(offer.deadline, clock)} içinde{offer.bonus ? ` · zamanında teslimde ${tl(offer.bonus)} prim` : ''}
        </T>
      ) : null}
      {offer.docs.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {offer.docs.map((d) => (
            <Pill key={d} label={DOCS[d].name} color={colors.mute} />
          ))}
        </View>
      ) : null}
      <T v="tiny" color={offer.expiresAt - clock < 2 * DAY ? colors.warn : colors.mute}>
        Teklif {daysLeft(offer.expiresAt, clock)} daha geçerli.
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingVertical: 4 },
  slots: { alignItems: 'flex-end', paddingHorizontal: space.s },
  body: { flex: 1, flexDirection: 'row', gap: space.s },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: 44,
    paddingVertical: 5,
    paddingHorizontal: space.s,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  rowOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.08)' },
  icon: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  detail: { flex: 1, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, borderRadius: radius.s, overflow: 'hidden' },
  actions: { flexDirection: 'row', gap: space.s, padding: space.s, borderTopWidth: 1, borderTopColor: colors.line },
});
