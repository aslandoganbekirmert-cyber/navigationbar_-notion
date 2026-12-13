import { useEffect, useState } from 'react';
import { cancelAnimation, Easing, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import { useGame } from '@/store/game';

/** Bir gerçek saat: canlı saat animasyonu bu süre boyunca doğrusal ilerler, sonra yeniden kurulur. */
const SPAN = 3_600_000;

/**
 * Oyun saatinin UI iş parçacığındaki kopyası (ms). Mağaza saati 250 ms'de bir ilerler; bu değer
 * aradaki kareleri hızla orantılı doğrusal doldurur. Yalnızca hız değişince ya da sapma büyüyünce
 * JS'ten yeniden kurulur — React yeniden çizimi yok.
 */
export function useGameClock(): SharedValue<number> {
  const [initial] = useState(() => useGame.getState().game.clock);
  const clock = useSharedValue(initial);
  const speed = useGame((s) => s.speed);
  const paused = useGame((s) => s.nego != null);
  useEffect(() => {
    const rate = paused ? 0 : speed;
    let base = { c: useGame.getState().game.clock, r: Date.now() };
    const run = () => {
      cancelAnimation(clock);
      clock.set(base.c);
      if (rate > 0) clock.set(withTiming(base.c + rate * SPAN, { duration: SPAN, easing: Easing.linear }));
    };
    run();
    const unsub = useGame.subscribe((s) => {
      const c = s.game.clock;
      const expected = base.c + (Date.now() - base.r) * rate;
      // Mağaza saati tik aralığı kadar geride kalabilir; ondan büyük sapma (çevrimdışı ilerleme, uyku) yeniden kurar.
      if (Math.abs(expected - c) > 600 * Math.max(1, rate) + 400) {
        base = { c, r: Date.now() };
        run();
      }
    });
    return () => {
      unsub();
      cancelAnimation(clock);
    };
  }, [speed, paused, clock]);
  return clock;
}

/** 0→1 sürekli döngü (nabız halkaları, akan kesikli çizgi). */
export function useLoop(duration: number): SharedValue<number> {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(v);
  }, [v, duration]);
  return v;
}

/** Kırık çizgi üzerinde konum ve yön (derece); p 0–1, cum: birikimli uzunluk oranları. */
export function along(xs: number[], ys: number[], cum: number[], p: number): { x: number; y: number; a: number } {
  'worklet';
  const n = cum.length;
  if (n < 2) return { x: xs[0] ?? 0, y: ys[0] ?? 0, a: 0 };
  let i = 1;
  while (i < n - 1 && cum[i] < p) i++;
  const seg = cum[i] - cum[i - 1];
  const f = seg > 0 ? Math.min(1, Math.max(0, (p - cum[i - 1]) / seg)) : 1;
  const dx = xs[i] - xs[i - 1];
  const dy = ys[i] - ys[i - 1];
  return { x: xs[i - 1] + dx * f, y: ys[i - 1] + dy * f, a: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** Kırık çizgiyi worklet'e uygun düz dizilere çevirir (sıfır uzunluklu parçalar atılır). */
export function polyline(points: [number, number][]): { xs: number[]; ys: number[]; cum: number[] } {
  const xs: number[] = [];
  const ys: number[] = [];
  const len: number[] = [];
  let total = 0;
  for (const [x, y] of points) {
    if (xs.length) {
      const d = Math.hypot(x - xs[xs.length - 1], y - ys[ys.length - 1]);
      if (d < 1e-6) continue;
      total += d;
    }
    xs.push(x);
    ys.push(y);
    len.push(total);
  }
  return { xs, ys, cum: len.map((l) => (total > 0 ? l / total : 0)) };
}
