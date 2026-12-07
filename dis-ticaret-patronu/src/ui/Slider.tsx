import { useEffect, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';

import { colors } from './theme';

const THUMB = 26;

type Cb = { onChange: (v: number) => void; max: number; step: number };

/** Jest olayları arasında paylaşılan durum (render'da okunmaz). */
class SliderCtl {
  width = 1;
  start = 0;
  readonly pan;
  constructor(public cb: Cb) {
    this.pan = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        this.start = e.nativeEvent.locationX;
        this.setFromX(this.start);
      },
      onPanResponderMove: (_, gs) => this.setFromX(this.start + gs.dx),
    });
  }
  update(cb: Cb) {
    this.cb = cb;
  }
  setWidth(w: number) {
    this.width = w;
  }
  private setFromX(x: number) {
    const { max, step, onChange } = this.cb;
    const usable = Math.max(1, this.width - THUMB);
    const ratio = Math.min(1, Math.max(0, (x - THUMB / 2) / usable));
    onChange(Math.round((ratio * max) / step) * step);
  }
}

/**
 * Kaydırmalı seçici (0..max, step adımlı). Dokunduğun yere atlar, sürükleyince izler.
 * Kütüphanesiz: PanResponder; iOS, Android ve web'de çalışır.
 */
export function Slider({
  value,
  max,
  step = 1,
  onChange,
  label,
  color = colors.gold,
}: {
  value: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  label: string;
  color?: string;
}) {
  const [w, setW] = useState(1);
  const [ctl] = useState(() => new SliderCtl({ onChange, max, step }));
  useEffect(() => {
    ctl.update({ onChange, max, step });
  }, [ctl, onChange, max, step]);

  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  const left = ratio * Math.max(0, w - THUMB);
  const nudge = (d: number) => onChange(Math.min(max, Math.max(0, value + d * step)));

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => {
        ctl.setWidth(e.nativeEvent.layout.width);
        setW(e.nativeEvent.layout.width);
      }}
      style={{ height: 40, justifyContent: 'center' }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? Math.max(1, Math.round(max / step / 20)) : -Math.max(1, Math.round(max / step / 20)))}
      {...ctl.pan.panHandlers}>
      <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: colors.line, marginHorizontal: THUMB / 2 }}>
        <View style={{ width: `${ratio * 100}%`, height: 6, borderRadius: 3, backgroundColor: color }} />
      </View>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: colors.ink, borderWidth: 3, borderColor: color }}
      />
    </View>
  );
}
