import { useState } from 'react';
import { View } from 'react-native';

import { BRANCHES } from '@/game/data/company';
import { COUNTRIES } from '@/game/data/countries';
import { CITY_CLASS, PROVINCES } from '@/game/data/provinces';
import { DAY, branchPrice, level, openBranch, openCityOffice, px, reputation, salaryMul } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, Card, ErrorLine, Pill, Row, T, Toggle, useAction } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

import { Col, Columns, Note, PickRow, Req } from './layout';

// ---------- şehir ofisleri ----------

export function Sehirler() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const list = PROVINCES.filter((p) => p.id !== g.profile.province);
  const [sel, setSel] = useState(list[0]?.id);
  const p = list.find((x) => x.id === sel) ?? list[0];
  const lv = level(g);
  const rep = reputation(g);

  return (
    <Columns>
      <Col>
        <Note>Şehir ofisi o ilden çıkan rotaları açar, yerel kontratlar getirir ve +1 sefer yuvası verir.</Note>
        {list.map((x) => {
          const open = g.cityOffices.includes(x.id);
          return (
            <PickRow key={x.id} selected={x.id === p?.id} onPress={() => setSel(x.id)} label={`${x.name}, ${CITY_CLASS[x.cls].name}${open ? ', açık' : ''}`}>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 13 }}>
                  {x.name}
                </T>
                <T v="tiny" lines={1}>
                  {x.specialty}
                </T>
              </View>
              <Pill label={x.cls} color={colors.cyan} />
              {open ? <Pill label="Açık" color={colors.profit} /> : null}
            </PickRow>
          );
        })}
      </Col>
      {p ? <CityDetail key={p.id} id={p.id} lv={lv} rep={rep} act={act} error={error} /> : null}
    </Columns>
  );
}

function CityDetail({ id, lv, rep, act, error }: { id: string; lv: number; rep: number; act: ReturnType<typeof useAction>['act']; error: string | null }) {
  const g = useGame((s) => s.game);
  const p = PROVINCES.find((x) => x.id === id)!;
  const cls = CITY_CLASS[p.cls];
  const open = g.cityOffices.includes(p.id);
  const cost = px(g, cls.open);
  const monthly = px(g, cls.rent * (p.mods.rent ?? 1) + cls.manager * salaryMul(g));
  const okLv = lv >= cls.level;
  const okRep = rep >= cls.rep;
  const okCash = g.cash >= cost;
  return (
    <Col flex={1.4}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
          <T v="h1" style={{ flex: 1 }}>
            {p.name}
          </T>
          <Pill label={`${p.cls} · ${cls.name}`} color={colors.cyan} />
        </View>
        <T v="small">{p.gate}</T>
        <Row dense label="Uzmanlık" value={p.specialty} />
        <Row dense label="Teşvik bölgesi" value={`${p.incentive}. bölge`} />
        <T v="small" color={colors.profit}>
          + {p.plus}
        </T>
        <T v="small" color={colors.warn}>
          − {p.minus}
        </T>
      </Card>
      <Card>
        {open ? (
          <>
            <T v="title" color={colors.profit}>
              Ofis açık
            </T>
            <T v="small">Bu ilin rotaları ve yerel kontratları piyasada.</T>
            <Row dense label="Aylık kira ve bölge müdürü" value={tl(monthly)} />
          </>
        ) : (
          <>
            <Req label="Seviye" have={String(lv)} need={String(cls.level)} ok={okLv} />
            <Req label="İtibar" have={String(rep)} need={String(cls.rep)} ok={okRep} />
            <Req label="Açılış bedeli" have={tl(g.cash)} need={tl(cost)} ok={okCash} />
            <Row dense label="Aylık kira ve bölge müdürü" value={tl(monthly)} />
            <T v="tiny">Her şehir ofisi merkezin kira ve maaş giderini %8 artırır.</T>
            <Button label={`Ofis aç · ${tl(cost)}`} disabled={!okLv || !okRep || !okCash} onPress={() => act((s) => openCityOffice(s, p.id))} hint={`${p.name} ilinde şehir ofisi açar`} />
          </>
        )}
        <ErrorLine error={error} />
      </Card>
    </Col>
  );
}

// ---------- yurt dışı şubeler ----------

export function Subeler() {
  const g = useGame((s) => s.game);
  const { act, error } = useAction();
  const [sel, setSel] = useState(BRANCHES[0].id);
  const [partner, setPartner] = useState(false);
  const b = BRANCHES.find((x) => x.id === sel) ?? BRANCHES[0];
  const lv = level(g);
  const br = g.branches[b.id];
  const { price, days, notes } = branchPrice(g, b.id, partner);
  const okLv = lv >= b.level;
  const okCash = g.cash >= price;

  const status = (id: string) => {
    const x = g.branches[id];
    if (!x) return null;
    if (x.readyAt > g.clock) return { label: `Kuruluyor · ${Math.ceil((x.readyAt - g.clock) / DAY)} gün`, color: colors.gold };
    return { label: 'Açık', color: colors.profit };
  };

  return (
    <Columns>
      <Col>
        <Note>Şuben olmayan ülkede yerel aracı her satıştan %10 komisyon alır. Şube bu payı sana bırakır.</Note>
        {BRANCHES.map((x) => {
          const st = status(x.id);
          return (
            <PickRow key={x.id} selected={x.id === b.id} onPress={() => setSel(x.id)} label={`${x.name}${st ? ', ' + st.label : ''}`}>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 13 }}>
                  {x.name}
                </T>
                <T v="tiny">Seviye {x.level}</T>
              </View>
              {st ? <Pill label={st.label} color={st.color} /> : null}
            </PickRow>
          );
        })}
      </Col>
      <Col flex={1.4}>
        <Card>
          <T v="h1">{b.name}</T>
          <T v="small">{COUNTRIES[b.country]?.name}</T>
          <T v="small" color={colors.profit}>
            + {b.plus}
          </T>
          <T v="small" color={colors.warn}>
            − {b.risk}
          </T>
          <Row dense label="Aylık kira" value={tl(px(g, b.rent))} />
        </Card>
        <Card>
          {br ? (
            <>
              <T v="title" color={br.readyAt > g.clock ? colors.gold : colors.profit}>
                {br.readyAt > g.clock ? `Kuruluyor: ${Math.ceil((br.readyAt - g.clock) / DAY)} gün sonra açılacak` : 'Şube açık'}
              </T>
              <Row dense label="Ortaklık" value={br.partner ? 'Yerel ortaklı (kârın %30’u ortağın)' : 'Tamamı senin'} />
              {br.distributorUntil && br.distributorUntil > g.clock ? <Row dense label="Distribütörlük" value={`${Math.ceil((br.distributorUntil - g.clock) / DAY)} gün kaldı`} color={colors.profit} /> : null}
            </>
          ) : (
            <>
              <Toggle label="Yerel ortakla aç" note="Yarı fiyat; ama bu şubenin kârının %30’u ortağın olur." value={partner} onChange={setPartner} />
              <Req label="Seviye" have={String(lv)} need={String(b.level)} ok={okLv} />
              <Req label="Kuruluş bedeli" have={tl(g.cash)} need={tl(price)} ok={okCash} />
              <Row dense label="Kuruluş süresi" value={`${days} gün`} />
              {notes.map((n) => (
                <T key={n} v="tiny" color={colors.cyan}>
                  • {n}
                </T>
              ))}
              <T v="tiny">İpucu: o ülkenin fuarına katılmak bir yıl boyunca %30 indirim sağlar; 10 sefer sonrası kuruluş 15 güne iner.</T>
              <Button label={`Şube aç · ${tl(price)}`} disabled={!okLv || !okCash} onPress={() => act((s) => openBranch(s, b.id, partner))} hint={`${b.name} şubesini kurmaya başlar`} />
            </>
          )}
          <ErrorLine error={error} />
        </Card>
      </Col>
    </Columns>
  );
}
