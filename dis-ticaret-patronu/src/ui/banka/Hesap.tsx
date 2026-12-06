import { useState } from 'react';
import { View } from 'react-native';

import { COUNTRIES } from '@/game/data/countries';
import { BANK } from '@/game/data/market';
import { DAY, factorReceivable, moveDeposit, px, setKeepFx, tradeFx } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Sparkline } from '@/ui/borsa/Sparkline';
import { Button, Card, Empty, ErrorLine, Row, SectionTitle, Segmented, Stat, T, Toggle, useAction } from '@/ui/kit';
import { Col, Columns, Note, num, pct, rate, signedPct } from '@/ui/ofis/layout';
import { colors, space } from '@/ui/theme';

// ---------- mevduat ----------

type Step = 's' | 'm' | 'l' | 'all';

export function Mevduat() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [step, setStep] = useState<Step>('m');
  const steps: Record<Exclude<Step, 'all'>, number> = { s: px(g, 100_000), m: px(g, 1_000_000), l: px(g, 10_000_000) };
  const inAmt = step === 'all' ? Math.max(0, Math.floor(g.cash)) : steps[step];
  const outAmt = step === 'all' ? g.bank.deposit : steps[step];
  return (
    <Columns>
      <Col>
        <Card>
          <View style={{ flexDirection: 'row', gap: space.l }}>
            <Stat label="MEVDUAT" value={tl(g.bank.deposit)} />
            <Stat label="AYLIK FAİZ" value={pct(BANK.deposit)} color={colors.profit} />
          </View>
          <Row dense label="Bu ay beklenen faiz" value={tl(g.bank.deposit * BANK.deposit)} color={colors.profit} />
        </Card>
        <Note>Faiz her ay sonunda kasana eklenir. Bankadaki para sefer için kullanılamaz; gerekince çek.</Note>
      </Col>
      <Col>
        <Card>
          <T v="kicker">TUTAR</T>
          <Segmented
            options={[
              { value: 's', label: tl(steps.s) },
              { value: 'm', label: tl(steps.m) },
              { value: 'l', label: tl(steps.l) },
              { value: 'all', label: 'Tümü' },
            ]}
            value={step}
            onChange={setStep}
          />
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <Button style={{ flex: 1 }} label={`Yatır · ${tl(inAmt)}`} disabled={inAmt <= 0 || g.cash < inAmt} onPress={() => act((s) => moveDeposit(s, inAmt))} hint="Kasadaki parayı mevduata yatırır" />
            <Button style={{ flex: 1 }} kind="secondary" label={`Çek · ${tl(outAmt)}`} disabled={outAmt <= 0 || g.bank.deposit < outAmt} onPress={() => act((s) => moveDeposit(s, -outAmt))} hint="Mevduattan kasaya para çeker" />
          </View>
          <ErrorLine error={error} />
        </Card>
      </Col>
    </Columns>
  );
}

// ---------- döviz ----------

type Cur = 'usd' | 'eur';
const SYM: Record<Cur, string> = { usd: '$', eur: '€' };

export function Doviz() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [cur, setCur] = useState<Cur>('usd');
  const [amt, setAmt] = useState(10_000);
  const hist = g.fx.usdHist;
  const usdDay = hist.length > 1 ? hist[hist.length - 1] / hist[hist.length - 2] - 1 : 0;
  const usdAll = hist.length > 1 ? hist[hist.length - 1] / hist[0] - 1 : 0;
  const r = g.fx[cur];
  const buyCost = Math.round(amt * r * (1 + BANK.fxSpread));
  const held = g.fxHold[cur];
  const sellAmt = Math.min(amt, held);
  const sellGain = Math.round(sellAmt * r * (1 - BANK.fxSpread));
  const allGain = Math.round(held * r * (1 - BANK.fxSpread));

  return (
    <Columns>
      <Col>
        <Card>
          <View style={{ flexDirection: 'row', gap: space.l }}>
            <Stat label="USD" value={rate(g.fx.usd)} sub={`Bugün ${signedPct(usdDay, 2)}`} color={usdDay >= 0 ? colors.ink : colors.ink} />
            <Stat label="EUR" value={rate(g.fx.eur)} />
          </View>
          <T v="tiny">Dolar · son {hist.length} gün · {signedPct(usdAll)}</T>
          <Sparkline data={hist} height={56} color={colors.cyan} label={`Dolar kuru son ${hist.length} günde ${signedPct(usdAll)}`} />
        </Card>
        <Card>
          <T v="kicker">DÖVİZ HESABIN</T>
          <Row dense label="Dolar" value={`$${num(g.fxHold.usd)} · ${tl(g.fxHold.usd * g.fx.usd)}`} />
          <Row dense label="Euro" value={`€${num(g.fxHold.eur)} · ${tl(g.fxHold.eur * g.fx.eur)}`} />
        </Card>
      </Col>
      <Col>
        <Card>
          <Segmented
            options={[
              { value: 'usd', label: 'Dolar' },
              { value: 'eur', label: 'Euro' },
            ]}
            value={cur}
            onChange={setCur}
          />
          <Segmented
            options={[1_000, 10_000, 100_000].map((v) => ({ value: v, label: SYM[cur] + num(v) }))}
            value={amt}
            onChange={setAmt}
          />
          <View style={{ flexDirection: 'row', gap: space.s }}>
            <Button style={{ flex: 1 }} size="s" label={`Al · ${tl(buyCost)}`} disabled={g.cash < buyCost} onPress={() => act((s) => tradeFx(s, cur, amt))} hint={`${SYM[cur]}${num(amt)} satın alır`} />
            <Button style={{ flex: 1 }} size="s" kind="secondary" label={`Sat · ${tl(sellGain)}`} disabled={sellAmt <= 0} onPress={() => act((s) => tradeFx(s, cur, -sellAmt))} hint={`${SYM[cur]}${num(sellAmt)} satar`} />
          </View>
          <Button size="s" kind="ghost" label={`Hepsini sat · ${tl(allGain)}`} disabled={held <= 0} onPress={() => act((s) => tradeFx(s, cur, -held))} hint="Bu dövizin tamamını TL’ye çevirir" />
          <T v="tiny">Banka alışta ve satışta {pct(BANK.fxSpread)} fark alır.</T>
          <ErrorLine error={error} />
        </Card>
        <Card>
          <Toggle label="İhracat gelirini döviz olarak tut" note="Açıkken ihracat bedeli TL’ye çevrilmez; kur yükselirse kazanırsın." value={g.keepFx} onChange={(v) => act((s) => setKeepFx(s, v))} />
        </Card>
      </Col>
    </Columns>
  );
}

// ---------- alacaklar ----------

export function Alacaklar() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const list = [...g.receivables].sort((a, b) => a.dueAt - b.dueAt);
  const total = list.reduce((a, r) => a + r.amount, 0);
  return (
    <Columns>
      <Col flex={1.6}>
        <ErrorLine error={error} />
        {list.length === 0 ? <Empty>Bekleyen alacağın yok. Mal mukabili satışlarda bedel vadesinde gelir.</Empty> : null}
        {list.map((r) => {
          const days = Math.max(0, Math.ceil((r.dueAt - g.clock) / DAY));
          const got = Math.round((r.amount * (1 - BANK.factoring)) / 100) * 100;
          const c = COUNTRIES[r.country];
          return (
            <Card key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 13 }}>
                  {r.text}
                </T>
                <T v="tiny">
                  {c?.name ?? r.country} · {days} gün sonra · ödememe riski {pct(c?.payRisk ?? 0, 0)}
                </T>
                <T v="num">{tl(r.amount)}</T>
              </View>
              <Button size="s" label={`Hemen tahsil · ${tl(got)}`} onPress={() => act((s) => factorReceivable(s, r.id))} hint="Faktoring ile alacağı bankaya satar ve parayı hemen alır" />
            </Card>
          );
        })}
      </Col>
      <Col>
        <SectionTitle>Faktoring</SectionTitle>
        <Card>
          <Row dense label="Toplam alacak" value={tl(total)} />
          <Row dense label="Banka kesintisi" value={pct(BANK.factoring, 0)} />
        </Card>
        <Note>Faktoring ile alacağını bankaya satarsın: parayı hemen alırsın, alıcı ödemezse risk bankanın olur.</Note>
      </Col>
    </Columns>
  );
}
