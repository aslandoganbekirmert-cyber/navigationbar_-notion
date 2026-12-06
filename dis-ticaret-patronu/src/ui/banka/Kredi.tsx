import { useState } from 'react';
import { View } from 'react-native';

import { BANK } from '@/game/data/market';
import { creditLimit, loanRate, repayLoan, takeLoan } from '@/game/engine';
import { tl } from '@/game/format';
import type { Loan } from '@/game/types';
import { useGame } from '@/store/game';
import { Button, Card, Empty, ErrorLine, Row, SectionTitle, Segmented, T, useAction } from '@/ui/kit';
import { Col, Columns, Note, pct } from '@/ui/ofis/layout';
import { colors, space } from '@/ui/theme';

type Kind = 'ticari' | 'ihracat';

const kindName: Record<Loan['kind'], string> = { ticari: 'Ticari kredi', ihracat: 'İhracat kredisi', kmh: 'KMH' };

export function Kredi() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [kind, setKind] = useState<Kind>('ihracat');
  const [share, setShare] = useState(0.5);
  const [months, setMonths] = useState(12);
  const r = loanRate(g, kind);
  const limit = creditLimit(g, kind);
  const amount = Math.floor((limit * share) / 1000) * 1000;
  const payment = amount > 0 ? (amount * r) / (1 - Math.pow(1 + r, -months)) : 0;

  return (
    <Columns>
      <Col>
        <Segmented
          options={[
            { value: 'ihracat', label: 'İhracat kredisi' },
            { value: 'ticari', label: 'Ticari kredi' },
          ]}
          value={kind}
          onChange={setKind}
        />
        <Card>
          <Row dense label="Aylık faiz" value={pct(r, 2)} />
          <Row dense label="Kullanılabilir limit" value={tl(limit)} color={limit > 0 ? colors.ink : colors.warn} />
          <T v="tiny">{kind === 'ihracat' ? 'Daha ucuz. Limit, bu yılki ihracatının yarısı kadar.' : 'Limit; itibar, seviye, varlık ve kredi notuna bağlı.'}</T>
          <T v="kicker">TUTAR</T>
          <Segmented
            options={[
              { value: 0.25, label: '%25' },
              { value: 0.5, label: '%50' },
              { value: 1, label: '%100' },
            ]}
            value={share}
            onChange={setShare}
          />
          <T v="kicker">VADE</T>
          <Segmented
            options={[
              { value: 6, label: '6 ay' },
              { value: 12, label: '12 ay' },
              { value: 24, label: '24 ay' },
            ]}
            value={months}
            onChange={setMonths}
          />
          <Row label="Çekilecek tutar" value={tl(amount)} />
          <Row label="Aylık taksit" value={tl(payment)} color={colors.gold} />
          <Row dense label="Toplam geri ödeme" value={tl(payment * months)} />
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
