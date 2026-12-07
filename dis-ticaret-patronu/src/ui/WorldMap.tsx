import { memo, useCallback, type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { PRODUCTS } from '@/game/data/products';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { BORDERS, LAND, TURKEY } from '@/game/data/world';
import { activeEvents, availableRoutes, officeCities, progress, remainingHours } from '@/game/engine';
import { duration } from '@/game/format';
import { pathD, pointAt, project, projectPath, type ProjectedPath } from '@/game/geo';
import type { EventKind, LonLat } from '@/game/types';
import { useGame } from '@/store/game';

import { ModeGlyph } from './icons';
import { useMapGestures } from './map/gestures';
import { clampView, lerpView, MAX_W, MIN_W, quantize, zoomAt, type View as MapView } from './map/viewport';
import { colors, font, modeColor, radius, space } from './theme';

const FONT = font.semi;
const MAJOR = new Set(['istanbul', 'izmir', 'mersin', 'ankara']);
/** Dünya görünümünde adı yazılan şehirler. */
const WORLD = new Set(['istanbul', 'rotterdam', 'dubai', 'sanghay', 'newyork', 'seul', 'baku']);

const REGIONS = {
  turkiye: { label: 'Türkiye', center: [34, 39.5] as const, width: 330 },
  avrupa: { label: 'Avrupa', center: [24, 44] as const, width: 620 },
  dunya: { label: 'Dünya', center: [30, 30] as const, width: 1900 },
};
type Region = keyof typeof REGIONS;

/** Krizlerin haritadaki yeri. */
const EVENT_POS: Partial<Record<EventKind, LonLat>> = {
  suveys: [32.4, 30.4],
  kapikule: [26.7, 41.7],
  habur: [42.5, 37.1],
  firtina: [33, 42.8],
};
const EVENT_LABEL: Partial<Record<EventKind, string>> = { suveys: 'SÜVEYŞ', kapikule: 'KAPIKULE', habur: 'HABUR', firtina: 'FIRTINA', grev: 'GREV' };

const PATHS: Record<string, ProjectedPath> = Object.fromEntries(Object.values(ROUTE_BY_ID).map((r) => [r.id, projectPath(r.path)]));
const ring = (r: LonLat[]) => pathD(r.map(project), true);
const LAND_D = LAND.map(ring).join('');
const TURKEY_D = TURKEY.map(ring).join('');
const BORDER_D = BORDERS.map((l) => pathD(l.map(project))).join('');
/** 10 derecede bir enlem ve boylam çizgileri. */
const GRID_D = (() => {
  let d = '';
  for (let lon = -130; lon <= 160; lon += 10) d += pathD([project([lon, -50]), project([lon, 78])]);
  for (let lat = -50; lat <= 70; lat += 10) d += pathD([project([-135, lat]), project([165, lat])]);
  return d;
})();

/** Değişmeyen katmanlar: deniz, ızgara, kara, sınırlar, Türkiye. k: ekran pikselinin harita birimi karşılığı. */
const Base = memo(function Base({ k }: { k: number }) {
  return (
    <G>
      <Path d={GRID_D} stroke="#0E1C31" strokeWidth={1 * k} fill="none" />
      <Path d={LAND_D} fill={colors.land} stroke={colors.edge} strokeWidth={0.9 * k} strokeLinejoin="round" />
      <Path d={BORDER_D} fill="none" stroke="#2B4268" strokeWidth={0.7 * k} strokeDasharray={[3 * k, 2 * k]} />
      <Path d={TURKEY_D} fill="rgba(226,182,92,0.06)" stroke={colors.gold} strokeOpacity={0.25} strokeWidth={5 * k} strokeLinejoin="round" />
      <Path d={TURKEY_D} fill="rgba(226,182,92,0.10)" stroke={colors.gold} strokeWidth={1.4 * k} strokeLinejoin="round" />
    </G>
  );
});

/** Şehir noktaları ve adları. Ofis olan şehirler altın. */
const Cities = memo(function Cities({ k, offices }: { k: number; offices: string }) {
  const own = new Set(offices.split(','));
  return (
    <G>
      {Object.values(CITIES).map((c) => {
        const [x, y] = project(c.pos);
        const mine = own.has(c.id);
        const dot = mine ? colors.gold : c.domestic ? colors.mute : colors.cyan;
        const showName = k > 2.5 ? WORLD.has(c.id) : mine || !(k > 1.15 && c.domestic && !MAJOR.has(c.id));
        const t = { x: x + 5 * k, y: y - 5 * k, fontSize: (mine ? 11.5 : 10.5) * k, fontFamily: FONT };
        return (
          <G key={c.id}>
            {mine && <Circle cx={x} cy={y} r={6 * k} fill="none" stroke={colors.gold} strokeOpacity={0.5} strokeWidth={1 * k} />}
            <Circle cx={x} cy={y} r={(mine ? 3.2 : 2.4) * k} fill={dot} />
            {showName && (
              <>
                <SvgText {...t} stroke={colors.sea} strokeWidth={3 * k} fill={colors.sea}>
                  {c.name}
                </SvgText>
                <SvgText {...t} fill={mine ? colors.gold : colors.ink}>
                  {c.name}
                </SvgText>
              </>
            )}
          </G>
        );
      })}
    </G>
  );
});

function Corners() {
  const c = { position: 'absolute' as const, width: 14, height: 14, borderColor: colors.gold };
  return (
    <>
      <View pointerEvents="none" style={[c, { left: 6, top: 6, borderLeftWidth: 1.5, borderTopWidth: 1.5 }]} />
      <View pointerEvents="none" style={[c, { right: 6, top: 6, borderRightWidth: 1.5, borderTopWidth: 1.5 }]} />
      <View pointerEvents="none" style={[c, { left: 6, bottom: 6, borderLeftWidth: 1.5, borderBottomWidth: 1.5 }]} />
      <View pointerEvents="none" style={[c, { right: 6, bottom: 6, borderRightWidth: 1.5, borderBottomWidth: 1.5 }]} />
    </>
  );
}

const regionView = (r: Region): MapView => {
  const [cx, cy] = project([REGIONS[r].center[0], REGIONS[r].center[1]]);
  return { cx, cy, w: REGIONS[r].width };
};
const ANIM_MS = 260;

export function WorldMap({ style, initialRegion = 'turkiye', topInset = 0 }: { style?: StyleProp<ViewStyle>; initialRegion?: Region; topInset?: number }) {
  /** Seçili bölge düğmesi; kullanıcı haritayı oynatınca hiçbiri seçili değildir. */
  const [region, setRegion] = useState<Region | null>(initialRegion);
  const [size, setSize] = useState({ w: 360, h: 360 });
  const [view, setView] = useState<MapView>(() => regionView(initialRegion));
  const viewRef = useRef(view);
  const sizeRef = useRef(size);
  const nodeRef = useRef<ComponentRef<typeof View>>(null);
  const frame = useRef<number | null>(null);
  const anim = useRef<number | null>(null);

  /** Görünümü anında günceller; ekrana çizim kare başına bir kez (requestAnimationFrame). */
  const push = useCallback((v: MapView) => {
    viewRef.current = v;
    if (frame.current == null)
      frame.current = requestAnimationFrame(() => {
        frame.current = null;
        setView(viewRef.current);
      });
  }, []);
  const stopAnim = useCallback(() => {
    if (anim.current != null) cancelAnimationFrame(anim.current);
    anim.current = null;
  }, []);
  const animateTo = useCallback(
    (target: MapView) => {
      stopAnim();
      const { w, h } = sizeRef.current;
      const from = viewRef.current;
      const to = clampView(target, h / w);
      const t0 = Date.now();
      const step = () => {
        const t = Math.min(1, (Date.now() - t0) / ANIM_MS);
        push(lerpView(from, to, 1 - Math.pow(1 - t, 3)));
        anim.current = t < 1 ? requestAnimationFrame(step) : null;
      };
      step();
    },
    [push, stopAnim],
  );
  useEffect(
    () => () => {
      stopAnim();
      if (frame.current != null) cancelAnimationFrame(frame.current);
    },
    [stopAnim],
  );

  const gestures = useMapGestures({
    getNode: () => nodeRef.current,
    getView: () => viewRef.current,
    getSize: () => sizeRef.current,
    onStart: stopAnim,
    onMove: (v) => {
      setRegion(null);
      push(v);
    },
    onDoubleTap: (x, y) => {
      setRegion(null);
      const { w, h } = sizeRef.current;
      animateTo(zoomAt(viewRef.current, 0.5, x, y, w, h));
    },
  });
  /** Web'de svg öğesine dokunma işaretçi olayıyla bağlanır (onPress web'de geçersiz özellik üretir); sürükleme dokunma sayılmaz. */
  const tap = (fn: () => void): object =>
    Platform.OS === 'web'
      ? {
          onPointerUp: () => {
            if (!gestures.moved) fn();
          },
        }
      : { onPress: fn };
  const g = useGame((s) => s.game);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);
  const { shipments, clock, depots } = g;
  const offices = officeCities(g).join(',');
  const network = useMemo(() => availableRoutes(g), [offices]); // eslint-disable-line react-hooks/exhaustive-deps
  const events = activeEvents(g);

  const vb = useMemo(() => {
    const v = clampView(view, size.h / size.w);
    const h = (v.w * size.h) / size.w;
    return { x: v.cx - v.w / 2, y: v.cy - h / 2, w: v.w, h };
  }, [view, size]);
  const k = vb.w / size.w;
  /** Bellekli katmanlar (Base, Cities) için kabaca k: her karede yeniden çizilmezler. */
  const kq = quantize(k);
  const hq = project(CITIES[g.profile.province]?.pos ?? CITIES.istanbul.pos);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setSize({ w: width, h: height });
      sizeRef.current = { w: width, h: height };
      push(clampView(viewRef.current, height / width));
    }
    gestures.measure();
  };
  const goRegion = (r: Region) => {
    setRegion(r);
    animateTo(regionView(r));
  };
  const zoomBy = (f: number) => {
    setRegion(null);
    const { w, h } = sizeRef.current;
    animateTo(zoomAt(viewRef.current, f, w / 2, h / 2, w, h));
  };
  const recenter = () => {
    setRegion(null);
    animateTo({ cx: hq[0], cy: hq[1], w: Math.min(viewRef.current.w, REGIONS.turkiye.width) });
  };

  return (
    <View style={[styles.wrap, style]}>
      <View ref={nodeRef} style={[styles.map, style ? { flex: 1, height: undefined } : null, WEB_GRAB]} onLayout={onLayout} {...gestures.panHandlers}>
        <Svg width="100%" height="100%" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMid slice" accessibilityLabel="Sevkiyat haritası">
          <Defs>
            <RadialGradient id="sea" cx={hq[0]} cy={hq[1]} r={vb.w * 0.9} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#0B1A2E" />
              <Stop offset="1" stopColor={colors.sea} />
            </RadialGradient>
          </Defs>
          <Rect x={vb.x - 3000} y={vb.y - 3000} width={8000} height={8000} fill="url(#sea)" />
          <Base k={kq} />
          {/* Merkezden radar halkaları */}
          {[60, 120].map((r) => (
            <Circle key={r} cx={hq[0]} cy={hq[1]} r={r} fill="none" stroke={colors.gold} strokeOpacity={0.18} strokeWidth={1 * k} strokeDasharray={[4 * k, 4 * k]} />
          ))}
          {/* Açık rota ağı (soluk) */}
          {network.map((r) => (
            <Path key={`n${r.id}`} d={pathD(PATHS[r.id].points)} fill="none" stroke={modeColor[r.mode]} strokeOpacity={0.16} strokeWidth={1.2 * k} />
          ))}
          <Cities k={kq} offices={offices} />
          {shipments.map((sh) => {
            const route = ROUTE_BY_ID[sh.routeId];
            const sel = sh.id === selectedId;
            const p = PATHS[sh.routeId];
            const done = pointAt(p, progress(sh, clock));
            return (
              <G key={`r${sh.id}`}>
                <Path
                  d={pathD(p.points)}
                  fill="none"
                  stroke={modeColor[route.mode]}
                  strokeWidth={(sel ? 3 : 1.8) * k}
                  strokeDasharray={(MODES[route.mode].dash ?? '6 4').split(' ').map((n) => Number(n) * k)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={sel ? 1 : 0.8}
                />
                {sel && <Circle cx={done.x} cy={done.y} r={26 * k} fill={modeColor[route.mode]} opacity={0.12} />}
              </G>
            );
          })}
          {Object.entries(depots).map(([cityId, depot]) => {
            if (!CITIES[cityId] || depot.items.length === 0) return null;
            const [x, y] = project(CITIES[cityId].pos);
            return (
              <G key={`d${cityId}`}>
                <Rect x={x - 20 * k} y={y + 5 * k} width={15 * k} height={11 * k} rx={2 * k} fill={colors.gold} stroke={colors.bg} strokeWidth={1.5 * k} />
                <SvgText x={x - 12.5 * k} y={y + 13.5 * k} fontSize={8.5 * k} fontFamily={FONT} fill={colors.bg} textAnchor="middle">
                  {depot.items.length}
                </SvgText>
              </G>
            );
          })}
          {events.map((e) => {
            const pos = EVENT_POS[e.kind] ?? (e.target && CITIES[e.target] ? CITIES[e.target].pos : undefined);
            if (!pos) return null;
            const [x, y] = project(pos);
            return (
              <G key={e.id}>
                <Circle cx={x} cy={y} r={14 * k} fill={colors.warn} opacity={0.15} />
                <Circle cx={x} cy={y} r={7 * k} fill="none" stroke={colors.warn} strokeWidth={1.6 * k} />
                <Path d={`M${x - 4 * k} ${y - 4 * k}L${x + 4 * k} ${y + 4 * k}M${x + 4 * k} ${y - 4 * k}L${x - 4 * k} ${y + 4 * k}`} stroke={colors.warn} strokeWidth={1.6 * k} />
                <SvgText x={x} y={y + 22 * k} fontSize={9 * k} fontFamily={font.bold} fill={colors.warn} textAnchor="middle">
                  {EVENT_LABEL[e.kind] ?? ''}
                </SvgText>
              </G>
            );
          })}
          {shipments.map((sh) => {
            const route = ROUTE_BY_ID[sh.routeId];
            const { x, y, angle } = pointAt(PATHS[sh.routeId], progress(sh, clock));
            const sel = sh.id === selectedId;
            const alert = sh.customs?.status === 'aktif';
            const c = modeColor[route.mode];
            const r = 10 * k;
            const label = `${PRODUCTS[sh.productId].name} ▸ ${alert ? 'gümrük' : duration(remainingHours(sh, clock))}`;
            const lw = (label.length * 5.4 + 12) * k;
            return (
              <G key={sh.id} {...tap(() => select(sh.id))}>
                {/* Rahat dokunma alanı: ekranda 48 pt çap. */}
                <Circle cx={x} cy={y} r={24 * k} fill="transparent" />
                {alert && <Circle cx={x} cy={y} r={r + 5 * k} fill="none" stroke={colors.warn} strokeWidth={2 * k} />}
                <Circle cx={x} cy={y} r={r} fill={colors.bg} stroke={c} strokeWidth={(sel ? 2.4 : 1.6) * k} />
                <G transform={`translate(${x - 7 * k} ${y - 7 * k}) scale(${(14 * k) / 24})${route.mode === 'ucak' ? ` rotate(${angle.toFixed(0)} 12 12)` : ''}`}>
                  <ModeGlyph mode={route.mode} color={c} />
                </G>
                {(sel || alert) && (
                  <G>
                    <Rect x={x + 14 * k} y={y - 22 * k} width={lw} height={15 * k} fill="rgba(6,12,22,0.88)" stroke={alert ? colors.warn : c} strokeWidth={1 * k} />
                    <SvgText x={x + 20 * k} y={y - 11.5 * k} fontSize={9 * k} fontFamily={FONT} fill={alert ? colors.warn : c}>
                      {label}
                    </SvgText>
                  </G>
                )}
              </G>
            );
          })}
        </Svg>
        <Corners />
        <View pointerEvents="none" style={[styles.live, { top: topInset + 8 }]}>
          <View style={styles.rec} />
          <Text style={styles.liveText}>CANLI İZLEME</Text>
        </View>
      </View>
      <View style={[styles.regions, { top: topInset + 6 }]} accessibilityRole="tablist">
        {(Object.keys(REGIONS) as Region[]).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: region === key }}
            onPress={() => goRegion(key)}
            style={[styles.regionBtn, region === key && styles.regionOn]}>
            <Text style={[styles.regionText, region === key && { color: colors.bg }]}>{REGIONS[key].label.toLocaleUpperCase('tr')}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.tools}>
        <Pressable accessibilityRole="button" accessibilityLabel="Merkeze dön" onPress={recenter} hitSlop={4} style={styles.tool}>
          <Text style={styles.toolText}>⌖</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Uzaklaştır" disabled={view.w >= MAX_W} onPress={() => zoomBy(2)} hitSlop={4} style={[styles.tool, view.w >= MAX_W && styles.toolOff]}>
          <Text style={styles.toolText}>−</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Yakınlaştır" disabled={view.w <= MIN_W} onPress={() => zoomBy(0.5)} hitSlop={4} style={[styles.tool, view.w <= MIN_W && styles.toolOff]}>
          <Text style={styles.toolText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Web'de imleç ve tarayıcının kendi kaydırma/seçme davranışı. */
const WEB_GRAB = (Platform.OS === 'web' ? { cursor: 'grab', touchAction: 'none', userSelect: 'none' } : null) as ViewStyle | null;

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  map: { height: 380, backgroundColor: colors.sea, overflow: 'hidden' },
  live: { position: 'absolute', left: 26, flexDirection: 'row', alignItems: 'center', gap: 5 },
  rec: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.warn },
  liveText: { fontFamily: font.bold, fontSize: 9, letterSpacing: 1.6, color: colors.mute },
  regions: { position: 'absolute', right: 26, flexDirection: 'row', gap: 4 },
  regionBtn: { minHeight: 26, paddingHorizontal: space.s, justifyContent: 'center', borderRadius: radius.s, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(6,12,22,0.8)' },
  regionOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  tools: { position: 'absolute', right: 8, bottom: 8, flexDirection: 'row', gap: 6 },
  tool: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.s, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(6,12,22,0.85)' },
  toolOff: { opacity: 0.4 },
  toolText: { fontSize: 18, lineHeight: 20, fontFamily: font.bold, color: colors.gold },
  regionText: { fontSize: 10, letterSpacing: 1, fontFamily: font.bold, color: colors.ink },
});
