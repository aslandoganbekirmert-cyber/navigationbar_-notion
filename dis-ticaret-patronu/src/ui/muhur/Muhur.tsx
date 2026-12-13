import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { PayWith, Price } from '@/game/engine';
import { tl } from '@/game/format';
import { useGame } from '@/store/game';
import { Button, T } from '@/ui/kit';
import { colors, space } from '@/ui/theme';

export const MUHUR_COLOR = '#D96A4A';

/** Mühür simgesi: balmumu mühür. */
export function MuhurIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path
        d="M12 1.5l2.2 1.6 2.7-.3 1.1 2.5 2.5 1.1-.3 2.7 1.6 2.2-1.6 2.2.3 2.7-2.5 1.1-1.1 2.5-2.7-.3L12 22.5l-2.2-1.6-2.7.3-1.1-2.5-2.5-1.1.3-2.7L1.5 12l1.6-2.2-.3-2.7 2.5-1.1 1.1-2.5 2.7.3z"
        fill={MUHUR_COLOR}
      />
      <Circle cx={12} cy={12} r={6.2} fill="none" stroke="#FFD9C9" strokeWidth={1.4} opacity={0.85} />
      <Path d="M9.2 13.8l2.8-5 2.8 5z" fill="#FFD9C9" opacity={0.9} />
    </Svg>
  );
}

export function MuhurAmount({ n, size = 14, color = colors.ink }: { n: number; size?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <MuhurIcon size={size} />
      <T v="num" color={color} style={{ fontSize: size - 1 }}>
        {n}
      </T>
    </View>
  );
}

/** Aynı işi Mühür ya da (daha pahalı) nakitle yapma seçeneği. */
export function PayChoice({ price, onPay, label, compact }: { price: Price; onPay: (w: PayWith) => void; label?: string; compact?: boolean }) {
  const muhur = useGame((s) => s.game.muhur);
  const cash = useGame((s) => s.game.cash);
  return (
    <View style={{ gap: 4 }}>
      {label ? <T v="kicker">{label}</T> : null}
      <View style={{ flexDirection: compact ? 'column' : 'row', gap: space.xs }}>
        <Button
          style={{ flex: compact ? undefined : 1 }}
          size="s"
          label={`${price.muhur} Mühür`}
          disabled={muhur < price.muhur}
          onPress={() => onPay('muhur')}
          hint={`${price.muhur} Mühür öder. Elinde ${muhur} var.`}
        />
        <Button style={{ flex: compact ? undefined : 1 }} size="s" kind="secondary" label={tl(price.cash)} disabled={cash < price.cash} onPress={() => onPay('nakit')} hint={`Nakit öder: ${tl(price.cash)}`} />
      </View>
    </View>
  );
}
