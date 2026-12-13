import { memo, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

import { PRODUCTS } from "@/game/data/products";
import { ROUTE_BY_ID } from "@/game/data/routes";
import { DAY, remainingHours } from "@/game/engine";
import { duration } from "@/game/format";
import type { Mode } from "@/game/types";
import { useGame } from "@/store/game";

import { colors, font, modeColor } from "../theme";
import { PATHS, type ShipInfo } from "./layers";
import { along, polyline } from "./motion";
import type { Box } from "./viewport";

/** Araç kutusu (iz için geniş) ve dokunma alanı. */
const BOX = 72;
const HALF = BOX / 2;
const HIT = 44;

/** Yukarıdan görünüş, burun +x yönünde; -32..32 kutusunda. */
function TopGlyph({ mode, color }: { mode: Mode; color: string }) {
  const dark = "#060D18";
  switch (mode) {
    case "gemi":
      return (
        <G>
          <Path
            d="M-7 -3.4L3.5 -3.4L8 0L3.5 3.4L-7 3.4Z"
            fill={color}
            stroke={dark}
            strokeWidth={0.8}
            strokeLinejoin="round"
          />
          <Rect
            x={-5.5}
            y={-2}
            width={3.2}
            height={4}
            fill={dark}
            opacity={0.75}
          />
          <Path
            d="M-1.5 -1.6h3.5M-1.5 1.6h3.5"
            stroke={dark}
            strokeWidth={0.9}
            opacity={0.6}
          />
        </G>
      );
    case "roro":
      return (
        <G>
          <Path
            d="M-7 -3.6L4 -3.6L8 0L4 3.6L-7 3.6Z"
            fill={color}
            stroke={dark}
            strokeWidth={0.8}
            strokeLinejoin="round"
          />
          <Rect
            x={-6}
            y={-2.2}
            width={8}
            height={4.4}
            rx={0.8}
            fill={dark}
            opacity={0.55}
          />
        </G>
      );
    case "tir":
      return (
        <G>
          <Rect
            x={-8}
            y={-2.8}
            width={10.5}
            height={5.6}
            rx={0.8}
            fill={color}
            stroke={dark}
            strokeWidth={0.8}
          />
          <Rect
            x={3.3}
            y={-2.5}
            width={4.2}
            height={5}
            rx={1.2}
            fill={color}
            stroke={dark}
            strokeWidth={0.8}
          />
          <Rect
            x={5.6}
            y={-2}
            width={1.4}
            height={4}
            fill={dark}
            opacity={0.6}
          />
        </G>
      );
    case "tren":
      return (
        <G>
          <Rect
            x={-9}
            y={-2.3}
            width={5}
            height={4.6}
            rx={0.8}
            fill={color}
            stroke={dark}
            strokeWidth={0.7}
          />
          <Rect
            x={-3.6}
            y={-2.3}
            width={5}
            height={4.6}
            rx={0.8}
            fill={color}
            stroke={dark}
            strokeWidth={0.7}
          />
          <Path
            d="M1.8 -2.3h4.2l2.6 2.3l-2.6 2.3h-4.2z"
            fill={color}
            stroke={dark}
            strokeWidth={0.7}
            strokeLinejoin="round"
          />
        </G>
      );
    case "ucak":
      return (
        <G transform="translate(-9.5 -9.5) scale(0.8)">
          <Path
            d="M21 12l-8-2-3-7H8l1 7-5 1-2-2H1l1 3-1 3h1l2-2 5 1-1 7h2l3-7 8-2z"
            fill={color}
            stroke={dark}
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
        </G>
      );
  }
}

/** Arkada kalan iz: gemide dümen suyu, uçakta yay biçimli iz, karada kısa toz çizgisi. */
function Trail({ mode, color }: { mode: Mode; color: string }) {
  if (mode === "gemi" || mode === "roro")
    return (
      <G>
        <Path
          d="M-8 -2.5L-30 -8M-8 2.5L-30 8"
          stroke="#BFE6FF"
          strokeOpacity={0.35}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <Path
          d="M-9 0L-26 0"
          stroke="url(#wake)"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </G>
    );
  if (mode === "ucak")
    return (
      <Path
        d="M-8 0Q-20 -1 -33 5"
        fill="none"
        stroke="url(#wake)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeDasharray="3 2.5"
      />
    );
  return (
    <Path
      d="M-11 0L-24 0"
      stroke={color}
      strokeOpacity={0.35}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeDasharray="2 3"
    />
  );
}

function Badge({ mode, alert }: { mode: Mode; alert: boolean }) {
  const c = modeColor[mode];
  return (
    <Svg width={BOX} height={BOX} viewBox={`${-HALF} ${-HALF} ${BOX} ${BOX}`}>
      <Defs>
        <LinearGradient
          id="wake"
          x1="-8"
          y1="0"
          x2="-30"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#E6F6FF" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#E6F6FF" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Trail mode={mode} color={c} />
      <Circle r={14} fill={c} opacity={0.16} />
      <Circle
        r={11.5}
        fill="#07101D"
        stroke={alert ? colors.warn : c}
        strokeWidth={1.7}
      />
      <G transform="scale(1.2)">
        <TopGlyph mode={mode} color={c} />
      </G>
    </Svg>
  );
}

/** Seçili/alarmdaki aracın yanında ürün ve kalan süre (yalnız metin değişince çizilir). */
function Tag({ sh, color }: { sh: ShipInfo; color: string }) {
  const left = useGame((s) =>
    sh.alert ? "gümrük" : duration(remainingHours(sh, s.game.clock)),
  );
  return (
    <View pointerEvents="none" style={styles.tagWrap}>
      <View
        style={[styles.tag, { borderColor: sh.alert ? colors.warn : color }]}
      >
        <Text
          numberOfLines={1}
          style={[styles.tagText, { color: sh.alert ? colors.warn : color }]}
        >
          {PRODUCTS[sh.productId]?.name ?? ""} ▸ {left}
        </Text>
      </View>
    </View>
  );
}

export interface VehicleProps {
  sh: ShipInfo;
  box: Box;
  clock: SharedValue<number>;
  pulse: SharedValue<number>;
  selected: boolean;
  onSelect: (id: string) => void;
}

/**
 * Hareketli araç: konum ve yön her karede UI iş parçacığında oyun saatinden hesaplanır
 * (departAt → arriveAt arası doğrusal). React yalnızca görünüm kalıcılaşınca yeniden çizer.
 */
export const Vehicle = memo(function Vehicle({
  sh,
  box,
  clock,
  pulse,
  selected,
  onSelect,
}: VehicleProps) {
  const mode = ROUTE_BY_ID[sh.routeId]?.mode ?? "gemi";
  const c = modeColor[mode];
  const line = useMemo(
    () =>
      polyline(
        (PATHS[sh.routeId]?.points ?? [[0, 0]]).map(([x, y]) => [
          (x - box.x) / box.k,
          (y - box.y) / box.k,
        ]),
      ),
    [sh.routeId, box],
  );
  const { xs, ys, cum } = line;
  const { departAt, arriveAt } = sh;
  const pos = useAnimatedStyle(() => {
    const d = arriveAt - departAt;
    const p =
      d <= 0 ? 1 : Math.min(1, Math.max(0, (clock.get() - departAt) / d));
    const q = along(xs, ys, cum, p);
    return {
      transform: [{ translateX: q.x - HALF }, { translateY: q.y - HALF }],
    };
  });
  const rot = useAnimatedStyle(() => {
    const d = arriveAt - departAt;
    const p =
      d <= 0 ? 1 : Math.min(1, Math.max(0, (clock.get() - departAt) / d));
    return { transform: [{ rotate: `${along(xs, ys, cum, p).a}deg` }] };
  });
  const ring = useAnimatedStyle(() => {
    const t = pulse.get();
    return { opacity: 0.9 * (1 - t), transform: [{ scale: 0.55 + t * 0.9 }] };
  });
  return (
    <Animated.View pointerEvents="box-none" style={[styles.vehicle, pos]}>
      {(selected || sh.alert) && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            { borderColor: sh.alert ? colors.warn : c },
            ring,
          ]}
        />
      )}
      {selected && (
        <View pointerEvents="none" style={[styles.halo, { borderColor: c }]} />
      )}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, rot]}
      >
        <Badge mode={mode} alert={sh.alert} />
      </Animated.View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${PRODUCTS[sh.productId]?.name ?? "Sevkiyat"} sevkiyatı${sh.alert ? ", gümrükte" : ""}`}
        onPress={() => onSelect(sh.id)}
        style={styles.hit}
      />
      {(selected || sh.alert) && <Tag sh={sh} color={c} />}
    </Animated.View>
  );
});

/** Yerinde atan halka (genel merkez, kriz). */
export const PulseRing = memo(function PulseRing({
  x,
  y,
  color,
  size,
  pulse,
  phase = 0,
}: {
  x: number;
  y: number;
  color: string;
  size: number;
  pulse: SharedValue<number>;
  phase?: number;
}) {
  const style = useAnimatedStyle(() => {
    const t = (pulse.get() + phase) % 1;
    return { opacity: 0.85 * (1 - t), transform: [{ scale: 0.35 + t * 0.95 }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: color,
        },
        style,
      ]}
    />
  );
});

const NIGHT = "#000611";
const NIGHT_A = 0.3;

/** Gece kuşağının bir kopyası: sol alacakaranlık, gece, sağ alacakaranlık (genişlikler yalnız ölçeğe bağlı). */
function NightBand({
  edge,
  core,
  ph,
  style,
}: {
  edge: number;
  core: number;
  ph: number;
  style: object;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: 0,
          top: 0,
          width: 2 * edge + core,
          height: ph,
          flexDirection: "row",
        },
        style,
      ]}
    >
      <Svg width={edge} height={ph}>
        <Defs>
          <LinearGradient id="nightL" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={NIGHT} stopOpacity={0} />
            <Stop offset="1" stopColor={NIGHT} stopOpacity={NIGHT_A} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={edge} height={ph} fill="url(#nightL)" />
      </Svg>
      <View
        style={{
          width: core,
          height: ph,
          backgroundColor: NIGHT,
          opacity: NIGHT_A,
        }}
      />
      <Svg width={edge} height={ph}>
        <Defs>
          <LinearGradient id="nightR" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={NIGHT} stopOpacity={NIGHT_A} />
            <Stop offset="1" stopColor={NIGHT} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={edge} height={ph} fill="url(#nightR)" />
      </Svg>
    </Animated.View>
  );
}

/**
 * Gece yarıküresi: oyun saatine göre batıya kayan yumuşak gölge (basit dikey sınır, mevsim yok).
 * Kuşaklar bir kez boyanır; her karede yalnızca yatay konumları (UI iş parçacığında) değişir.
 */
export const NightShade = memo(function NightShade({
  box,
  clock,
}: {
  box: Box;
  clock: SharedValue<number>;
}) {
  const { x: bx, k, ph } = box;
  /** 360° piksel karşılığı; alacakaranlık 40°, tam gece 140°. */
  const P = 2880 / k;
  const edge = P / 9;
  const core = (P * 140) / 360;
  const width = 2 * edge + core;
  const start = (i: number) => {
    "worklet";
    const c = clock.get();
    const tod = (((c % DAY) + DAY) % DAY) / DAY;
    // Öğlen (0.5) güneş Türkiye üstünde; zaman ilerledikçe batıya kayar.
    const sun = 35 - (tod - 0.5) * 360;
    let s = ((sun + 12) * 8 - bx) / k + (P * 70) / 360;
    // İlk kopya görünür alanın hemen soluna (−width, P − width] aralığına alınır.
    s = ((((s + width) % P) + P) % P) - width;
    return s + i * P;
  };
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: start(0) }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ translateX: start(1) }] }));
  const c = useAnimatedStyle(() => ({ transform: [{ translateX: start(2) }] }));
  return (
    <>
      <NightBand edge={edge} core={core} ph={ph} style={a} />
      <NightBand edge={edge} core={core} ph={ph} style={b} />
      {P < box.pw + width && (
        <NightBand edge={edge} core={core} ph={ph} style={c} />
      )}
    </>
  );
});

const styles = StyleSheet.create({
  vehicle: { position: "absolute", left: 0, top: 0, width: BOX, height: BOX },
  hit: {
    position: "absolute",
    left: HALF - HIT / 2,
    top: HALF - HIT / 2,
    width: HIT,
    height: HIT,
    borderRadius: HIT / 2,
  },
  ring: {
    position: "absolute",
    left: HALF - 24,
    top: HALF - 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
  },
  halo: {
    position: "absolute",
    left: HALF - 15,
    top: HALF - 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    opacity: 0.9,
  },
  tagWrap: {
    position: "absolute",
    left: HALF + 14,
    top: HALF - 28,
    width: 260,
    alignItems: "flex-start",
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: 3,
    backgroundColor: "rgba(5,10,19,0.92)",
  },
  tagText: { fontFamily: font.semi, fontSize: 11, lineHeight: 14 },
});
