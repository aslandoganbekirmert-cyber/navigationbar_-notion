import { View } from 'react-native';

import type { Quote } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import type { Offer } from '@/game/types';
import { Row, T } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

import { daysText } from './util';

/** Teklifin maliyet/gelir dökümü. Sıfır kalemler gizlenir. */
export function QuoteView({ q, offer, showNotes = true }: { q: Quote; offer: Offer; showNotes?: boolean }) {
  const minus = (n: number) => (n ? `−${tl(n)}` : tl(0));
  const exp = offer.direction === 'ihracat';
  return (
    <View style={{ gap: 3 }}>
      <Row dense label="Mal bedeli" value={tl(q.goods)} />
      <Row dense label="Navlun" value={tl(q.freight)} />
      {q.docs ? <Row dense label="Belgeler" value={tl(q.docs)} /> : null}
      {q.insurance ? <Row dense label="Sigorta" value={tl(q.insurance)} /> : null}
      {q.bankFee ? <Row dense label="Banka masrafı" value={tl(q.bankFee)} /> : null}
      {q.hedgeFee ? <Row dense label="Kur sabitleme" value={tl(q.hedgeFee)} /> : null}
      <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 2 }} />
      <Row dense label="Şimdi ödenecek" value={tl(q.total)} color={colors.gold} />
      {q.emptyReturn ? <Row dense label="Boş konteyner dönüşü" value={tl(q.emptyReturn)} /> : null}
      <Row dense label={exp ? 'Beklenen gelir' : 'Depo değeri'} value={tl(q.income)} />
      {q.commission ? <Row dense label="Aracı komisyonu (gelirden düşüldü)" value={minus(q.commission)} /> : null}
      {q.duty ? <Row dense label="Gümrük vergisi (varışta)" value={minus(q.duty)} /> : null}
      {offer.bonus ? <Row dense label="Zamanında teslim primi" value={signedTl(offer.bonus)} color={colors.cyan} /> : null}
      <Row dense label="Süre" value={daysText(q.days)} />
      <Row dense label="Gümrükte takılma riski" value={`%${Math.round(q.customsChance * 100)}`} color={q.customsChance > 0.3 ? colors.warn : undefined} />
      <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 2 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T v="kicker">BEKLENEN KÂR</T>
        <T v="bignum" color={q.profit >= 0 ? colors.profit : colors.warn}>
          {signedTl(q.profit)}
        </T>
      </View>
      {showNotes && q.notes.length ? (
        <View style={{ gap: 2, marginTop: space.xs }}>
          {q.notes.map((n) => (
            <T key={n} v="tiny">
              • {n}
            </T>
          ))}
        </View>
      ) : null}
    </View>
  );
}
