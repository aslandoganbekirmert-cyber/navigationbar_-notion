import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { dateText, defaultOptions, level, progress, quote, slots } from '@/game/engine';
import { signedTl, tl } from '@/game/format';
import { useGame } from '@/store/game';
import { todayKey } from '@/store/today';
import { DecisionCard } from '@/ui/Decisions';
import { NextGoal } from '@/ui/Goal';
import { ModeIcon } from '@/ui/icons';
import { Bar, Button, T } from '@/ui/kit';
import { MuhurAmount } from '@/ui/muhur/Muhur';
import { Headline, NewsTicker } from '@/ui/NewsTicker';
import { ShipmentCard, statusText } from '@/ui/ShipmentCard';
import { colors, font, modeColor, radius, space } from '@/ui/theme';
import { Toast } from '@/ui/Toast';
import { WorldMap } from '@/ui/WorldMap';

const HUD_H = 44;
const GAP = 8;

// ---------- yüzen panel ----------

function Panel({ title, right, open, onToggle, side, width, children, badge }: { title: string; right?: ReactNode; open: boolean; onToggle: () => void; side: 'left' | 'right'; width: number; children: ReactNode; badge?: number }) {
  if (!open) {
    return (
      <Pressable onPress={onToggle} style={[s.tab, side === 'left' ? { alignSelf: 'flex-start' } : { alignSelf: 'flex-end' }]} accessibilityRole="button" accessibilityLabel={`${title} panelini aç`}>
        <Text style={s.tabArrow}>{side === 'left' ? '›' : '‹'}</Text>
        {badge ? (
          <View style={s.tabBadge}>
            <Text style={s.tabBadgeText}>{badge}</Text>
          </View>
        ) : null}
      </Pressable>
    );
  }
  return (
    <View style={[s.panel, { width }]}>
      <View style={s.panelHead}>
        <Text style={s.panelTitle} numberOfLines={1}>
          {title}
        </Text>
        {right}
        <Pressable onPress={onToggle} hitSlop={8} style={s.collapse} accessibilityRole="button" accessibilityLabel={`${title} panelini kapat`}>
          <Text style={s.collapseText}>{side === 'left' ? '‹' : '›'}</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}

// ---------- üst şerit ----------

function Hud() {
  const g = useGame((s) => s.game);
  return (
    <View style={s.hud} pointerEvents="box-none">
      <Pressable style={s.chip} onPress={() => router.push('/patron')} accessibilityRole="button" accessibilityLabel={`${g.profile.firm}, seviye ${level(g)}`}>
        <View style={[s.lv, { borderColor: g.profile.color }]}>
          <Text style={[s.lvText, { color: g.profile.color }]}>{level(g)}</Text>
        </View>
        <View style={{ maxWidth: 150 }}>
          <Text style={[s.firm, { color: g.profile.color }]} numberOfLines={1}>
            {g.profile.firm}
          </Text>
          <Text style={s.date} numberOfLines={1}>
            {dateText(g.clock)}
          </Text>
        </View>
      </Pressable>
      <NewsTicker style={{ flex: 1 }} />
      <Pressable style={[s.chip, { paddingHorizontal: 10 }]} onPress={() => router.push('/muhur')} accessibilityRole="button" accessibilityLabel={`${g.muhur} Mühür`}>
        <MuhurAmount n={g.muhur} size={18} />
        {g.daily.key !== todayKey() ? <View style={s.dot} /> : null}
      </Pressable>
      <Pressable style={[s.chip, { paddingHorizontal: 12 }]} onPress={() => router.push('/banka')} accessibilityRole="button" accessibilityLabel={`Nakit ${tl(g.cash)}`}>
        <Text style={[s.cash, g.cash < 0 && { color: colors.warn }]}>{tl(g.cash)}</Text>
      </Pressable>
    </View>
  );
}

// ---------- sevkiyatlar ----------

function Shipments() {
  const shipments = useGame((s) => s.game.shipments);
  const clock = useGame((s) => s.game.clock);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);
  if (shipments.length === 0) {
    return (
      <View style={{ padding: space.m, gap: space.s }}>
        <T v="small" color={colors.ink}>
          Yolda sefer yok.
        </T>
        <T v="small">Piyasadan bir teklif seç; malın haritada yola çıkar.</T>
        <Button size="s" label="Piyasaya git" onPress={() => router.push('/piyasa')} />
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={{ padding: 6, gap: 6 }}>
      {shipments.map((sh) => {
        const route = ROUTE_BY_ID[sh.routeId];
        const c = modeColor[route.mode];
        const alert = sh.customs?.status === 'aktif';
        const on = sh.id === selectedId;
        return (
          <Pressable
            key={sh.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${PRODUCTS[sh.productId].name}, ${statusText(sh, clock)}`}
            onPress={() => select(on ? undefined : sh.id)}
            style={[s.ship, on && { borderColor: c, backgroundColor: 'rgba(255,255,255,0.07)' }, alert && { borderColor: colors.warn }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[s.shipIcon, { backgroundColor: c }]}>
                <ModeIcon mode={route.mode} size={15} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 14 }} lines={1}>
                  {PRODUCTS[sh.productId].name}
                </T>
                <T v="tiny" lines={1}>
                  {CITIES[route.from].name} → {CITIES[route.to].name}
                </T>
              </View>
            </View>
            <Bar value={progress(sh, clock)} color={alert ? colors.warn : c} height={4} />
            <T v="tiny" color={alert ? colors.warn : colors.ink} lines={1}>
              {statusText(sh, clock)}
            </T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// ---------- fırsatlar ----------

function BestOffers() {
  const g = useGame((s) => s.game);
  const ranked = g.offers
    .map((o) => ({ o, profit: quote(g, o, defaultOptions(o)).profit }))
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 3);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <T v="kicker" style={{ flex: 1 }}>
          GÜNÜN FIRSATLARI
        </T>
        <T v="kicker" color={colors.gold}>
          {g.offers.length} TEKLİF
        </T>
      </View>
      {ranked.length === 0 && <T v="small">Yeni teklifler bekleniyor.</T>}
      {ranked.map(({ o, profit }) => {
        const route = ROUTE_BY_ID[o.routeId];
        const imp = o.direction === 'ithalat';
        return (
          <Pressable
            key={o.id}
            onPress={() => router.push({ pathname: '/siparis/[id]', params: { id: o.id } })}
            accessibilityRole="button"
            accessibilityLabel={`${PRODUCTS[o.productId].name}, ${o.direction}, kâr ${tl(profit)}. İncele.`}
            style={({ pressed }) => [s.offer, pressed && { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <ModeIcon mode={route.mode} size={15} color={modeColor[route.mode]} />
              <T v="title" style={{ flex: 1, fontSize: 14 }} lines={1}>
                {PRODUCTS[o.productId].name}
              </T>
              <View style={[s.dir, { borderColor: imp ? colors.cyan : colors.gold }]}>
                <Text style={[s.dirText, { color: imp ? colors.cyan : colors.gold }]}>{imp ? 'İTHALAT' : 'İHRACAT'}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <T v="tiny" lines={1} style={{ flex: 1 }}>
                {CITIES[route.from].name} → {CITIES[route.to].name} · {MODES[route.mode].name}
              </T>
              <T v="num" color={profit >= 0 ? colors.profit : colors.warn}>
                {signedTl(profit)}
              </T>
            </View>
          </Pressable>
        );
      })}
      <Button size="s" kind="ghost" label="Tüm teklifler ›" onPress={() => router.push('/piyasa')} />
    </View>
  );
}

// ---------- ekran ----------

export default function CommandRoom() {
  const shipments = useGame((s) => s.game.shipments);
  const decisions = useGame((s) => s.game.decisions);
  const selectedId = useGame((s) => s.selectedId);
  const nSlots = useGame((s) => slots(s.game));
  const selected = shipments.find((s) => s.id === selectedId) ?? shipments.find((s) => s.customs?.status === 'aktif');
  const { width } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const leftW = Math.round(Math.min(260, Math.max(190, width * 0.22)));
  const rightW = Math.round(Math.min(300, Math.max(220, width * 0.26)));
  const padL = Math.max(safe.left, GAP);
  const padR = Math.max(safe.right, GAP);
  const insets = {
    top: safe.top + GAP + HUD_H + GAP,
    left: padL + (leftOpen ? leftW + GAP : 44),
    right: padR + (rightOpen ? rightW + GAP : 44),
    bottom: GAP,
  };
  const alerts = decisions.length + shipments.filter((x) => x.customs?.status === 'aktif').length;

  return (
    <View style={s.root}>
      <WorldMap style={StyleSheet.absoluteFill} initialRegion="avrupa" topInset={insets.top} />
      <View style={[StyleSheet.absoluteFill, { paddingTop: safe.top + GAP, paddingLeft: padL, paddingRight: padR, paddingBottom: GAP, gap: GAP }]} pointerEvents="box-none">
        <Hud />
        <View style={s.body} pointerEvents="box-none">
          <Panel
            title="SEVKİYATLAR"
            side="left"
            width={leftW}
            open={leftOpen}
            onToggle={() => setLeftOpen((x) => !x)}
            badge={shipments.length || undefined}
            right={
              <Text style={[s.slots, shipments.length >= nSlots && { color: colors.warn }]}>
                {shipments.length}/{nSlots}
              </Text>
            }>
            <Shipments />
          </Panel>
          <Panel title={alerts ? 'KARAR BEKLİYOR' : 'PATRON MASASI'} side="right" width={rightW} open={rightOpen} onToggle={() => setRightOpen((x) => !x)} badge={alerts || undefined}>
            <ScrollView contentContainerStyle={{ padding: 6, gap: 8 }}>
              {decisions.map((d) => (
                <DecisionCard key={d.id} d={d} />
              ))}
              {selected && <ShipmentCard shipment={selected} dense />}
              <NextGoal />
              <BestOffers />
            </ScrollView>
          </Panel>
        </View>
      </View>
      <Headline />
      <Toast />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hud: { height: HUD_H, flexDirection: 'row', alignItems: 'center', gap: GAP },
  chip: { height: HUD_H, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderRadius: radius.m, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(8,15,27,0.92)' },
  lv: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  lvText: { fontFamily: font.displayX, fontSize: 14 },
  firm: { fontFamily: font.display, fontSize: 15 },
  date: { fontFamily: font.semi, fontSize: 11, color: colors.mute },
  cash: { fontFamily: font.displayX, fontSize: 20, color: colors.ink, fontVariant: ['tabular-nums'] },
  dot: { position: 'absolute', top: 4, right: 4, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.warn },
  body: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
  panel: { backgroundColor: 'rgba(8,15,27,0.93)', borderWidth: 1, borderColor: colors.edge, borderRadius: radius.m, overflow: 'hidden' },
  panelHead: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: space.m, borderBottomWidth: 1, borderBottomColor: colors.line },
  panelTitle: { flex: 1, fontFamily: font.bold, fontSize: 12, letterSpacing: 1.4, color: colors.mute },
  collapse: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
  collapseText: { fontFamily: font.bold, fontSize: 22, color: colors.ink, marginTop: -2 },
  slots: { fontFamily: font.bold, fontSize: 12, color: colors.cyan },
  tab: { width: 40, paddingVertical: space.m, alignItems: 'center', gap: 6, borderRadius: radius.m, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(8,15,27,0.93)' },
  tabArrow: { fontFamily: font.bold, fontSize: 20, color: colors.gold },
  tabBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.warn, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabBadgeText: { fontFamily: font.bold, fontSize: 11, color: colors.bg },
  ship: { gap: 5, padding: 8, borderRadius: radius.m, borderWidth: 1, borderColor: colors.line, backgroundColor: 'rgba(255,255,255,0.03)' },
  shipIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  offer: { gap: 4, padding: 8, borderRadius: radius.m, borderWidth: 1, borderColor: colors.line, backgroundColor: 'rgba(255,255,255,0.03)' },
  dir: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 1 },
  dirText: { fontFamily: font.bold, fontSize: 9, letterSpacing: 0.8 },
});
