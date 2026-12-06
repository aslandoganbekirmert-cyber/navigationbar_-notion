import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COUNTRIES, DOCS } from '@/game/data/countries';
import { VEHICLE_BY_ID } from '@/game/data/fleet';
import { PRODUCTS } from '@/game/data/products';
import { buyOffer, defaultOptions, freeVehicles, hasDept, px, quote, routeCountry, slots } from '@/game/engine';
import { tl } from '@/game/format';
import type { OrderOptions, Payment } from '@/game/types';
import { useGame } from '@/store/game';
import { ModeIcon } from '@/ui/icons';
import { Button, ErrorLine, Segmented, T, Toggle, useAction } from '@/ui/kit';
import { QuoteView } from '@/ui/piyasa/QuoteView';
import { OfferPills, foreignCountry, offerRoute, routeText } from '@/ui/piyasa/util';
import { colors, font, modeColor, radius, space } from '@/ui/theme';

const PAY_NOTE: Record<Payment, string> = {
  pesin: 'Alıcı peşin öder: risk yok ama gelir %6 düşük.',
  akreditif: 'Banka güvencesi: ödeme garanti, %1,5 banka masrafı.',
  mal: 'Gelir %6 yüksek ama alıcı 30 gün sonra öder; ödememe riski var.',
};

export default function SiparisModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const g = useGame((s) => s.game);
  const offer = g.offers.find((o) => o.id === id);
  const [opt, setOpt] = useState<OrderOptions | null>(() => (offer ? defaultOptions(offer) : null));
  const { act, error } = useAction();

  if (!offer || !opt) {
    return (
      <Backdrop>
        <View style={[styles.panel, { height: undefined, alignItems: 'center', justifyContent: 'center', gap: space.m, padding: space.xl }]}>
          <T v="title">Teklif artık yok</T>
          <T v="small">Süresi dolmuş ya da başka bir yolla kapanmış olabilir.</T>
          <Button label="Kapat" onPress={() => router.back()} />
        </View>
      </Backdrop>
    );
  }

  const r = offerRoute(offer);
  const country = COUNTRIES[routeCountry(r)];
  const exp = offer.direction === 'ihracat';
  const set = (patch: Partial<OrderOptions>) => setOpt({ ...opt, ...patch });
  const q = quote(g, offer, opt);
  const vehicles = freeVehicles(g, r.mode);
  const showContainer = r.mode === 'gemi' && g.containers.owned > 0;
  const docDisc = hasDept(g, 'gumruk') ? 0.8 : 1;
  const full = g.shipments.length >= slots(g);
  const short = g.cash < q.total + q.emptyReturn;

  const confirm = () => {
    const err = act((s) => buyOffer(s, offer.id, opt));
    if (err) return;
    const st = useGame.getState();
    const last = st.game.shipments[st.game.shipments.length - 1];
    if (last) st.select(last.id);
    router.dismissTo('/');
  };

  return (
    <Backdrop>
      <View style={styles.panel}>
        <View style={styles.head}>
          <ModeIcon mode={r.mode} size={20} color={modeColor[r.mode]} />
          <View style={{ flex: 1 }}>
            <T v="title" lines={1}>
              Sipariş · {PRODUCTS[offer.productId].name} · {offer.volume}
            </T>
            <T v="tiny" lines={1}>
              {exp ? 'İhracat' : 'İthalat'} · {routeText(r)} · {foreignCountry(r)}
            </T>
          </View>
          <OfferPills offer={offer} />
          <Button label="Kapat" kind="ghost" size="s" onPress={() => router.back()} hint="Sipariş vermeden kapatır" />
        </View>

        <View style={styles.cols}>
          <ScrollView style={{ flex: 1.15 }} contentContainerStyle={styles.colBody}>
            {exp ? (
              <Section title="BELGELER">
                {offer.docs.length ? (
                  <>
                    <Toggle label="Belgeleri hazırla" value={opt.docs} onChange={(v) => set({ docs: v })} note="Belgesiz yük gümrükte takılabilir, gelir düşer." />
                    {offer.docs.map((d) => (
                      <View key={d} style={styles.docRow}>
                        <T v="small" style={{ flex: 1, color: opt.docs ? colors.ink : colors.mute }}>
                          {DOCS[d].name}
                        </T>
                        <T v="small" style={{ fontFamily: font.semi }}>
                          {tl(px(g, DOCS[d].cost) * docDisc)}
                        </T>
                      </View>
                    ))}
                  </>
                ) : (
                  <T v="small">Bu ülke için belge gerekmiyor.</T>
                )}
              </Section>
            ) : null}

            <Section title="ÖDEME ŞEKLİ">
              {exp ? (
                <>
                  <Segmented<Payment>
                    value={opt.payment}
                    onChange={(v) => set({ payment: v })}
                    options={[
                      { value: 'pesin', label: 'Peşin −%6' },
                      { value: 'akreditif', label: 'Akreditif' },
                      { value: 'mal', label: 'Mal mukabili +%6' },
                    ]}
                  />
                  <T v="tiny">{PAY_NOTE[opt.payment]}</T>
                  {opt.payment === 'mal' ? (
                    <T v="tiny" color={colors.warn}>
                      {country.name} için ödememe riski %{Math.round(country.payRisk * 100)}.
                    </T>
                  ) : null}
                </>
              ) : (
                <T v="small">İthalatta mal bedeli peşin ödenir.</T>
              )}
            </Section>

            <Section title="TAŞIMA">
              {r.mode === 'tir' ? (
                <Toggle label="Çift şoför" value={opt.doubleDriver} onChange={(v) => set({ doubleDriver: v })} note="Yol %35 kısalır, navlun %40 artar." />
              ) : null}
              <T v="small">Araç</T>
              <Choice on={!opt.vehicleId} label="Kiralık araç" sub="Navlunu taşıyıcıya ödersin." onPress={() => set({ vehicleId: undefined })} />
              {vehicles.map((v) => {
                const m = VEHICLE_BY_ID[v.modelId];
                return (
                  <Choice
                    key={v.id}
                    on={opt.vehicleId === v.id}
                    label={m.name}
                    sub={`Kendi aracın · navlun −%${Math.round(m.freightCut * 100)} · bakım %${Math.round(v.condition)}`}
                    onPress={() => set({ vehicleId: v.id })}
                  />
                );
              })}
              {vehicles.length === 0 ? <T v="tiny">Bu yol için boşta kendi aracın yok.</T> : null}
              {showContainer ? (
                <Toggle
                  label="Kendi konteynerim"
                  value={opt.ownContainer}
                  onChange={(v) => set({ ownContainer: v })}
                  note={`Navlun %25 ucuz; boş dönüş masrafı olabilir. Elde ${g.containers.owned} konteyner.`}
                />
              ) : null}
            </Section>

            <Section title="GÜVENCE">
              <Toggle label="Sigorta" value={opt.insurance} onChange={(v) => set({ insurance: v })} note="Kaza ve hasarda zararı karşılar." />
              {exp && offer.currency ? (
                <Toggle
                  label="Kuru sabitle"
                  value={opt.hedge}
                  onChange={(v) => set({ hedge: v })}
                  note={`Bugünkü ${offer.currency === 'eur' ? 'euro' : 'dolar'} kuruyla satarsın; %1 masraf.`}
                />
              ) : null}
            </Section>
          </ScrollView>

          <View style={styles.right}>
            <ScrollView contentContainerStyle={{ padding: space.m }}>
              <QuoteView q={q} offer={offer} />
            </ScrollView>
            <View style={styles.confirm}>
              <ErrorLine error={error} />
              {full ? (
                <T v="tiny" color={colors.warn}>
                  Sefer yuvaları dolu.
                </T>
              ) : short ? (
                <T v="tiny" color={colors.warn}>
                  Nakit yetmiyor: kasada {tl(g.cash)}.
                </T>
              ) : null}
              <Button label={`Onayla · ${tl(q.total)}`} disabled={full || short} onPress={confirm} hint="Siparişi verir ve haritaya döner" />
            </View>
          </View>
        </View>
      </View>
    </Backdrop>
  );
}

function Backdrop({ children }: { children: ReactNode }) {
  return (
    <View style={styles.backdrop}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.xs }}>
      <T v="kicker">{title}</T>
      {children}
    </View>
  );
}

function Choice({ on, label, sub, onPress }: { on: boolean; label: string; sub: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={onPress} style={[styles.choice, on && styles.choiceOn]}>
      <View style={[styles.radio, on && { borderColor: colors.gold }]}>{on ? <View style={styles.radioDot} /> : null}</View>
      <View style={{ flex: 1 }}>
        <T v="small" color={colors.ink} lines={1}>
          {label}
        </T>
        <T v="tiny" lines={1}>
          {sub}
        </T>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2,6,12,0.78)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.s },
  panel: { width: '90%', height: '100%', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.edge, borderRadius: radius.m, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.m, paddingVertical: space.xs, borderBottomWidth: 1, borderBottomColor: colors.line },
  cols: { flex: 1, flexDirection: 'row' },
  colBody: { padding: space.m, gap: space.m },
  right: { flex: 1, borderLeftWidth: 1, borderLeftColor: colors.line, backgroundColor: colors.card },
  confirm: { padding: space.s, gap: 4, borderTopWidth: 1, borderTopColor: colors.line },
  docRow: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingLeft: space.s },
  choice: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 40, paddingHorizontal: space.s, borderRadius: radius.s, borderWidth: 1, borderColor: colors.line },
  choiceOn: { borderColor: colors.gold, backgroundColor: 'rgba(226,182,92,0.08)' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: colors.edge, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold },
});
