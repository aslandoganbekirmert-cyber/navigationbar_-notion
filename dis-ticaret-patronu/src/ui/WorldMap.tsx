import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

import { CITIES } from "@/game/data/cities";
import { ROUTE_BY_ID, ROUTES } from "@/game/data/routes";
import { activeEvents, domesticEnd, officeCities } from "@/game/engine";
import { project } from "@/game/geo";
import type { EventKind, LonLat } from "@/game/types";
import { useGame } from "@/store/game";

import { useMapGestures } from "./map/gestures";
import {
  eventPoint,
  FlowLayer,
  StaticMap,
  type EventInfo,
  type ShipInfo,
} from "./map/layers";
import { useGameClock, useLoop } from "./map/motion";
import { NightShade, PulseRing, Vehicle } from "./map/overlays";
import {
  centerOn,
  clampView,
  frameBox,
  lerpView,
  MAX_W,
  MIN_W,
  needsCommit,
  overscanBox,
  quantize,
  sameView,
  stageTransform,
  unionView,
  zoomAt,
  type Insets,
  type Size,
  type View as MapView,
} from "./map/viewport";
import { colors, font, radius } from "./theme";

/** Bölge kalıpları: kutu (boylam/enlem), boş alana sığdırılır. */
const REGIONS = {
  turkiye: {
    label: "Türkiye",
    box: [
      [25.6, 42.3],
      [45, 35.8],
    ] as [LonLat, LonLat],
  },
  avrupa: {
    label: "Avrupa",
    box: [
      [-10, 58],
      [50, 33.5],
    ] as [LonLat, LonLat],
  },
  dunya: {
    label: "Dünya",
    box: [
      [-122, 62],
      [150, -36],
    ] as [LonLat, LonLat],
  },
};
type Region = keyof typeof REGIONS;
const REGION_KEYS = Object.keys(REGIONS) as Region[];

const ANIM_MS = 280;
/** Kaydırma sırasında en sık yeniden çizim aralığı (ms). */
const COMMIT_GAP = 280;

const regionBox = (r: Region) => {
  const [a, b] = REGIONS[r].box.map(project);
  return {
    x0: Math.min(a[0], b[0]),
    y0: Math.min(a[1], b[1]),
    x1: Math.max(a[0], b[0]),
    y1: Math.max(a[1], b[1]),
  };
};

/* Kontrol sütunu ölçüleri (görsel); dokunma alanı hitSlop ile 44 pt. */
const REG_W = 58;
const REG_H = 28;
const BTN = 34;
const GAP = 6;
const COL_H = 3 * REG_H + 3 * BTN + 4 * GAP + 10;

export interface WorldMapProps {
  style?: StyleProp<ViewStyle>;
  initialRegion?: Region;
  /** Eski ad: insets.top ile aynı. */
  topInset?: number;
  /** Haritanın üstünde yüzen panellerin kapladığı kenar payları (ekran pikseli). */
  insets?: { top?: number; right?: number; bottom?: number; left?: number };
  /** Verilirse harita bu şehre kayar. */
  focusCity?: string;
  /** Oyun saatine göre gece gölgesi. */
  dayNight?: boolean;
  /** Bölge ve yakınlaştırma düğmeleri (ör. açılış ekranının arka planında kapatılır). */
  controls?: boolean;
}

/**
 * Sevkiyat haritası. Performans düzeni:
 * - Durağan SVG (kara, sınırlar, hatlar, şehirler) yalnızca "kalıcı" görünümde ve %25 taşma payıyla çizilir.
 * - Kaydırma/kıstırma sırasında React çizimi yok: sahne yerel dönüşümle (Reanimated, UI iş parçacığı) taşınır;
 *   parmak kalkınca görünüm bir kez kalıcılaşır.
 * - Araçlar, nabızlar, akan çizgiler ve gece gölgesi UI iş parçacığında, oyun saatinin yerel kopyasından canlanır.
 */
export function WorldMap({
  style,
  initialRegion = "turkiye",
  topInset = 0,
  insets,
  focusCity,
  dayNight = true,
  controls = true,
}: WorldMapProps) {
  const it = insets?.top ?? topInset;
  const ir = insets?.right ?? 0;
  const ib = insets?.bottom ?? 0;
  const il = insets?.left ?? 0;

  /** Seçili bölge düğmesi; kullanıcı haritayı oynatınca hiçbiri seçili değildir. */
  const [region, setRegion] = useState<Region | null>(initialRegion);
  const [size, setSize] = useState<Size>({ w: 360, h: 360 });
  const single = size.h - it - ib - 16 >= COL_H;
  const ctrlW = !controls ? 0 : single ? REG_W : REG_W + GAP + BTN;
  /** Bölge çerçevelemede kontrol sütunu da dolu sayılır. */
  const frameIns: Insets = useMemo(
    () => ({ top: it, right: ir + ctrlW + 14, bottom: ib, left: il }),
    [it, ir, ib, il, ctrlW],
  );
  const [view, setView] = useState<MapView>(() =>
    frameBox(
      regionBox(initialRegion),
      { w: 360, h: 360 },
      { top: it, right: ir, bottom: ib, left: il },
    ),
  );

  /** Canlı (parmağın gösterdiği) görünüm, istenen kalıcı görünüm ve ekranda çizili olan görünüm. */
  const live = useRef(view);
  const committed = useRef(view);
  const shown = useRef(view);
  const sizeRef = useRef(size);
  const lastCommit = useRef(0);
  const nodeRef = useRef<ComponentRef<typeof View>>(null);
  const anim = useRef<number | null>(null);

  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sc = useSharedValue(1);
  const stageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.get() },
      { translateY: ty.get() },
      { scale: sc.get() },
    ],
  }));

  /** Canlı görünümü yerel dönüşümle gösterir (React çizimi yok). */
  const applyLive = useCallback(
    (v: MapView) => {
      live.current = v;
      const t = stageTransform(shown.current, v, sizeRef.current);
      tx.set(t.tx);
      ty.set(t.ty);
      sc.set(t.s);
    },
    [tx, ty, sc],
  );
  const commit = useCallback((v: MapView) => {
    if (sameView(v, committed.current)) return;
    committed.current = v;
    lastCommit.current = Date.now();
    setView(v);
  }, []);
  // Yeni çizim ekrana geldi: dönüşümü yeni çizime göre yeniden kur.
  useLayoutEffect(() => {
    shown.current = view;
    applyLive(live.current);
  }, [view, size, applyLive]);

  const stopAnim = useCallback(() => {
    if (anim.current != null) cancelAnimationFrame(anim.current);
    anim.current = null;
  }, []);
  const animateTo = useCallback(
    (target: MapView) => {
      stopAnim();
      const s = sizeRef.current;
      const from = live.current;
      const to = clampView(target, s.h / s.w);
      // Başlangıç ve hedef çizimin içinde değilse önce ikisini kapsayan görünüm çizilir: geçişte boşluk olmaz.
      if (
        needsCommit(committed.current, from, s) ||
        needsCommit(committed.current, to, s)
      )
        commit(unionView(from, to, s));
      const t0 = Date.now();
      const step = () => {
        const t = Math.min(1, (Date.now() - t0) / ANIM_MS);
        applyLive(lerpView(from, to, 1 - Math.pow(1 - t, 3)));
        if (t < 1) anim.current = requestAnimationFrame(step);
        else {
          anim.current = null;
          commit(to);
        }
      };
      anim.current = requestAnimationFrame(step);
    },
    [applyLive, commit, stopAnim],
  );
  useEffect(() => stopAnim, [stopAnim]);

  const gestures = useMapGestures({
    getNode: () => nodeRef.current,
    getView: () => live.current,
    getSize: () => sizeRef.current,
    onStart: stopAnim,
    onMove: (v) => {
      setRegion(null);
      applyLive(v);
      // Uzun kaydırmada taşma payı biterse ya da ölçek çok değişirse arada bir yeniden çiz.
      if (
        needsCommit(committed.current, v, sizeRef.current) &&
        Date.now() - lastCommit.current > COMMIT_GAP
      )
        commit(v);
    },
    onEnd: () => commit(live.current),
    onDoubleTap: (x, y) => {
      setRegion(null);
      const { w, h } = sizeRef.current;
      animateTo(zoomAt(live.current, 0.5, x, y, w, h));
    },
  });

  /* ── Oyun verisi: yalnızca değişince yeniden çizim tetikleyen dar seçiciler (saat tikleri çizim yapmaz). ── */
  const offices = useGame((s) => officeCities(s.game).join(","));
  const hq = useGame((s) =>
    CITIES[s.game.profile.province] ? s.game.profile.province : "istanbul",
  );
  const shipKey = useGame((s) =>
    s.game.shipments
      .map((sh) =>
        [
          sh.id,
          sh.routeId,
          sh.productId,
          sh.departAt,
          sh.arriveAt,
          sh.customs?.status === "aktif" ? 1 : 0,
        ].join("~"),
      )
      .join("|"),
  );
  const eventKey = useGame((s) =>
    activeEvents(s.game)
      .map((e) => `${e.id}~${e.kind}~${e.target ?? ""}`)
      .join("|"),
  );
  const depots = useGame((s) =>
    Object.entries(s.game.depots)
      .filter(([c, d]) => CITIES[c] && d.items.length > 0)
      .map(([c, d]) => `${c}:${d.items.length}`)
      .join("|"),
  );
  const selectedId = useGame((s) => s.selectedId);
  const select = useGame((s) => s.select);

  const ships: ShipInfo[] = useMemo(
    () =>
      shipKey
        ? shipKey.split("|").map((row) => {
            const [id, routeId, productId, departAt, arriveAt, alert] =
              row.split("~");
            return {
              id,
              routeId,
              productId,
              departAt: Number(departAt),
              arriveAt: Number(arriveAt),
              alert: alert === "1",
            };
          })
        : [],
    [shipKey],
  ).filter((sh) => ROUTE_BY_ID[sh.routeId]);
  const events: EventInfo[] = useMemo(
    () =>
      eventKey
        ? eventKey.split("|").map((row) => {
            const [id, kind, target] = row.split("~");
            return { id, kind: kind as EventKind, target: target || undefined };
          })
        : [],
    [eventKey],
  );
  const open = useMemo(() => {
    const own = new Set(offices.split(","));
    return ROUTES.filter((r) => own.has(domesticEnd(r)))
      .map((r) => r.id)
      .join(",");
  }, [offices]);
  const active = ships.map((s) => s.routeId).join(",");
  const busy = [
    ...new Set(
      ships.flatMap((s) => [
        ROUTE_BY_ID[s.routeId].from,
        ROUTE_BY_ID[s.routeId].to,
      ]),
    ),
  ].join(",");
  const selectedRoute = ships.find((s) => s.id === selectedId)?.routeId ?? "";

  const box = useMemo(
    () => overscanBox(clampView(view, size.h / size.w), size),
    [view, size],
  );
  const kq = quantize(box.k);
  const clock = useGameClock();
  const pulse = useLoop(2000);
  const flow = useLoop(1100);
  const px = (p: [number, number]) => ({
    x: (p[0] - box.x) / box.k,
    y: (p[1] - box.y) / box.k,
  });
  const hqPt = px(project(CITIES[hq].pos));

  const onSelect = useCallback(
    (id: string) => {
      // Web'de işaretçi kalktığında harita sürüklenmişse bu bir dokunma değildir (yerelde PanResponder zaten iptal eder).
      if (Platform.OS === "web" && gestures.moved) return;
      select(id);
    },
    [gestures, select],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (
      width > 0 &&
      height > 0 &&
      (width !== sizeRef.current.w || height !== sizeRef.current.h)
    ) {
      const s = { w: width, h: height };
      sizeRef.current = s;
      const fits = s.h - it - ib - 16 >= COL_H;
      const ins = {
        top: it,
        right: ir + (!controls ? 0 : fits ? REG_W : REG_W + GAP + BTN) + 14,
        bottom: ib,
        left: il,
      };
      const v = region
        ? frameBox(regionBox(region), s, ins)
        : clampView(live.current, height / width);
      stopAnim();
      live.current = v;
      committed.current = v;
      setSize(s);
      setView(v);
    }
    gestures.measure();
  };
  const goRegion = (r: Region) => {
    setRegion(r);
    animateTo(frameBox(regionBox(r), sizeRef.current, frameIns));
  };
  const zoomBy = (f: number) => {
    setRegion(null);
    const { w, h } = sizeRef.current;
    const fx = frameIns.left + (w - frameIns.left - frameIns.right) / 2;
    const fy = frameIns.top + (h - frameIns.top - frameIns.bottom) / 2;
    animateTo(zoomAt(live.current, f, fx, fy, w, h));
  };
  const trW = frameBox(regionBox("turkiye"), size, frameIns).w;
  const recenter = () => {
    setRegion(null);
    animateTo(
      centerOn(
        project(CITIES[hq].pos),
        Math.min(live.current.w, trW),
        sizeRef.current,
        frameIns,
      ),
    );
  };

  // Dışarıdan istenen şehre odaklan.
  useEffect(() => {
    const c = focusCity ? CITIES[focusCity] : undefined;
    if (!c) return;
    const id = requestAnimationFrame(() => {
      setRegion(null);
      animateTo(
        centerOn(
          project(c.pos),
          Math.min(live.current.w, trW),
          sizeRef.current,
          frameIns,
        ),
      );
    });
    return () => cancelAnimationFrame(id);
  }, [focusCity]); // eslint-disable-line react-hooks/exhaustive-deps

  const sorted = selectedId
    ? [
        ...ships.filter((s) => s.id !== selectedId),
        ...ships.filter((s) => s.id === selectedId),
      ]
    : ships;

  return (
    <View style={[styles.wrap, style]}>
      <View
        ref={nodeRef}
        style={[
          styles.map,
          style ? { flex: 1, height: undefined } : null,
          WEB_GRAB,
        ]}
        onLayout={onLayout}
        {...gestures.panHandlers}
      >
        <Animated.View style={[styles.stage, stageStyle]}>
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: box.left,
              top: box.top,
              width: box.pw,
              height: box.ph,
            }}
          >
            <StaticMap
              box={box}
              k={kq}
              offices={offices}
              hq={hq}
              open={open}
              active={active}
              busy={busy}
              selectedRoute={selectedRoute}
              depots={depots}
              events={events}
            />
            <FlowLayer
              box={box}
              k={kq}
              routes={active}
              selected={selectedRoute}
              flow={flow}
            />
            {dayNight && <NightShade box={box} clock={clock} />}
            <PulseRing
              x={hqPt.x}
              y={hqPt.y}
              color={colors.gold}
              size={56}
              pulse={pulse}
            />
            <PulseRing
              x={hqPt.x}
              y={hqPt.y}
              color={colors.gold}
              size={56}
              pulse={pulse}
              phase={0.5}
            />
            {events.map((e) => {
              const p = eventPoint(e.kind, e.target);
              if (!p) return null;
              const q = px(p);
              return (
                <PulseRing
                  key={e.id}
                  x={q.x}
                  y={q.y}
                  color={colors.warn}
                  size={64}
                  pulse={pulse}
                />
              );
            })}
            {sorted.map((sh) => (
              <Vehicle
                key={sh.id}
                sh={sh}
                box={box}
                clock={clock}
                pulse={pulse}
                selected={sh.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </View>
        </Animated.View>
        <Vignette />
      </View>
      {controls && (
        <View
          style={[
            styles.controls,
            {
              top: it + 8,
              right: ir + 8,
              flexDirection: single ? "column" : "row-reverse",
            },
          ]}
          pointerEvents="box-none"
        >
          <View style={styles.group} accessibilityRole="tablist">
            {REGION_KEYS.map((key) => (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityLabel={REGIONS[key].label}
                accessibilityState={{ selected: region === key }}
                onPress={() => goRegion(key)}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                style={({ pressed }) => [
                  styles.regionBtn,
                  region === key && styles.regionOn,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.regionText,
                    region === key && { color: colors.bg },
                  ]}
                >
                  {REGIONS[key].label.toLocaleUpperCase("tr")}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={[styles.group, single ? { marginTop: 4 } : null]}>
            <Tool
              label="Yakınlaştır"
              text="+"
              disabled={view.w <= MIN_W}
              onPress={() => zoomBy(0.5)}
            />
            <Tool
              label="Uzaklaştır"
              text="−"
              disabled={view.w >= MAX_W}
              onPress={() => zoomBy(2)}
            />
            <Tool label="Merkeze dön" text="⌖" onPress={recenter} />
          </View>
        </View>
      )}
    </View>
  );
}

function Tool({
  label,
  text,
  disabled,
  onPress,
}: {
  label: string;
  text: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={5}
      style={({ pressed }) => [
        styles.tool,
        disabled && styles.toolOff,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.toolText}>{text}</Text>
    </Pressable>
  );
}

/** Ekrana sabit kenar karartması (monitör hissi); bir kez çizilir. */
function Vignette() {
  return (
    <Svg
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      width="100%"
      height="100%"
    >
      <Defs>
        <RadialGradient id="vignette" cx="50%" cy="50%" r="75%">
          <Stop offset="0.55" stopColor="#02060C" stopOpacity={0} />
          <Stop offset="1" stopColor="#02060C" stopOpacity={0.55} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#vignette)" />
    </Svg>
  );
}

/** Web'de imleç ve tarayıcının kendi kaydırma/seçme davranışı. */
const WEB_GRAB = (
  Platform.OS === "web"
    ? { cursor: "grab", touchAction: "none", userSelect: "none" }
    : null
) as ViewStyle | null;

const styles = StyleSheet.create({
  wrap: { position: "relative" },
  map: { height: 380, backgroundColor: "#050B16", overflow: "hidden" },
  // Web: sahne kendi birleştirme katmanında; kaydırırken SVG yeniden boyanmaz.
  stage: {
    ...StyleSheet.absoluteFill,
    ...(Platform.OS === "web" ? ({ willChange: "transform" } as object) : null),
  },
  controls: { position: "absolute", gap: GAP + 4, alignItems: "flex-end" },
  group: { gap: GAP, alignItems: "flex-end" },
  regionBtn: {
    width: REG_W,
    height: REG_H,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: "#2A3F60",
    backgroundColor: "rgba(5,10,19,0.82)",
  },
  regionOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  regionText: {
    fontSize: 9,
    letterSpacing: 0.8,
    fontFamily: font.bold,
    color: colors.ink,
  },
  tool: {
    width: BTN,
    height: BTN,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: "#2A3F60",
    backgroundColor: "rgba(5,10,19,0.82)",
  },
  toolOff: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  toolText: {
    fontSize: 18,
    lineHeight: 20,
    fontFamily: font.bold,
    color: colors.gold,
  },
});
