import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';

import { colors } from '@/ui/theme';

/**
 * Küçük fiyat çizgisi. width verilmezse kapsayıcının genişliğini ölçer.
 * Renk: son değer ilk değerden yüksekse yeşil, değilse kırmızı.
 */
export function Sparkline({ data, width, height = 24, color, label }: { data: number[]; width?: number; height?: number; color?: string; label?: string }) {
  const [measured, setMeasured] = useState(0);
  const w = width ?? measured;
  const up = data.length < 2 || data[data.length - 1] >= data[0];
  const stroke = color ?? (up ? colors.profit : colors.warn);
  let points = '';
  if (w > 0) {
    if (data.length < 2) {
      points = `0,${height / 2} ${w},${height / 2}`;
    } else {
      const min = Math.min(...data);
      const max = Math.max(...data);
      const span = max - min || 1;
      const n = data.length;
      points = data.map((v, i) => `${((i / (n - 1)) * w).toFixed(1)},${(height - 2 - ((v - min) / span) * (height - 4)).toFixed(1)}`).join(' ');
    }
  }
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label ?? 'Fiyat grafiği'}
      style={{ width: width ?? '100%', height }}
      onLayout={width ? undefined : (e) => setMeasured(Math.round(e.nativeEvent.layout.width))}>
      {w > 0 ? (
        <Svg width={w} height={height}>
          <Line x1={0} y1={height - 0.5} x2={w} y2={height - 0.5} stroke={colors.line} strokeWidth={1} />
          <Polyline points={points} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      ) : null}
    </View>
  );
}
