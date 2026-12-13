import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BANK } from '@/game/data/market';
import { creditLimit, loanRate, repayLoan, takeLoan } from '@/game/engine';
import { tl } from '@/game/format';
import type { Loan } from '@/game/types';
import { useGame } from '@/store/game';
import { Button, Card, Empty, ErrorLine, Row, SectionTitle, Segmented, T, useAction } from '@/ui/kit';
import { Slider } from '@/ui/Slider';
import { Col, Columns, Note, pct } from '@/ui/ofis/layout';
import { colors, space } from '@/ui/theme';

type Kind = 'ticari' | 'ihracat';

const kindName: Record<Loan['kind'], string> = { ticari: 'Ticari kredi', ihracat: 'İhracat kredisi', kmh: 'KMH' };

const TERMS = [6, 12, 24, 36];

export function Kredi() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [kind, setKind] = useState<Kind>(() => (creditLimit(useGame.getState().game, 'ihracat') > 0 ? 'ihracat' : 'ticari'));
  const [want, setWant] = useState(0);
  const [months, setMonths] = useState(12);
  const limit = creditLimit(g, kind);
  const step = limit > 20_000_000 ? 100_000 : limit > 2_000_000 ? 10_000 : 1_000;
  const max = Math.floor(limit / step) * step;
  const amount = Math.min(want || Math.floor(max / 2 / step) * step, max);
  const r = loanRate(g, kind, months);
  const payment = amount > 0 ? (amount * r) / (1 - Math.pow(1 + r, -months)) : 0;
  const total = payment * months;

  return (
    <Columns>
      <Col>
        <Segmented
          options={[
            { value: 'ihracat', label: 'İhracat kredisi' },
            { value: 'ticari', label: 'Ticari kredi' },
          ]}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setWant(0);
          }}
        />
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <T v="kicker">TUTAR</T>
            <T v="tiny">Limit {tl(limit)}</T>
          </View>
          <T v="bignum" color={colors.gold} style={{ fontSize: 24 }}>
            {tl(amount)}
          </T>
          {max > 0 ? (
            <Slider value={amount} max={max} step={step} onChange={setWant} label="Kredi tutarı" />
          ) : (
            <T v="small" color={colors.warn}>
              {kind === 'ihracat' ? 'İhracat kredisi limiti bu yılki ihracatının yarısı. Önce ihracat yap.' : 'Kredi limitin yok. İtibar ve seviye arttıkça açılır.'}
            </T>
          )}
          <T v="kicker">VADE</T>
          <Segmented options={TERMS.map((m) => ({ value: m, label: `${m} ay` }))} value={months} onChange={setMonths} />
        </Card>
      </Col>
      <Col>
        <Card>
          <SectionTitle>Ödeme planı</SectionTitle>
          <Row label="Aylık taksit" value={tl(payment)} color={colors.gold} />
          <Row dense label="Aylık faiz" value={pct(r, 2)} />
          <Row dense label="Toplam faiz" value={tl(total - amount)} color={colors.warn} />
          <Row dense label="Toplam geri ödeme" value={tl(total)} />
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
            {TERMS.map((m) => {
              const rr = loanRate(g, kind, m);
              const pay = amount > 0 ? (amount * rr) / (1 - Math.pow(1 + rr, -m)) : 0;
              const on = m === months;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMonths(m)}
                  accessibilityRole="button"
                  accessibilityLabel={`${m} ay, aylık faiz ${pct(rr, 2)}, toplam faiz ${tl(pay * m - amount)}`}
                  style={{ flex: 1, minHeight: 44, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: on ? colors.gold : colors.line, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="kicker" color={on ? colors.gold : colors.mute}>
                    {m} AY
                  </T>
                  <T v="tiny" color={colors.ink} lines={1}>
                    {pct(rr, 1)}
                  </T>
                </Pressable>
              );
            })}
          </View>
          <T v="tiny">Kısa vade: taksit yüksek, toplam faiz düşük. Uzun vade: taksit hafif, toplam faiz yüksek.</T>
          <Button label={amount > 0 ? `Krediyi çek · ${tl(amount)}` : 'Limit yok'} disabled={amount <= 0} onPress={() => act((s) => takeLoan(s, kind, amount, months))} hint="Krediyi hemen kasana yatırır" />
          <ErrorLine error={error} />
        </Card>
      </Col>
      <Col>
        <SectionTitle>Açık krediler</SectionTitle>
        {g.bank.loans.length === 0 ? <Empty>Açık kredin yok.</Empty> : null}
        {g.bank.loans.map((l) => {
          const due = Math.round(l.principal * 1.01);
          return (
            <Card key={l.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s }}>
                <T v="title" style={{ fontSize: 13 }}>
                  {kindName[l.kind]}
                </T>
                <T v="small">
                  {l.monthsLeft} ay kaldı · {pct(l.rate, 2)}
                </T>
              </View>
              <Row dense label="Kalan anapara" value={tl(l.principal)} />
              <Row dense label="Aylık taksit" value={tl(l.payment)} />
              <Button size="s" kind="secondary" label={`Erken kapat · ${tl(due)}`} disabled={g.cash < due} onPress={() => act((s) => repayLoan(s, l.id))} hint="Kalan anaparayı %1 ücretle öder, kredi notun yükselir" />
            </Card>
          );
        })}
        <Note>Taksitler ay sonunda kasadan düşer. Erken kapatma %1 ücretlidir ama kredi notunu yükseltir.</Note>
        <Note>Ay sonunda kasa eksideyse bankanın KMH faizi işler (aylık {pct(BANK.kmh, 0)}) ve kredi notun düşer.</Note>
      </Col>
    </Columns>
  );
}
