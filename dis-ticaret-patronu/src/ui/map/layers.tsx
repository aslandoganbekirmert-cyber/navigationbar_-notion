import { memo, useMemo } from "react";
import Animated, {
  useAnimatedProps,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

import { CITIES } from "@/game/data/cities";
import { ROUTE_BY_ID, ROUTES } from "@/game/data/routes";
import { BORDERS, LAND, TURKEY } from "@/game/data/world";
import { pathD, project, projectPath, type ProjectedPath } from "@/game/geo";
import type { EventKind, Mode } from "@/game/types";

import { colors, font, modeColor } from "../theme";
import { FACILITIES, GATE_POS, type FacilityKind } from "./facilities";
import { placeLabels, textWidth, type LabelIn } from "./labels";
import { BOUNDS, type Box } from "./viewport";

/* ───────────── Değişmeyen geometri (modül yüklenirken bir kez) ───────────── */

export const PATHS: Record<string, ProjectedPath> = Object.fromEntries(
  ROUTES.map((r) => [r.id, projectPath(r.path)]),
);
const ROUTE_D: Record<string, string> = Object.fromEntries(
  ROUTES.map((r) => [r.id, pathD(PATHS[r.id].points)]),
);
const ring = (r: [number, number][]) => pathD(r.map(project), true);
const LAND_D = LAND.map(ring).join("");
const TURKEY_D = TURKEY.map(ring).join("");
const BORDER_D = BORDERS.map((l) => pathD(l.map(project))).join("");
/** 10 derecede bir enlem ve boylam çizgileri. */
const GRID_D = (() => {
  let d = "";
  for (let lon = -130; lon <= 160; lon += 10)
    d += pathD([project([lon, -50]), project([lon, 78])]);
  for (let lat = -50; lat <= 70; lat += 10)
    d += pathD([project([-135, lat]), project([165, lat])]);
  return d;
})();
const MODES_ALL: Mode[] = ["gemi", "roro", "tir", "tren", "ucak"];
/** Tüm ticaret hatları, moda göre tek yol (aynı güzergâh bir kez). */
const LANES_D: Record<Mode, string> = Object.fromEntries(
  MODES_ALL.map((m) => [
    m,
    [
      ...new Set(ROUTES.filter((r) => r.mode === m).map((r) => ROUTE_D[r.id])),
    ].join(""),
  ]),
) as Record<Mode, string>;

/** Şehir önemi: küçük sayılar kalabalıkta önce düşer. */
const RANK: Record<string, number> = {
  istanbul: 55,
  rotterdam: 48,
  dubai: 48,
  sanghay: 48,
  newyork: 48,
  hamburg: 44,
  londra: 44,
  singapur: 44,
  moskova: 42,
  mumbai: 42,
  tokyo: 42,
  shenzhen: 40,
  ankara: 46,
  izmir: 46,
  mersin: 46,
  losangeles: 40,
  houston: 36,
  santos: 36,
  paris: 38,
  seul: 38,
  baku: 36,
  tahran: 36,
  cidde: 34,
  kostence: 33,
  novorossiysk: 32,
  trieste: 33,
  milano: 32,
  stuttgart: 32,
  barselona: 32,
  marsilya: 30,
  varsova: 30,
  tiflis: 30,
  erbil: 30,
  bagdat: 32,
  riyad: 32,
  iskenderiye: 32,
  kazablanka: 30,
  xian: 30,
  kocaeli: 24,
  gaziantep: 26,
  bursa: 24,
  antalya: 24,
  trabzon: 22,
  samsun: 22,
  konya: 20,
  adana: 22,
  kayseri: 20,
  edirne: 18,
  denizli: 16,
  van: 18,
  hatay: 20,
};
const rank = (id: string) => RANK[id] ?? (CITIES[id]?.domestic ? 12 : 28);
const CITY_PTS = Object.values(CITIES).map((c) => {
  const [x, y] = project(c.pos);
  return { id: c.id, x, y };
});

/** Krizlerin haritadaki yeri. */
const EVENT_POS: Partial<Record<EventKind, [number, number]>> = {
  suveys: GATE_POS.suveys,
  kapikule: GATE_POS.kapikule,
  habur: GATE_POS.habur,
  firtina: [33, 42.8],
};
const EVENT_LABEL: Partial<Record<EventKind, string>> = {
  suveys: "SÜVEYŞ",
  kapikule: "KAPIKULE",
  habur: "HABUR",
  firtina: "FIRTINA",
  grev: "GREV",
};

/** Krizin harita noktası (harita birimi). */
export function eventPoint(
  kind: EventKind,
  target?: string,
): [number, number] | null {
  const pos =
    EVENT_POS[kind] ??
    (target && CITIES[target] ? CITIES[target].pos : undefined);
  return pos ? project(pos) : null;
}

/* ───────────── Ortak tipler ───────────── */

export interface ShipInfo {
  id: string;
  routeId: string;
  productId: string;
  departAt: number;
  arriveAt: number;
  alert: boolean;
}

export interface EventInfo {
  id: string;
  kind: EventKind;
  target?: string;
}

/* ───────────── Katmanlar ───────────── */

/** Deniz derinliği, ızgara, kara (gölge + iç ışık), sınırlar, Türkiye. Yalnız ölçeğe (k) bağlı. */
const Base = memo(function Base({ k }: { k: number }) {
  return (
    <G>
      {/* Kıyı sığlığı: kıyıdan uzaklaştıkça koyulaşan deniz */}
      <Path
        d={LAND_D}
        fill="none"
        stroke="#0C2240"
        strokeOpacity={0.22}
        strokeWidth={34 * k}
        strokeLinejoin="round"
      />
      <Path
        d={LAND_D}
        fill="none"
        stroke="#0F2A4C"
        strokeOpacity={0.3}
        strokeWidth={16 * k}
        strokeLinejoin="round"
      />
      <Path
        d={LAND_D}
        fill="none"
        stroke="#14345C"
        strokeOpacity={0.45}
        strokeWidth={6 * k}
        strokeLinejoin="round"
      />
      <Path
        d={GRID_D}
        stroke="#10203A"
        strokeOpacity={0.8}
        strokeWidth={0.8 * k}
        fill="none"
      />
      {/* Kara: sağ-alta düşen gölge, sonra ışıklı dolgu */}
      <Path
        d={LAND_D}
        fill="#040A14"
        fillOpacity={0.75}
        transform={`translate(${1.6 * k} ${2 * k})`}
      />
      <Path d={LAND_D} fill="url(#land)" />
      <G clipPath="url(#landClip)">
        <Path
          d={LAND_D}
          fill="none"
          stroke="#21406A"
          strokeOpacity={0.5}
          strokeWidth={7 * k}
          strokeLinejoin="round"
        />
      </G>
      <Path
        d={BORDER_D}
        fill="none"
        stroke="#38557F"
        strokeOpacity={0.9}
        strokeWidth={0.7 * k}
        strokeLinejoin="round"
      />
      <Path
        d={LAND_D}
        fill="none"
        stroke="#3A5784"
        strokeWidth={0.9 * k}
        strokeLinejoin="round"
      />
      <Path
        d={TURKEY_D}
        fill="rgba(226,182,92,0.07)"
        stroke={colors.gold}
        strokeOpacity={0.2}
        strokeWidth={7 * k}
        strokeLinejoin="round"
      />
      <Path
        d={TURKEY_D}
        fill="rgba(226,182,92,0.06)"
        stroke={colors.gold}
        strokeWidth={1.4 * k}
        strokeLinejoin="round"
      />
    </G>
  );
});

/** Tüm ticaret hatları soluk; oyuncunun açık hatları biraz daha belirgin. */
const Lanes = memo(function Lanes({ k, open }: { k: number; open: string }) {
  const openD = useMemo(() => {
    const ids = open ? open.split(",") : [];
    const by: Partial<Record<Mode, string[]>> = {};
    for (const id of ids) {
      const r = ROUTE_BY_ID[id];
      if (r) (by[r.mode] ??= []).push(ROUTE_D[id]);
    }
    return MODES_ALL.map(
      (m) => [m, [...new Set(by[m] ?? [])].join("")] as const,
    );
  }, [open]);
  return (
    <G>
      {MODES_ALL.map((m) => (
        <Path
          key={m}
          d={LANES_D[m]}
          fill="none"
          stroke={modeColor[m]}
          strokeOpacity={0.09}
          strokeWidth={1 * k}
          strokeLinejoin="round"
        />
      ))}
      {openD.map(([m, d]) =>
        d ? (
          <Path
            key={`o${m}`}
            d={d}
            fill="none"
            stroke={modeColor[m]}
            strokeOpacity={0.26}
            strokeWidth={1.2 * k}
            strokeLinejoin="round"
            strokeDasharray={[4 * k, 3 * k]}
          />
        ) : null,
      )}
    </G>
  );
});

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Yolculuk yönünde akan kesikli çizgi: UI iş parçacığında strokeDashoffset. */
function FlowPath({
  d,
  color,
  k,
  flow,
  width,
}: {
  d: string;
  color: string;
  k: number;
  flow: SharedValue<number>;
  width: number;
}) {
  const period = 16 * k;
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: -flow.get() * period,
  }));
  return (
    <AnimatedPath
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={[6 * k, 10 * k]}
      strokeLinecap="round"
      strokeLinejoin="round"
      animatedProps={animatedProps}
    />
  );
}

/** Aktif sevkiyat güzergâhlarının durağan kısmı (parıltı + çizgi); akan kesikler ayrı katmanda. */
const Active = memo(function Active({
  k,
  routes,
  selected,
}: {
  k: number;
  routes: string;
  selected: string;
}) {
  const list = routes ? [...new Set(routes.split(","))] : [];
  return (
    <G>
      {list.map((id) => {
        const r = ROUTE_BY_ID[id];
        if (!r) return null;
        const sel = id === selected;
        const c = modeColor[r.mode];
        return (
          <G key={id}>
            <Path
              d={ROUTE_D[id]}
              fill="none"
              stroke={c}
              strokeOpacity={sel ? 0.3 : 0.16}
              strokeWidth={(sel ? 7 : 5) * k}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={ROUTE_D[id]}
              fill="none"
              stroke={c}
              strokeOpacity={sel ? 0.75 : 0.5}
              strokeWidth={(sel ? 1.8 : 1.3) * k}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );
      })}
    </G>
  );
});

/**
 * Akan kesikli çizgiler için ayrı, küçük SVG: yalnızca aktif rotaların kapsadığı dikdörtgen kadar.
 * Her karede yalnız bu tuval yeniden boyanır; büyük durağan harita dokunulmadan kalır.
 */
export const FlowLayer = memo(function FlowLayer({
  box,
  k,
  routes,
  selected,
  flow,
}: {
  box: Box;
  k: number;
  routes: string;
  selected: string;
  flow: SharedValue<number>;
}) {
  const list = routes
    ? [...new Set(routes.split(","))].filter((id) => ROUTE_BY_ID[id])
    : [];
  if (!list.length) return null;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const id of list)
    for (const [x, y] of PATHS[id].points) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  const m = 6 * box.k;
  x0 = Math.max(box.x, x0 - m);
  y0 = Math.max(box.y, y0 - m);
  x1 = Math.min(box.x + box.w, x1 + m);
  y1 = Math.min(box.y + box.h, y1 + m);
  if (x1 <= x0 || y1 <= y0) return null;
  const left = (x0 - box.x) / box.k;
  const top = (y0 - box.y) / box.k;
  return (
    <Svg
      pointerEvents="none"
      width={(x1 - x0) / box.k}
      height={(y1 - y0) / box.k}
      viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`}
      style={{ position: "absolute", left, top }}
    >
      {list.map((id) => (
        <FlowPath
          key={id}
          d={ROUTE_D[id]}
          color={modeColor[ROUTE_BY_ID[id].mode]}
          k={k}
          flow={flow}
          width={(id === selected ? 2.8 : 2) * k}
        />
      ))}
    </Svg>
  );
});

const GLYPH: Record<FacilityKind, string> = {
  liman:
    "M12 4.5a1.8 1.8 0 1 0 0.01 0M12 6.3V19M8 9.5h8M5.5 13.5c0.8 3.2 3.4 5.5 6.5 5.5s5.7-2.3 6.5-5.5",
  havalimani:
    "M21 12l-8-2-3-7H8l1 7-5 1-2-2H1l1 3-1 3h1l2-2 5 1-1 7h2l3-7 8-2z",
  kapi: "M5 6v13M19 6v13M5 10h14M5 14h14",
  kanal: "M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0",
};
const CHIP_COLOR: Record<FacilityKind, string> = {
  liman: modeColor.gemi,
  havalimani: modeColor.ucak,
  kapi: colors.gold,
  kanal: modeColor.gemi,
};

/** Şehir noktaları, ofis parıltısı, tesis simgeleri ve çakışmasız adlar. */
const Cities = memo(function Cities({
  k,
  offices,
  hq,
  busy,
  depots,
}: {
  k: number;
  offices: string;
  hq: string;
  busy: string;
  depots: string;
}) {
  const own = useMemo(() => new Set(offices.split(",")), [offices]);
  const busySet = useMemo(() => new Set(busy ? busy.split(",") : []), [busy]);
  const showFacilities = k < 1.3;
  const showCityChips = k < 0.8;
  const chips = useMemo(() => {
    if (!showFacilities) return [];
    const side: Record<string, number> = {};
    const all = FACILITIES.filter(
      (f) => showCityChips || f.kind === "kapi" || f.kind === "kanal",
    ).map((f) => {
      if (f.kind === "liman" || f.kind === "havalimani") {
        const cityId = f.id.slice(2);
        const n = (side[cityId] = (side[cityId] ?? 0) + 1);
        return {
          ...f,
          cx: f.x + (n === 1 ? -7 : 7) * k,
          cy: f.y + 11 * k,
          gate: false,
        };
      }
      return { ...f, cx: f.x, cy: f.y, gate: true };
    });
    // Geçişler önce; birbirine 11 pikselden yakın simgelerin ikincisi çizilmez.
    const kept: typeof all = [];
    for (const f of [
      ...all.filter((x) => x.gate),
      ...all.filter((x) => !x.gate),
    ])
      if (!kept.some((o) => Math.hypot(o.cx - f.cx, o.cy - f.cy) < 11 * k))
        kept.push(f);
    return kept;
  }, [showFacilities, showCityChips, k]);
  const labels = useMemo(() => {
    const items: LabelIn[] = [];
    for (const c of Object.values(CITIES)) {
      const isHq = c.id === hq;
      const mine = own.has(c.id);
      const active = busySet.has(c.id);
      let prio =
        rank(c.id) + (active ? 60 : 0) + (mine ? 80 : 0) + (isHq ? 200 : 0);
      if (!mine && !active) {
        if (k > 2 && rank(c.id) < 40) continue;
        if (k > 0.9 && rank(c.id) < 15) continue;
      }
      if (c.domestic && !mine && !active && k > 1.6) prio -= 20;
      const [x, y] = project(c.pos);
      items.push({
        id: c.id,
        text: c.name,
        x,
        y,
        size: isHq ? 14 : mine || active ? 13 : 12,
        bold: isHq || mine,
        prio,
      });
    }
    // Geçiş adları da aynı çakışma denetiminden geçer (düşük öncelik).
    if (k < 0.8)
      for (const f of chips)
        if (f.gate)
          items.push({
            id: `g:${f.id}`,
            text: f.name,
            x: f.cx,
            y: f.cy,
            size: 10,
            prio: 14,
          });
    const blocked = [
      ...chips.map((f) => {
        const r = (f.gate ? 3.5 : 6) * k;
        return { x0: f.cx - r, y0: f.cy - r, x1: f.cx + r, y1: f.cy + r };
      }),
      ...(depots ? depots.split("|") : []).map((e) => {
        const c = CITIES[e.split(":")[0]];
        const [x, y] = c ? project(c.pos) : [0, 0];
        return { x0: x - 21 * k, y0: y + 4 * k, x1: x - 4 * k, y1: y + 17 * k };
      }),
    ];
    return placeLabels(items, k, CITY_PTS, blocked);
  }, [k, hq, own, busySet, chips, depots]);

  return (
    <G>
      {Object.values(CITIES).map((c) => {
        if (!own.has(c.id)) return null;
        const [x, y] = project(c.pos);
        return (
          <Circle
            key={`g${c.id}`}
            cx={x}
            cy={y}
            r={(c.id === hq ? 22 : 15) * k}
            fill="url(#officeGlow)"
          />
        );
      })}
      {chips.map((f) => (
        <G key={f.id}>
          {f.gate && (
            <Circle
              cx={f.cx}
              cy={f.cy}
              r={9 * k}
              fill={CHIP_COLOR[f.kind]}
              opacity={0.12}
            />
          )}
          <Circle
            cx={f.cx}
            cy={f.cy}
            r={5.5 * k}
            fill="#08111F"
            stroke={CHIP_COLOR[f.kind]}
            strokeOpacity={0.8}
            strokeWidth={0.9 * k}
          />
          <G
            transform={`translate(${f.cx - 4 * k} ${f.cy - 4 * k}) scale(${(8 * k) / 24})`}
          >
            <Path
              d={GLYPH[f.kind]}
              fill={f.kind === "havalimani" ? CHIP_COLOR[f.kind] : "none"}
              stroke={f.kind === "havalimani" ? "none" : CHIP_COLOR[f.kind]}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        </G>
      ))}
      {Object.values(CITIES).map((c) => {
        const [x, y] = project(c.pos);
        const isHq = c.id === hq;
        const mine = own.has(c.id);
        const active = busySet.has(c.id);
        const dot = mine
          ? colors.gold
          : active
            ? colors.ink
            : c.domestic
              ? "#8DA2BE"
              : colors.cyan;
        // Dünya ölçeğinde küçük iç şehirler küçülür: Türkiye bir lekeye dönmesin.
        const minor = c.domestic && !mine && !active && k > 1.6;
        const r = isHq ? 4.2 : mine ? 3.4 : active ? 3 : minor ? 1.5 : 2.5;
        return (
          <G key={c.id}>
            {(isHq || mine) && (
              <Circle
                cx={x}
                cy={y}
                r={(isHq ? 8 : 6.5) * k}
                fill="none"
                stroke={colors.gold}
                strokeOpacity={0.55}
                strokeWidth={1 * k}
              />
            )}
            <Circle
              cx={x}
              cy={y}
              r={(r + 1.2) * k}
              fill="#050B15"
              opacity={0.85}
            />
            <Circle cx={x} cy={y} r={r * k} fill={dot} />
          </G>
        );
      })}
      {labels.map((l) => {
        const isHq = l.id === hq;
        const mine = own.has(l.id);
        const gate = l.id.startsWith("g:");
        const color = gate
          ? "#D9B66E"
          : isHq
            ? colors.gold
            : mine
              ? "#EBCB86"
              : busySet.has(l.id)
                ? colors.ink
                : CITIES[l.id]?.domestic
                  ? "#AFC0D6"
                  : "#C9D7E8";
        const t = {
          x: l.lx,
          y: l.ly,
          fontSize: l.size * k,
          fontFamily: l.bold ? font.bold : font.semi,
          textAnchor: l.anchor,
        };
        return (
          <G key={`l${l.id}`}>
            <SvgText
              {...t}
              stroke="#040A13"
              strokeOpacity={0.92}
              strokeWidth={3.4 * k}
              strokeLinejoin="round"
              fill="#040A13"
            >
              {l.text}
            </SvgText>
            <SvgText {...t} fill={color}>
              {l.text}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
});

/** Depo rozetleri ("şehir:adet|…"). */
const Depots = memo(function Depots({
  k,
  depots,
}: {
  k: number;
  depots: string;
}) {
  if (!depots) return null;
  return (
    <G>
      {depots.split("|").map((e) => {
        const [cityId, n] = e.split(":");
        const c = CITIES[cityId];
        if (!c) return null;
        const [x, y] = project(c.pos);
        return (
          <G key={cityId}>
            <Rect
              x={x - 21 * k}
              y={y + 5 * k}
              width={16 * k}
              height={11 * k}
              rx={2 * k}
              fill={colors.gold}
              stroke="#050B15"
              strokeWidth={1.5 * k}
            />
            <SvgText
              x={x - 13 * k}
              y={y + 13.5 * k}
              fontSize={8.5 * k}
              fontFamily={font.bold}
              fill={colors.bg}
              textAnchor="middle"
            >
              {n}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
});

/** Kriz işaretleri (nabız halkası ayrıca, yerel katmanda). */
const Events = memo(function Events({
  k,
  events,
}: {
  k: number;
  events: EventInfo[];
}) {
  return (
    <G>
      {events.map((e) => {
        const p = eventPoint(e.kind, e.target);
        if (!p) return null;
        const [x, y] = p;
        const label = EVENT_LABEL[e.kind] ?? "";
        return (
          <G key={e.id}>
            <Circle
              cx={x}
              cy={y}
              r={14 * k}
              fill={colors.warn}
              opacity={0.14}
            />
            <Circle
              cx={x}
              cy={y}
              r={7 * k}
              fill="#1A0B0E"
              stroke={colors.warn}
              strokeWidth={1.6 * k}
            />
            <Path
              d={`M${x - 3.5 * k} ${y - 3.5 * k}L${x + 3.5 * k} ${y + 3.5 * k}M${x + 3.5 * k} ${y - 3.5 * k}L${x - 3.5 * k} ${y + 3.5 * k}`}
              stroke={colors.warn}
              strokeWidth={1.6 * k}
            />
            {label ? (
              <>
                <Rect
                  x={x - (textWidth(label, 9, true) / 2 + 4) * k}
                  y={y + 13 * k}
                  width={(textWidth(label, 9, true) + 8) * k}
                  height={13 * k}
                  rx={2 * k}
                  fill="#2A1418"
                  stroke={colors.warn}
                  strokeWidth={0.8 * k}
                />
                <SvgText
                  x={x}
                  y={y + 22.5 * k}
                  fontSize={9 * k}
                  fontFamily={font.bold}
                  fill={colors.warn}
                  textAnchor="middle"
                >
                  {label}
                </SvgText>
              </>
            ) : null}
          </G>
        );
      })}
    </G>
  );
});

export interface StaticMapProps {
  box: Box;
  /** Bellekli katmanlar için yuvarlanmış k. */
  k: number;
  offices: string;
  hq: string;
  /** Oyuncunun açık rota kimlikleri, virgülle. */
  open: string;
  /** Aktif sevkiyat rota kimlikleri, virgülle. */
  active: string;
  /** Aktif sevkiyatların uç şehirleri, virgülle. */
  busy: string;
  selectedRoute: string;
  depots: string;
  events: EventInfo[];
}

/** Tüm durağan harita: tek SVG, taşma paylı viewBox. Yalnızca görünüm kalıcılaşınca ya da veri değişince çizilir. */
export const StaticMap = memo(function StaticMap({
  box,
  k,
  offices,
  hq,
  open,
  active,
  busy,
  selectedRoute,
  depots,
  events,
}: StaticMapProps) {
  const [hx, hy] = project(CITIES[hq]?.pos ?? CITIES.istanbul.pos);
  return (
    <Svg
      width={box.pw}
      height={box.ph}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      style={{ position: "absolute", left: 0, top: 0 }}
      accessibilityLabel="Sevkiyat haritası"
    >
      <Defs>
        <RadialGradient
          id="sea"
          cx={hx}
          cy={hy}
          r={900}
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#0A1A2F" />
          <Stop offset="0.55" stopColor="#071222" />
          <Stop offset="1" stopColor="#040A15" />
        </RadialGradient>
        <LinearGradient
          id="land"
          x1="0"
          y1={BOUNDS.y0}
          x2="0"
          y2={BOUNDS.y1 * 0.6}
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#1E3656" />
          <Stop offset="0.5" stopColor="#172C48" />
          <Stop offset="1" stopColor="#12233B" />
        </LinearGradient>
        <RadialGradient id="officeGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colors.gold} stopOpacity={0.38} />
          <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
        </RadialGradient>
        <ClipPath id="landClip">
          <Path d={LAND_D} />
        </ClipPath>
      </Defs>
      <Rect x={box.x} y={box.y} width={box.w} height={box.h} fill="url(#sea)" />
      <Base k={k} />
      <Lanes k={k} open={open} />
      <Active k={k} routes={active} selected={selectedRoute} />
      <Cities k={k} offices={offices} hq={hq} busy={busy} depots={depots} />
      <Depots k={k} depots={depots} />
      <Events k={k} events={events} />
    </Svg>
  );
});
