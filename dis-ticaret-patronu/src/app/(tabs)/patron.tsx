import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { LIFE, type LifeItem } from '@/game/data/life';
import { PROVINCE_BY_ID } from '@/game/data/provinces';
import { DAY, MONTH_DAYS, QUESTS, YEAR_DAYS, buyLife, dayOf, levelProgress, px, renameFirm, reputation, sellLife, yearDay } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import type { GameState } from '@/game/types';
import { useGame } from '@/store/game';
import { Bar, Button, Card, Empty, ErrorLine, Pill, Row, Screen, SectionTitle, Stat, T, Tabs, Toggle, useAction } from '@/ui/kit';
import { colors, font, radius, space } from '@/ui/theme';
import { Fit, LifeArt } from '@/ui/art';

type Section = 'kariyer' | 'lig' | 'yasam' | 'ayarlar';

export default function PatronScreen() {
  const [tab, setTab] = useState<Section>(() => (useGame.getState().wantSettings ? 'ayarlar' : 'kariyer'));
  useEffect(() => {
    useGame.getState().setWantSettings(false);
  }, []);
  return (
    <Screen title="Patron">
      <View style={s.tabs}>
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'kariyer', label: 'Kariyer' },
            { value: 'lig', label: 'Lig' },
            { value: 'yasam', label: 'Yaşam' },
            { value: 'ayarlar', label: 'Ayarlar' },
          ]}
        />
      </View>
      <View style={{ flex: 1 }}>
        {tab === 'kariyer' ? <Career /> : null}
        {tab === 'lig' ? <League /> : null}
        {tab === 'yasam' ? <Life /> : null}
        {tab === 'ayarlar' ? <Settings /> : null}
      </View>
    </Screen>
  );
}

// ---------- Kariyer ----------

function Career() {
  const g = useGame((st) => st.game);
  const { lv, from, to } = levelProgress(g);
  const prog = to ? (g.xp - from) / (to - from) : 1;
  const st = g.stats;
  const doneCount = QUESTS.filter((q) => g.quests.includes(q.id)).length;
  return (
    <View style={s.cols}>
      <ScrollView style={s.col} contentContainerStyle={s.colIn}>
        <Card>
          <View style={s.between}>
            <Stat label="SEVİYE" value={String(lv)} color={colors.gold} />
            <Stat label="İTİBAR" value={`${reputation(g)}/100`} />
          </View>
          <Bar value={prog} height={6} />
          <T v="tiny">{to ? `Deneyim ${g.xp} / ${to} · sonraki seviyeye ${to - g.xp}` : `Deneyim ${g.xp} · en üst seviye`}</T>
          <Bar value={reputation(g) / 100} color={colors.cyan} />
          <T v="tiny">İtibar iyi alıcıları, krediyi ve yeni ofisleri açar.</T>
        </Card>
      </ScrollView>
      <ScrollView style={s.col} contentContainerStyle={s.colIn}>
        <Card>
          <T v="kicker">İSTATİSTİK</T>
          <Row dense label="Teslim edilen sevkiyat" value={String(st.delivered)} />
          <Row dense label="Zamanında" value={String(st.onTime)} color={colors.profit} />
          <Row dense label="Geç kalan" value={String(st.late)} color={st.late ? colors.warn : undefined} />
          <Row dense label="Toplam ihracat" value={tl(st.exportTotal)} />
          <Row dense label="Toplam ithalat" value={tl(st.importTotal)} />
          <Row dense label="Pazarlık satışı" value={String(st.negotiations)} />
          <Row dense label="Toplam kâr" value={signedTl(st.profit)} color={st.profit >= 0 ? colors.profit : colors.warn} />
        </Card>
      </ScrollView>
      <ScrollView style={[s.col, { flex: 1.3 }]} contentContainerStyle={s.colIn}>
        <T v="kicker">
          GÖREVLER · {doneCount}/{QUESTS.length}
        </T>
        {QUESTS.map((q) => {
          const done = g.quests.includes(q.id);
          return (
            <View key={q.id} style={[s.quest, done && { borderColor: colors.profit, opacity: 0.7 }]} accessible accessibilityLabel={`${q.title}. ${q.desc}. Ödül: ${q.reward}. ${done ? 'Tamamlandı' : 'Sürüyor'}`}>
              <View style={{ flex: 1 }}>
                <T v="title" color={done ? colors.profit : colors.ink}>
                  {q.title}
                </T>
                <T v="tiny">{q.desc}</T>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2, maxWidth: '45%' }}>
                {done ? <Pill label="Tamam" color={colors.profit} /> : null}
                <T v="tiny" color={colors.gold} style={{ textAlign: 'right' }}>
                  {q.reward}
                </T>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ---------- Lig ----------

interface LeagueRow {
  name: string;
  province: string;
  value: number;
  me?: boolean;
}

function table(g: GameState, period: 'month' | 'year'): LeagueRow[] {
  const rows: LeagueRow[] = g.rivals.map((r) => ({ name: r.name, province: r.province, value: r[period] }));
  rows.push({ name: g.profile.firm, province: g.profile.province, value: period === 'month' ? g.stats.monthExport : g.stats.yearExport, me: true });
  return rows.sort((a, b) => b.value - a.value);
}

function LeagueTable({ rows }: { rows: LeagueRow[] }) {
  if (rows.length <= 1) return <Empty>Lig henüz başlamadı.</Empty>;
  return (
    <View style={{ gap: 2 }}>
      {rows.map((r, i) => (
        <View key={r.name + i} style={[s.leagueRow, r.me && s.leagueMe]} accessible accessibilityLabel={`${i + 1}. sıra ${r.name}${r.me ? ' (sen)' : ''}, ${tl(r.value)}`}>
          <T v="num" style={{ width: 22 }} color={r.me ? colors.gold : i < 3 ? colors.ink : colors.mute}>
            {i + 1}
          </T>
          <View style={{ flex: 1 }}>
            <T v="small" lines={1} color={r.me ? colors.gold : colors.ink} style={r.me ? { fontFamily: font.bold } : undefined}>
              {r.name}
              {r.me ? ' (sen)' : ''}
            </T>
            <T v="tiny" lines={1}>
              {PROVINCE_BY_ID[r.province]?.name ?? '—'}
            </T>
          </View>
          <T v="num" color={r.me ? colors.gold : colors.ink}>
            {tl(r.value)}
          </T>
        </View>
      ))}
    </View>
  );
}

function League() {
  const g = useGame((st) => st.game);
  const month = table(g, 'month');
  const year = table(g, 'year');
  const monthLeft = MONTH_DAYS - (dayOf(g.clock) % MONTH_DAYS);
  const yearLeft = YEAR_DAYS - yearDay(g.clock);
  const myMonth = month.findIndex((r) => r.me) + 1;
  const myYear = year.findIndex((r) => r.me) + 1;
  return (
    <View style={s.cols}>
      <ScrollView style={s.col} contentContainerStyle={s.colIn}>
        <View style={s.between}>
          <T v="kicker">AYLIK LİG · {myMonth}. SIRADASIN</T>
          <T v="tiny">{monthLeft} gün kaldı</T>
        </View>
        <LeagueTable rows={month} />
        <T v="tiny">Ay sonunda ilk 3’e girersen itibar kazanırsın.</T>
      </ScrollView>
      <ScrollView style={s.col} contentContainerStyle={s.colIn}>
        <View style={s.between}>
          <T v="kicker">YILLIK LİG · {myYear}. SIRADASIN</T>
          <T v="tiny">{yearLeft} gün kaldı</T>
        </View>
        <LeagueTable rows={year} />
      </ScrollView>
      <ScrollView style={[s.col, { flex: 0.85 }]} contentContainerStyle={s.colIn}>
        <Card>
          <T v="title" color={colors.gold}>
            İhracat şampiyonluğu
          </T>
          <T v="small">Yıl sonunda yıllık ihracatı en yüksek firma Türkiye şampiyonu olur: büyük para ödülü ve itibar. İlinde birinci olursan il şampiyonluğu kazanırsın.</T>
        </Card>
        <T v="kicker">ÖDÜLLERİN</T>
        {g.awards.length ? (
          [...g.awards].reverse().map((a, i) => (
            <View key={a + i} style={s.award}>
              <T v="small" color={colors.ink}>
                {a}
              </T>
            </View>
          ))
        ) : (
          <Empty>Henüz ödül yok. Ligde ilk 3’e gir.</Empty>
        )}
      </ScrollView>
    </View>
  );
}

// ---------- Yaşam ----------

function Life() {
  const g = useGame((st) => st.game);
  const { act, error } = useAction();
  const cars = LIFE.filter((x) => x.kind === 'araba');
  const homes = LIFE.filter((x) => x.kind === 'konut');
  const owned = LIFE.filter((x) => g.life.includes(x.id));
  const rent = owned.reduce((a, x) => a + (x.income ? px(g, x.income) : 0), 0);
  const item = (it: LifeItem) => <LifeCard key={it.id} it={it} g={g} act={act} />;
  return (
    <View style={{ flex: 1 }}>
      <View style={s.lifeHead}>
        <T v="small">
          {owned.length} eşya · itibar +{owned.reduce((a, x) => a + x.rep, 0)}
          {rent ? ` · aylık kira geliri ${tl(rent)}` : ''}
        </T>
        <ErrorLine error={error} />
      </View>
      <View style={s.cols}>
        <ScrollView style={[s.col, { flex: 1.4 }]} contentContainerStyle={s.colIn}>
          <SectionTitle>Arabalar</SectionTitle>
          <View style={s.grid}>{cars.map(item)}</View>
        </ScrollView>
        <ScrollView style={s.col} contentContainerStyle={s.colIn}>
          <SectionTitle>Konutlar</SectionTitle>
          {homes.map(item)}
          <T v="tiny">Arabayı satarken %80’ini, konutu satarken %105’ini geri alırsın.</T>
        </ScrollView>
      </View>
    </View>
  );
}

function LifeCard({ it, g, act }: { it: LifeItem; g: GameState; act: ReturnType<typeof useAction>['act'] }) {
  const own = g.life.includes(it.id);
  const price = px(g, it.price);
  const back = Math.round(price * (it.kind === 'konut' ? 1.05 : 0.8));
  const quest = it.reward ? QUESTS.find((q) => q.id === it.reward) : undefined;
  return (
    <Card style={[s.lifeCard, own && { borderColor: colors.gold }]}>
      <Fit aspect={2.4} max={320}>{(w) => <LifeArt itemId={it.id} width={w} />}</Fit>
      <View style={s.between}>
        <T v="title" style={{ flex: 1 }}>
          {it.name}
        </T>
        {own ? <Pill label="Senin" color={colors.gold} /> : null}
      </View>
      <T v="tiny">{it.effect}</T>
      <T v="tiny" color={colors.cyan}>
        İtibar +{it.rep}
        {it.income ? ` · kira ${tl(px(g, it.income))}/ay` : ''}
      </T>
      {it.reward ? (
        <T v="small" color={colors.gold}>
          {own ? 'Ödül kazanıldı.' : `Satın alınamaz. Kazanmak için: ${quest?.desc ?? 'görevi tamamla.'}`}
        </T>
      ) : own ? (
        <Button size="s" kind="secondary" label={`Sat · ${tl(back)}`} onPress={() => act((x) => sellLife(x, it.id))} hint={`${it.name} satılır`} />
      ) : (
        <Button size="s" label={`Al · ${tl(price)}`} disabled={g.cash < price} onPress={() => act((x) => buyLife(x, it.id))} hint={`${it.name} satın alınır`} />
      )}
    </Card>
  );
}

// ---------- Ayarlar ----------

const HELP = [
  `Zaman: 1× hızda 1 oyun günü = ${(DAY / 60_000).toLocaleString('tr')} gerçek dakika.`,
  'Hız düğmeleri sağ altta: II (dur), 1×, 2×, 4×.',
  'Piyasadaki teklifler 15 oyun günü geçerli.',
  'Gümrükte takılan mal için karar vermezsen 1 gün sonra kendiliğinden beklemeye alınır.',
  'Uygulama kapalıyken en fazla 1 saatlik ilerleme sayılır.',
  'Mühür: görev, seviye, unvan, lig ve günlük girişle kazanılır; sevkiyat hızlandırma ve ek yuva için harcanır.',
  'Mal al, sevkiyat seç, teslim et: kâr ve deneyim kazan. Seviye ve itibar yeni yolları açar.',
];

function Settings() {
  const settings = useGame((st) => st.settings);
  const setSetting = useGame((st) => st.setSetting);
  const reset = useGame((st) => st.reset);
  const firm = useGame((st) => st.game.profile.firm);
  const { act, error } = useAction();
  const [name, setName] = useState(firm);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const version = Constants.expoConfig?.version ?? '—';
  const trimmed = name.trim();

  const save = () => {
    if (!act((g) => renameFirm(g, trimmed))) setSaved(true);
  };

  return (
    <View style={s.cols}>
      <ScrollView style={s.col} contentContainerStyle={s.colIn} keyboardShouldPersistTaps="handled">
        <Card>
          <T v="kicker">SES VE TİTREŞİM</T>
          <Toggle label="Ses" value={settings.sound} onChange={(v) => setSetting('sound', v)} />
          <Toggle label="Titreşim" value={settings.haptics} onChange={(v) => setSetting('haptics', v)} note="Önemli olaylarda kısa titreşim" />
        </Card>
        <Card>
          <T v="kicker">FİRMA ADI</T>
          <TextInput
            value={name}
            onChangeText={(v) => {
              setName(v);
              setSaved(false);
            }}
            maxLength={28}
            style={s.input}
            placeholderTextColor={colors.mute}
            placeholder="Firma adı"
            accessibilityLabel="Firma adı"
            autoCorrect={false}
          />
          <Button size="s" label={saved ? 'Kaydedildi' : 'Adı değiştir'} disabled={!trimmed || trimmed === firm} onPress={save} />
          <ErrorLine error={error} />
        </Card>
      </ScrollView>
      <ScrollView style={[s.col, { flex: 1.3 }]} contentContainerStyle={s.colIn}>
        <Card>
          <T v="kicker">NASIL OYNANIR</T>
          {HELP.map((h) => (
            <View key={h} style={{ flexDirection: 'row', gap: space.s }}>
              <T v="small" color={colors.gold}>
                •
              </T>
              <T v="small" color={colors.ink} style={{ flex: 1 }}>
                {h}
              </T>
            </View>
          ))}
        </Card>
      </ScrollView>
      <ScrollView style={s.col} contentContainerStyle={s.colIn}>
        <Card>
          <T v="kicker">UYGULAMA</T>
          <Row dense label="Sürüm" value={version} />
          <Button size="s" kind="secondary" label="Gizlilik politikası" onPress={() => router.push('/gizlilik')} />
        </Card>
        <Card style={{ borderColor: confirm ? colors.warn : colors.line }}>
          <T v="kicker" color={colors.warn}>
            KAYDI SIFIRLA
          </T>
          <T v="tiny">Tüm ilerleme silinir ve yeni firma kurarsın. Geri alınamaz.</T>
          {confirm ? (
            <>
              <Button size="s" kind="danger" label="Evet, her şeyi sil" onPress={reset} hint="Kaydı kalıcı olarak siler" />
              <Button size="s" kind="ghost" label="Vazgeç" onPress={() => setConfirm(false)} />
            </>
          ) : (
            <Button size="s" kind="secondary" label="Kaydı sıfırla" onPress={() => setConfirm(true)} />
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tabs: { paddingVertical: space.xs },
  cols: { flex: 1, flexDirection: 'row', gap: space.s },
  col: { flex: 1 },
  colIn: { gap: space.s, paddingBottom: space.l },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.s },
  quest: {
    flexDirection: 'row',
    gap: space.s,
    padding: space.s,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  leagueRow: { flexDirection: 'row', alignItems: 'center', gap: space.s, paddingHorizontal: space.s, paddingVertical: 3, borderRadius: radius.s },
  leagueMe: { backgroundColor: 'rgba(226,182,92,0.14)', borderWidth: 1, borderColor: colors.gold },
  award: { padding: space.s, borderLeftWidth: 2, borderLeftColor: colors.gold, backgroundColor: colors.card, borderRadius: radius.s },
  lifeHead: { paddingBottom: space.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  lifeCard: { flexBasis: '47%', flexGrow: 1 },
  input: {
    minHeight: 40,
    borderWidth: 1,
    borderColor: colors.edge,
    borderRadius: radius.s,
    paddingHorizontal: space.m,
    color: colors.ink,
    backgroundColor: colors.panel,
    fontFamily: font.semi,
    fontSize: 15,
  },
});
