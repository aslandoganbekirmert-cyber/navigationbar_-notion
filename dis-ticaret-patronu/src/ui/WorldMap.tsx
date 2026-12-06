import { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';

import { CITIES } from '@/game/data/cities';
import { MODES } from '@/game/data/modes';
import { ROUTE_BY_ID } from '@/game/data/routes';
import { LAND, WATER } from '@/game/data/world';
import { progress } from '@/game/engine';
import { pathD, pointAt, project, projectPath, type ProjectedPath } from '@/game/geo';
import { useGame } from '@/store/game';

import { ModeGlyph } from './icons';
import { colors, font, modeColor, radius, space } from './theme';

const FONT = font.semi;
const MAJOR = new Set(['istanbul', 'izmir', 'mersin', 'ankara']);

const REGIONS = {
  turkiye: { label: 'Türkiye', center: [33, 40] as const, width: 360 },
  avrupa: { label: 'Avrupa', center: [20, 44] as const, width: 600 },
  dunya: { label: 'Dünya', center: [25, 32] as const, width: 1750 },
};
type Region = keyof typeof REGIONS;

const PATHS: Record<string, ProjectedPath> = Object.fromEntries(
  Object.values(ROUTE_BY_ID).map((r) => [r.id, projectPath(r.path)]),
);
const LAND_D = LAND.map((p) => pathD(p.map(project), true));
const WATER_D = WATER.map((p) => pathD(p.map(project), true));

/** k: bir ekran pikselinin harita birimi karşılığı; çizgiler ve yazılar ekranda sabit boyda kalır. */
const Base = memo(function Base({ k }: { k: number }) {
  return (
    <G>
      {LAND_D.map((d, i) => (
        <Path key={`l${i}`} d={d} fill={colors.land} stroke={colors.edge} strokeWidth={1.2 * k} strokeLinejoin="round" />
      ))}
      {WATER_D.map((d, i) => (
        <Path key={`w${i}`} d={d} fill={colors.sea} stroke={colors.edge} strokeWidth={1.2 * k} strokeLinejoin="round" />
      ))}
      {Object.values(CITIES).map((c) => {
        const [x, y] = project(c.pos);
        // Uzak görünümde Türkiye'deki küçük şehirlerin adı birbirine biner: yalnızca nokta kalır.
        if (k > 1.15 && c.domestic && !MAJOR.has(c.id)) return <Circle key={c.id} cx={x} cy={y} r={2.2 * k} fill={colors.mute} />;
        const t = { x: x + 5 * k, y: y - 5 * k, fontSize: 11 * k, fontFamily: FONT };
        return (
          <G key={c.id}>
            <Circle cx={x} cy={y} r={2.6 * k} fill={colors.ink} />
            <SvgText {...t} stroke={colors.land} strokeWidth={3 * k} fill={colors.land}>
              {c.name}
            </SvgText>
            <SvgText {...t} fill={colors.ink}>
              {c.name}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
});

export function WorldMap({ style, initialRegion = 'turkiye' }: { style?: StyleProp<ViewStyle>; initialRegion?: Region }) {
  const [region, setRegion] = useState<Region>(initialRegion);
  const [size, setSize] = useState({ w: 360, h: 360 });
  const shipments = useGame((s) => s.game.shipments);
  const clock = useGame((s) => s.game.clock);
  const depots = useGame((s) => s.game.depots);
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);

  const vb = useMemo(() => {
    const r = REGIONS[region];
    const [cx, cy] = project([r.center[0], r.center[1]]);
    const h = (r.width * size.h) / size.w;
    return { x: cx - r.width / 2, y: cy - h / 2, w: r.width, h };
  }, [region, size]);
  const k = vb.w / size.w;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  return (
    <View style={[styles.wrap, style]}>
      <View style={[styles.map, style ? { flex: 1, height: undefined } : null]} onLayout={onLayout}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          preserveAspectRatio="xMidYMid slice"
          accessibilityLabel="Sevkiyat haritası">
          <Rect x={vb.x - 2000} y={vb.y - 2000} width={6000} height={6000} fill={colors.sea} />
          <Base k={k} />
          {shipments.map((sh) => {
            const route = ROUTE_BY_ID[sh.routeId];
            const sel = sh.id === selectedId;
            return (
              <Path
                key={`r${sh.id}`}
                d={pathD(PATHS[sh.routeId].points)}
                fill="none"
                stroke={modeColor[route.mode]}
                strokeWidth={(sel ? 4.5 : 2.6) * k}
                strokeDasharray={MODES[route.mode].dash?.split(' ').map((n) => Number(n) * k)}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={sel ? 1 : 0.75}
              />
            );
          })}
          {Object.entries(depots).map(([cityId, depot]) => {
            const items = depot.items;
            if (!CITIES[cityId]) return null;
            const [x, y] = project(CITIES[cityId].pos);
            return (
              <G key={`d${cityId}`}>
                <Rect x={x - 22 * k} y={y + 6 * k} width={16 * k} height={12 * k} rx={2 * k} fill={colors.depot} stroke="#fff" strokeWidth={2 * k} />
                {items.length > 0 && (
                  <SvgText x={x - 14 * k} y={y + 15.5 * k} fontSize={9 * k} fontFamily={FONT}  fill="#fff" textAnchor="middle">
                    {items.length}
                  </SvgText>
                )}
              </G>
            );
          })}
          {shipments.map((sh) => {
            const route = ROUTE_BY_ID[sh.routeId];
            const { x, y, angle } = pointAt(PATHS[sh.routeId], progress(sh, clock));
            const sel = sh.id === selectedId;
            const alert = sh.customs?.status === 'aktif';
            const r = 12 * k;
            return (
              <G key={sh.id} onPress={() => select(sh.id)}>
                <Circle cx={x} cy={y} r={22 * k} fill="transparent" />
                {alert && <Circle cx={x} cy={y} r={r + 5 * k} fill="none" stroke={colors.warn} strokeWidth={2.5 * k} />}
                <Circle cx={x} cy={y} r={r} fill={modeColor[route.mode]} stroke={sel ? colors.ink : '#fff'} strokeWidth={(sel ? 3 : 2) * k} />
                <G transform={`translate(${x - 8 * k} ${y - 8 * k}) scale(${(16 * k) / 24})${route.mode === 'ucak' ? ` rotate(${angle.toFixed(0)} 12 12)` : ''}`}>
                  <ModeGlyph mode={route.mode} />
                </G>
              </G>
            );
          })}
        </Svg>
      </View>
      <View style={styles.regions} accessibilityRole="tablist">
        {(Object.keys(REGIONS) as Region[]).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: region === key }}
            onPress={() => setRegion(key)}
            style={[styles.regionBtn, region === key && styles.regionOn]}>
            <Text style={[styles.regionText, region === key && { color: colors.bg }]}>{REGIONS[key].label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  map: { height: 380, backgroundColor: colors.sea, overflow: 'hidden' },
  regions: {
    position: 'absolute',
    top: 28,
    right: space.s,
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  regionBtn: { minHeight: 32, paddingHorizontal: space.m, justifyContent: 'center' },
  regionOn: { backgroundColor: colors.gold },
  regionText: { fontSize: 12, fontFamily: font.semi, color: colors.ink },
});
