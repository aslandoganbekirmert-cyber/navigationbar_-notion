import { useState } from 'react';
import { View } from 'react-native';

import { DEPARTMENTS, FAIRS, UNION } from '@/game/data/company';
import { COUNTRIES } from '@/game/data/countries';
import { DAY, MONTH_NAMES, YEAR_DAYS, activeFair, attendFair, closeDepartment, fairFee, hireDepartment, joinUnion, level, px, salaryMul, trainStaff, trainingCost, unionFee } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Bar, Button, Card, ErrorLine, Pill, Row, SectionTitle, T, useAction } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

import { Col, Columns, Note, num } from './layout';

// ---------- departmanlar ----------

export function Departmanlar() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [confirm, setConfirm] = useState<string | null>(null);
  const lv = level(g);
  return (
    <Col>
      <ErrorLine error={error} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        {DEPARTMENTS.map((d) => {
          const has = g.departments.includes(d.id);
          const cost = px(g, d.cost);
          const salary = px(g, d.salary * salaryMul(g));
          const locked = lv < d.level;
          return (
            <Card key={d.id} style={{ width: '32.5%', flexGrow: 1, borderColor: has ? colors.profit : colors.line }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                <T v="title" style={{ flex: 1, fontSize: 13 }}>
                  {d.name}
                </T>
                {has ? <Pill label="Çalışıyor" color={colors.profit} /> : locked ? <Pill label={`Seviye ${d.level}`} color={colors.warn} /> : null}
              </View>
              <T v="tiny">{d.desc}</T>
              <Row dense label="Kuruluş" value={tl(cost)} />
              <Row dense label="Aylık maaş" value={tl(salary)} />
              {has ? (
                <Button
                  size="s"
                  kind={confirm === d.id ? 'danger' : 'secondary'}
                  label={confirm === d.id ? 'Emin misin? Kapat' : 'Kapat'}
                  hint="Departmanı kapatır; personel memnuniyeti 10 düşer"
                  onPress={() => {
                    if (confirm === d.id) {
                      act((s) => closeDepartment(s, d.id));
                      setConfirm(null);
                    } else setConfirm(d.id);
                  }}
                />
              ) : (
                <Button size="s" label={`Kur · ${tl(cost)}`} disabled={locked || g.cash < cost} onPress={() => act((s) => hireDepartment(s, d.id))} hint={`${d.name} kurar`} />
              )}
            </Card>
          );
        })}
      </View>
      <Note>Kapatılan departman personeli tedirgin eder (memnuniyet −10).</Note>
    </Col>
  );
}

// ---------- personel ----------

export function Personel() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const m = g.staff.morale;
  const color = m < 20 ? colors.warn : m < 50 ? colors.gold : colors.profit;
  const trainedDays = Math.ceil((g.staff.trainedUntil - g.clock) / DAY);
  const cost = trainingCost(g);
  const fee = unionFee(g);
  return (
    <Columns>
      <Col>
        <Card>
          <T v="kicker">PERSONEL MEMNUNİYETİ</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.s }}>
            <T v="bignum" color={color}>
              {Math.round(m)}
            </T>
            <T v="small">/ 100</T>
          </View>
          <Bar value={m / 100} color={color} height={6} />
          <T v="small">{m < 20 ? 'Çok düşük: ekipler rakibe geçebilir.' : m < 50 ? 'Huzursuzluk var. Eğitim ya da dekor iyi gelir.' : 'Ekip memnun.'}</T>
          <Row dense label="Maaş çarpanı" value={`×${num(g.staff.raiseMul, 2)}`} />
          <Row dense label="Eğitim etkisi" value={trainedDays > 0 ? `${trainedDays} gün daha` : 'Yok'} color={trainedDays > 0 ? colors.profit : undefined} />
        </Card>
        <Card>
          <T v="title">Personel eğitimi</T>
          <T v="small">Memnuniyet +25, bir ay boyunca ekip daha verimli çalışır. İnsan kaynakları varsa yarı fiyatına.</T>
          <Button label={`Eğitim ver · ${tl(cost)}`} disabled={g.cash < cost} onPress={() => act(trainStaff)} hint="Personele eğitim verir" />
        </Card>
        <ErrorLine error={error} />
      </Col>
      <Col>
        <Card>
          <T v="kicker">BİRLİK</T>
          <T v="title">{UNION.name}</T>
          <T v="small">{UNION.desc}</T>
          {g.union ? (
            <Pill label="Üyesin" color={colors.profit} />
          ) : (
            <Button label={`Üye ol · ${tl(fee)}`} disabled={g.cash < fee} onPress={() => act(joinUnion)} hint="İhracatçılar Birliği’ne üye olur" />
          )}
        </Card>
      </Col>
    </Columns>
  );
}

// ---------- fuarlar ----------

const dateOf = (day: number) => `${(day % 30) + 1} ${MONTH_NAMES[Math.floor(day / 30)]}`;

export function Fuar() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const yd = Math.floor(g.clock / DAY) % YEAR_DAYS;
  const active = activeFair(g);
  const list = FAIRS.map((f) => {
    const open = yd >= f.day && yd < f.day + f.length;
    const until = open ? 0 : (f.day - yd + YEAR_DAYS) % YEAR_DAYS;
    const last = g.fairs[f.country];
    const attended = last !== undefined && last > g.clock - 30 * DAY;
    const discount = last !== undefined && last > g.clock - 360 * DAY;
    return { f, open, until, attended, discount };
  }).sort((a, b) => a.until - b.until);
  const nextFair = list.find((x) => !x.open);
  const act0 = list.find((x) => x.f.id === active?.id);
  const fee = active ? fairFee(g, active.id) : 0;

  return (
    <Columns>
      <Col flex={1.3}>
        {list.map(({ f, open, until, discount }) => (
          <Card key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, borderColor: open ? colors.gold : colors.line }}>
            <View style={{ flex: 1 }}>
              <T v="title" style={{ fontSize: 13 }}>
                {f.name}
              </T>
              <T v="tiny">
                {COUNTRIES[f.country]?.name} · {dateOf(f.day)} · {f.length} gün · {tl(fairFee(g, f.id))}
              </T>
              {discount ? (
                <T v="tiny" color={colors.profit}>
                  Katıldın: bu ülkede şube −%30
                </T>
              ) : null}
            </View>
            <Pill label={open ? 'Şimdi açık' : `${until} gün sonra`} color={open ? colors.gold : colors.mute} />
          </Card>
        ))}
      </Col>
      <Col>
        <SectionTitle>Açık fuar</SectionTitle>
        {active && act0 ? (
          <Card style={{ borderColor: colors.gold }}>
            <T v="title">{active.name}</T>
            <T v="small">{active.day + active.length - yd} gün daha açık.</T>
            <Row dense label="Katılım ücreti" value={tl(fee)} />
            {g.union ? <T v="tiny" color={colors.profit}>Birlik üyeliği: −%30 uygulandı</T> : null}
            {act0.attended ? (
              <Pill label="Katıldın" color={colors.profit} />
            ) : (
              <Button label={`Fuara katıl · ${tl(fee)}`} disabled={g.cash < fee} onPress={() => act(attendFair)} hint={`${active.name} fuarına katılır`} />
            )}
            <ErrorLine error={error} />
          </Card>
        ) : (
          <Card>
            <T v="small">Şu an açık fuar yok.</T>
            {nextFair ? (
              <T v="small">
                Sıradaki: {nextFair.f.name}, {nextFair.until} gün sonra.
              </T>
            ) : null}
          </Card>
        )}
        <Note>Fuar sana özel teklifler getirir, itibar +1 verir ve o ülkede bir yıl şube açılışını %30 ucuzlatır. Birlik üyeleri fuara %30 ucuz katılır.</Note>
      </Col>
    </Columns>
  );
}
