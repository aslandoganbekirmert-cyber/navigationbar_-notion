import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

/** Çizimi kapsayıcının genişliğine sığdırır (genişlik ölçülünce çizer). */
export function Fit({ aspect, max = 420, children }: { aspect: number; max?: number; children: (width: number) => ReactNode }) {
  const [w, setW] = useState(0);
  return (
    <View
      onLayout={(e) => setW(Math.min(max, Math.round(e.nativeEvent.layout.width)))}
      style={{ width: '100%', maxWidth: max, aspectRatio: aspect, borderRadius: 6, overflow: 'hidden', alignSelf: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {w > 0 ? children(w) : null}
    </View>
  );
}
