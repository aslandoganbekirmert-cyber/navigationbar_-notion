import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { COMMODITIES } from '@/game/data/market';
import { DAY, openForward, tradeCommodity } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Sparkline } from '@/ui/borsa/Sparkline';
import { Button, Card, Empty, ErrorLine, Row, Screen, SectionTitle, Segmented, T, useAction } from '@/ui/kit';
import { Col, Columns, Note, signedPct } from '@/ui/ofis/layout';
import { colors, radius, space } from '@/ui/theme';

const QTY = [10, 100, 1000];

export default function BorsaScreen() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [sel, setSel] = useState<string>(COMMODITIES[0].id);
  const [qty, setQty] = useState(100);
  const [months, setMonths] = useState(3);
  const c = COMMODITIES.find((x) => x.id === sel)!;
  const m = g.commodities[sel];
  const h = g.holdings[sel];
  const pl = h ? (m.price - h.avg) * h.qty : 0;

  return (
    <Screen title="Borsa">
      <Columns>
        <Col width={230}>
          {COMMODITIES.map((x) => {
            const mk = g.commodities[x.id];
            const first = mk.hist[0] ?? mk.price;
            const ch = first ? mk.price / first - 1 : 0;
            const on = x.id === sel;
            return (
              <Pressable
                key={x.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setSel(x.id)}
                style={{ padding: space.s, borderRadius: radius.s, borderWidth: 1, borderColor: on ? colors.gold : colors.line, backgroundColor: colors.card, gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <T v="title" style={{ fontSize: 13 }}>
                    {x.name}
                  </T>
                  <T v="num">{tl(mk.price)}</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                  <View style={{ flex: 1 }}>
                    <Sparkline data={mk.hist} height={20} label={`${x.name} fiyat grafiği`} />
                  </View>
                  <T v="tiny" color={ch >= 0 ? colors.profit : colors.warn}>
                    {signedPct(ch)}
                  </T>
                </View>
              </Pressable>
            );
          })}
        </Col>
        <Col>
          <Card>
            <T v="h1" style={{ fontSize: 18 }}>
              {c.name}
            </T>
            <Row dense label={`Fiyat (1 ${c.unit})`} value={tl(m.price)} />
            <Row dense label="Elindeki" value={h ? `${h.qty} ${c.unit}` : '—'} />
            {h && <Row dense label="Ortalama maliyet" value={tl(h.avg)} />}
            {h && <Row dense label="Kâr / zarar" value={tl(pl)} color={pl >= 0 ? colors.profit : colors.warn} />}
            <T v="kicker">MİKTAR ({c.unit.toLocaleUpperCase('tr')})</T>
            <Segmented options={QTY.map((q) => ({ value: q, label: String(q) }))} value={qty} onChange={setQty} />
            <View style={{ flexDirection: 'row', gap: space.s }}>
              <Button style={{ flex: 1 }} label={`Al · ${tl(m.price * qty * 1.005)}`} onPress={() => act((s) => tradeCommodity(s, sel, qty))} />
              <Button style={{ flex: 1 }} kind="secondary" label="Sat" disabled={!h || h.qty < qty} onPress={() => act((s) => tradeCommodity(s, sel, -qty))} />
            </View>
            <ErrorLine error={error} />
            {c.season.length > 0 && <T v="tiny">Hasat aylarında ({c.season.join(', ')}. ay) fiyat genelde düşer.</T>}
          </Card>
        </Col>
        <Col>
          <Card>
            <SectionTitle>Vadeli alım</SectionTitle>
            <T v="small">Bugünden fiyat sabitle; mal vadesinde elindekilere eklenir. Ücret: tutarın %1’i.</T>
            <Segmented
              options={[
                { value: 1, label: '1 ay' },
                { value: 3, label: '3 ay' },
                { value: 6, label: '6 ay' },
              ]}
              value={months}
              onChange={setMonths}
            />
            <Row dense label="Vadeli fiyat" value={tl(Math.round(m.price * (1 + 0.012 * months)))} />
            <Button size="s" label={`${qty} ${c.unit} vadeli al`} onPress={() => act((s) => openForward(s, sel, qty, months))} />
          </Card>
          <SectionTitle>Açık vadeliler</SectionTitle>
          {g.forwards.length === 0 && <Empty>Açık vadeli alım yok.</Empty>}
          {g.forwards.map((f) => (
            <Card key={f.id} style={{ gap: 2 }}>
              <T v="title" style={{ fontSize: 12 }}>
                {COMMODITIES.find((x) => x.id === f.commodity)?.name} · {f.qty}
              </T>
              <Row dense label="Sabit fiyat" value={tl(f.price)} />
              <Row dense label="Vade" value={`${Math.max(0, Math.ceil((f.settleAt - g.clock) / DAY))} gün`} />
            </Card>
          ))}
          <Note>Borsa, sattığın ürünlerin fiyat riskine karşı korunmak ya da spekülasyon için. Her alım satımda %0,5 komisyon var.</Note>
        </Col>
      </Columns>
    </Screen>
  );
}
