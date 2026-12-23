import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

// Cores oficiais aproximadas das bandeiras. Não mudam com o tema.
const STAR = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const k = i % 2 ? r * 0.4 : r;
    return `${i ? 'L' : 'M'}${(cx + k * Math.cos(a)).toFixed(2)} ${(cy + k * Math.sin(a)).toFixed(2)}`;
  }).join('') + 'Z';
const US_STARS = [3, 6.2, 9.4].flatMap((x, col) => (col % 2 ? [4.6, 7.8] : [3, 6.2, 9.4]).map((y) => STAR(x + 0.6, y - 0.2, 1.15))).join('');

/** Bandeira desenhada em vetor: o Windows não mostra bandeiras em emoji. */
export function Flag({ country, size = 20 }: { country: 'BR' | 'US'; size?: number }) {
  const id = 'flag' + React.useId().replace(/[^a-z0-9]/gi, '');
  return (
    <View aria-hidden><Svg width={size * 1.4} height={size} viewBox="0 0 28 20">
      <Defs><ClipPath id={id}><Rect width={28} height={20} rx={4} /></ClipPath></Defs>
      <G clipPath={`url(#${id})`}>
        {country === 'BR' ? <>
          <Rect width={28} height={20} fill="#009739" />
          <Path d="M14 2.4 25.4 10 14 17.6 2.6 10Z" fill="#FEDD00" />
          <Circle cx={14} cy={10} r={4.4} fill="#012169" />
          <Path d="M9.8 9.1C12.6 8.7 15.9 9.5 18.1 11.4" stroke="#FFFFFF" strokeWidth={0.95} fill="none" />
        </> : <>
          <Rect width={28} height={20} fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => <Rect key={i} y={(i * 20) / 13} width={28} height={20 / 13} fill="#B31942" />)}
          <Rect width={13.2} height={(20 / 13) * 7} fill="#0A3161" />
          <Path d={US_STARS} fill="#FFFFFF" />
        </>}
        <Rect x={0.3} y={0.3} width={27.4} height={19.4} rx={3.8} fill="none" stroke="#000000" strokeOpacity={0.14} strokeWidth={0.6} />
      </G>
    </Svg></View>
  );
}
