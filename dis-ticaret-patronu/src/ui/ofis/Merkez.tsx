import { View } from 'react-native';

import { DECOR, OFFICE_TIERS } from '@/game/data/company';
import { buyDecor, level, monthlyCosts, officeName, px, reputation, slots, upgradeOffice } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, Card, ErrorLine, Pill, Row, SectionTitle, T, useAction } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

import { Col, Columns, Note, Req } from './layout';
import { Fit, OfficeArt } from '@/ui/art';

export function Merkez() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const tier = OFFICE_TIERS[g.office.tier - 1];
  const next = OFFICE_TIERS[g.office.tier];
  const lv = level(g);
  const rep = reputation(g);
  const rows = monthlyCosts(g);
  const total = rows.reduce((a, r) => a + r.amount, 0);

  const nextCost = next ? px(g, next.cost) : 0;
  const okLv = next ? lv >= next.level : false;
  const okRep = next ? rep >= next.rep : false;
  const okCash = next ? g.cash >= nextCost : false;

  return (
    <Columns>
      <Col>
        <Card>
          <T v="kicker">ŞU ANKİ OFİS · KADEME {tier.tier}</T>
          <Fit aspect={2.2} max={420}>{(w) => <OfficeArt tier={g.office.tier} width={w} decor={g.office.decor} />}</Fit>
          <T v="title">{officeName(g)}</T>
          <T v="small">{tier.desc}</T>
          <Row dense label="Ofisin verdiği sefer yuvası" value={String(tier.slots)} />
          <Row dense label="Toplam sefer yuvası" value={String(slots(g))} />
          <Row dense label="Taban kira (aylık)" value={tl(px(g, tier.rent))} />
        </Card>
        {next ? (
          <Card>
            <T v="kicker">SONRAKİ KADEME</T>
            <Fit aspect={2.2} max={300}>{(w) => <OfficeArt tier={next.tier} width={w} />}</Fit>
            <T v="title">{officeName(g, next.tier)}</T>
            <T v="small">{next.desc}</T>
            <Req label="Seviye" have={String(lv)} need={String(next.level)} ok={okLv} />
            <Req label="İtibar" have={String(rep)} need={String(next.rep)} ok={okRep} />
            <Req label="Taşınma bedeli" have={tl(g.cash)} need={tl(nextCost)} ok={okCash} />
            <Row dense label="Sefer yuvası" value={`${tier.slots} → ${next.slots}`} color={colors.profit} />
            <Row dense label="Taban kira (aylık)" value={tl(px(g, next.rent))} />
            <Button label={`Taşın · ${tl(nextCost)}`} disabled={!okLv || !okRep || !okCash} onPress={() => act(upgradeOffice)} hint="Merkez ofisi bir üst kademeye taşır" />
          </Card>
        ) : (
          <Card>
            <T v="title">En büyük ofistesin</T>
            <T v="small">Daha büyük bir merkez yok. Şehir ofisi ve şubelerle büyü.</T>
          </Card>
        )}
        <ErrorLine error={error} />
      </Col>

      <Col>
        <SectionTitle>Dekor</SectionTitle>
        {DECOR.map((d) => {
          const owned = g.office.decor.includes(d.id);
          const cost = px(g, d.cost);
          return (
            <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 13 }}>
                  {d.name}
                </T>
                <T v="tiny">
                  {d.desc} · {tl(cost)}
                </T>
              </View>
              {owned ? (
                <Pill label="Ofiste" color={colors.profit} />
              ) : (
                <Button size="s" label="Al" disabled={g.cash < cost} onPress={() => act((s) => buyDecor(s, d.id))} hint={`${d.name} satın al, ${tl(cost)}`} />
              )}
            </Card>
          );
        })}
      </Col>

      <Col flex={1.15}>
        <SectionTitle>Aylık giderler</SectionTitle>
        <Card>
          {rows.length === 0 ? <T v="small">Sabit gider yok.</T> : null}
          {rows.map((r, i) => (
            <Row key={`${r.label}-${i}`} dense label={r.label} value={r.amount < 0 ? signedTl(-r.amount) : tl(r.amount)} color={r.amount < 0 ? colors.profit : undefined} />
          ))}
          <View style={{ height: 1, backgroundColor: colors.line }} />
          <Row label={total >= 0 ? 'Toplam gider' : 'Net gelir'} value={total >= 0 ? tl(total) : signedTl(-total)} color={total >= 0 ? colors.warn : colors.profit} />
        </Card>
        <Note>Her ay sonunda kasadan düşer. Yeşil satırlar gelirdir. Kasa eksiye düşerse banka KMH faizi işletir.</Note>
      </Col>
    </Columns>
  );
}
