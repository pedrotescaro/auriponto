import { useRef } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import type { ScrollHandle } from '@/components/ui/Screen';

/** Leva a tela até um trecho dela, como o mapa ou a busca. Ligue `scrollRef` e `onScroll` no Screen e `anchorRef` no trecho. */
export function useScrollAnchor() {
  const { height } = useWindowDimensions();
  const scrollRef = useRef<ScrollHandle>(null);
  const anchorRef = useRef<React.ComponentRef<typeof View>>(null);
  const offset = useRef(0);
  return {
    anchorRef,
    scrollRef,
    onScroll: (y: number) => { offset.current = y; },
    toTop: () => scrollRef.current?.scrollTo({ y: 0, animated: false }),
    /** Só rola se o trecho não estiver quase todo à vista. `always` rola de qualquer jeito. */
    reveal: (always = false) => anchorRef.current?.measureInWindow((_x, y, _w, h) => {
      if (!always && y >= 60 && y + h * 0.7 <= height) return;
      scrollRef.current?.scrollTo({ y: Math.max(0, offset.current + y - 76), animated: true });
    }),
  };
}
