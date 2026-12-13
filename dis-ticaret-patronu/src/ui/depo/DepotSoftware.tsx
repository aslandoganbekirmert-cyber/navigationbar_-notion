import { ScrollView, StyleSheet, View } from 'react-native';

import { CAMPAIGN_DISCOUNT, VENDORS, VENDOR_BY_ID, type VendorDef } from '@/game/data/depotOps';
import { DAY, buySoftware, cancelSoftware, px, softwareQuote, softwareStatus } from '@/game/engine';
import { tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { Button, Empty, ErrorLine, Pill, Row, T, useAction } from '@/ui/kit';
import { colors, radius, space } from '@/ui/theme';

import { SW_STATUS, reliabilityText } from './calc';
import { SoftwareFix } from './SoftwareFix';

const effects = (v: VendorDef) => `Kapasite +%${Math.round(v.capacity * 100)} · Mal değeri +%${Math.round(v.value * 100)} · Kayıp −%${Math.round(v.loss * 100)}`;

export function DepotSoftware({ g, city }: { g: GameState; city: string }) {
  const { act, error } = useAction();
  const d = g.depots[city];
  if (!d) return null;
  if (d.kind === 'ardiye') {
    return <Empty>Liman ardiyesine yazılım kurulmaz. Depo kiralayınca ya da satın alınca bir depo yönetim yazılımı seçebilirsin.</Empty>;
  }
  const sw = d.software;
  const cur = sw ? VENDOR_BY_ID[sw.vendor] : undefined;
  const st = softwareStatus(d, g.clock);

  return (
    <ScrollView contentContainerStyle={s.list}>
      <T v="small" color={colors.ink}>
        Depo yönetim yazılımı stoğu takip eder: daha sıkı yerleşim, daha iyi satış fiyatı, daha az kayıp. Ama yazılım da çökebilir.
      </T>
      <ErrorLine error={error} />

      {cur && sw ? (
        <View style={[s.card, { borderColor: SW_STATUS[st].color }]}>
          <View style={s.head}>
            <T v="title" lines={1} style={{ flex: 1 }}>
              {cur.name}
            </T>
            <Pill label={SW_STATUS[st].label} color={SW_STATUS[st].color} />
          </View>
          {st === 'kurulum' ? <T v="tiny">Kurulum {Math.max(1, Math.ceil((sw.readyAt - g.clock) / DAY))} gün sonra biter.</T> : null}
          <T v="tiny" color={colors.ink}>
            {effects(cur)}
          </T>
          {st === 'coktu' || st === 'onarimda' ? (
            <>
              <T v="tiny" color={colors.warn}>
                Yazılım çalışmıyor: bu depodaki malla pazarlık yapamazsın, faydası durdu.
              </T>
              <SoftwareFix g={g} city={city} />
            </>
          ) : null}
          <Button size="s" kind="ghost" style={{ minHeight: 44 }} label="Yazılımı bırak" hint="Aylık ödeme biter, lisans iade edilmez" onPress={() => act((x) => cancelSoftware(x, city))} />
        </View>
      ) : null}

      <T v="kicker">{cur ? 'FİRMA DEĞİŞTİR' : 'YAZILIM FİRMALARI'}</T>
      {VENDORS.filter((v) => v.id !== cur?.id).map((v) => {
        const q = softwareQuote(g, city, v.id);
        if (!q) return null;
        return (
          <View key={v.id} style={s.card}>
            <View style={s.head}>
              <T v="title" lines={1} style={{ flex: 1 }}>
                {v.name}
              </T>
              {q.campaign ? <Pill label={`Kampanya −%${Math.round(CAMPAIGN_DISCOUNT * 100)}`} color={colors.profit} /> : null}
            </View>
            <T v="tiny" color={colors.ink}>
              {v.pitch}
            </T>
            <Row dense label={v.upfrontLabel} value={tl(px(g, v.upfront))} />
            <Row dense label="Aylık" value={v.monthly ? tl(px(g, v.monthly)) : 'yok'} />
            <Row dense label="Kurulum" value={`${v.setupDays} gün`} />
            <Row dense label="Güvenilirlik" value={reliabilityText(v.crash)} color={v.crash >= 0.1 ? colors.warn : undefined} />
            <Row dense label="Destek" value={`${v.supportDays} gün${v.urgentFix === null ? ', acil yok' : ''}`} />
            <T v="tiny" color={colors.gold}>
              {effects(v)}
              {v.ledger ? ' · Sayım farkı −%50' : ''}
            </T>
            {q.switching ? <T v="tiny">Geçiş: veri taşıma dahil, kurulum {q.days} gün; eski lisans iade edilmez.</T> : null}
            <Button
              size="s"
              style={{ minHeight: 44 }}
              label={`${q.switching ? 'Geçiş yap' : 'Kur'} · ${tl(q.price)}`}
              hint={`${v.name}, ${q.days} günde kurulur`}
              onPress={() => act((x) => buySoftware(x, city, v.id))}
            />
          </View>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  list: { gap: space.s, paddingBottom: space.l },
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.m, padding: space.s, gap: 3 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
