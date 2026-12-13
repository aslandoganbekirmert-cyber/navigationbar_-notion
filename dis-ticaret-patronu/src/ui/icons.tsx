import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { Mode } from '@/game/types';

/** Taşıma modu simgeleri, 24×24 kutuda; renk dışarıdan verilir. */
export function ModeGlyph({ mode, color = '#fff' }: { mode: Mode; color?: string }) {
  const stroke = { fill: 'none', stroke: color, strokeWidth: 2.2, strokeLinejoin: 'round' as const };
  switch (mode) {
    case 'gemi':
      return <Path d="M3 15h18l-3 5H6z M7 15V9h10v6 M10 9V5h4v4" {...stroke} />;
    case 'roro':
      return <Path d="M3 15h18l-3 5H6z M5 15v-4h8v4 M13 12h4l2 3" {...stroke} />;
    case 'tir':
      return (
        <>
          <Path d="M2 6h12v10H2z M14 10h4l3 3v3h-7" {...stroke} />
          <Circle cx={6} cy={18} r={2} fill={color} />
          <Circle cx={17} cy={18} r={2} fill={color} />
        </>
      );
    case 'tren':
      return <Path d="M6 3h12v13H6z M6 10h12 M9 20l-2 2 M15 20l2 2" {...stroke} />;
    case 'ucak':
      return <Path d="M21 12l-8-2-3-7H8l1 7-5 1-2-2H1l1 3-1 3h1l2-2 5 1-1 7h2l3-7 8-2z" fill={color} />;
  }
}

export function ModeIcon({ mode, size = 18, color = '#fff' }: { mode: Mode; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <ModeGlyph mode={mode} color={color} />
    </Svg>
  );
}

export type TabIconName = 'harita' | 'piyasa' | 'depo' | 'filo' | 'ofis' | 'banka' | 'borsa' | 'patron';

export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: string; size?: number }) {
  const p = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'harita' && <Path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" {...p} />}
      {name === 'piyasa' && <Path d="M3 17l6-6 4 4 8-8M15 7h6v6" {...p} />}
      {name === 'depo' && (
        <>
          <Rect x={3} y={7} width={18} height={12} rx={1} {...p} />
          <Path d="M8 7v12M13 7v12M18 7v12" {...p} />
        </>
      )}
      {name === 'ofis' && <Path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6" {...p} />}
      {name === 'filo' && (
        <>
          <Path d="M2 6h12v10H2z M14 10h4l3 3v3h-7" {...p} />
          <Circle cx={6} cy={18} r={2} {...p} />
          <Circle cx={17} cy={18} r={2} {...p} />
        </>
      )}
      {name === 'banka' && <Path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18" {...p} />}
      {name === 'borsa' && <Path d="M7 4v16M4 8h6v8H4zM17 3v18M14 6h6v6h-6z" {...p} />}
      {name === 'patron' && (
        <>
          <Circle cx={12} cy={8} r={4} {...p} />
          <Path d="M4 21c1-4 4-6 8-6s7 2 8 6M12 15l-1.5 3 1.5 3 1.5-3z" {...p} />
        </>
      )}
    </Svg>
  );
}
