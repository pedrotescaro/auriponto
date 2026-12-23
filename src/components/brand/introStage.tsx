import React, { useCallback, type ComponentRef } from 'react';
import type { StyleProp, View, ViewStyle } from 'react-native';
import Animated, { makeMutable, useAnimatedStyle } from 'react-native-reanimated';
import { curves, introTiming } from '@/theme/motion';
import { bezier, type Box, span, type Target } from './introMotion';

/** Partes do cabeçalho de destino onde a abertura pousa. */
export type IntroPartName = 'stage' | 'header' | 'mark' | 'name' | 'tagline';
export type ViewNode = ComponentRef<typeof View>;

const parts = new Map<IntroPartName, ViewNode>();

/** Recolhimento linear de 0 a 1. Vale 1 quando não há abertura, então nada fica escondido. */
export const introArrival = makeMutable(1);
/** O logo do cabeçalho só aparece quando o da abertura termina em cima dele. */
export const introLanded = makeMutable(1);

export function useIntroPart(part: IntroPartName) {
  return useCallback((node: ViewNode | null) => {
    if (!node) return;
    parts.set(part, node);
    return () => {
      if (parts.get(part) === node) parts.delete(part);
    };
  }, [part]);
}

/** Símbolo, nome ou subtítulo do cabeçalho real. */
export function IntroPart({ part, style, children }: React.PropsWithChildren<{ part: Exclude<IntroPartName, 'stage' | 'header'>; style?: StyleProp<ViewStyle> }>) {
  const ref = useIntroPart(part);
  const shown = useAnimatedStyle(() => ({ opacity: introLanded.get() }));
  return <Animated.View ref={ref} collapsable={false} style={[style, shown]}>{children}</Animated.View>;
}

/** Entra com fade e uma subida curta enquanto o painel recolhe. */
export function IntroRise({ index, children }: React.PropsWithChildren<{ index: number }>) {
  const motion = useAnimatedStyle(() => {
    const from = 0.12 + index * introTiming.cardStep;
    const p = bezier(curves.enter, span(introArrival.get(), [from, from + 0.68]));
    return { opacity: p, transform: [{ translateY: (1 - p) * introTiming.rise }] };
  });
  return <Animated.View style={motion}>{children}</Animated.View>;
}

export function measure(node: ViewNode | null | undefined): Promise<Box | null> {
  if (!node) return Promise.resolve(null);
  return new Promise(resolve => {
    const late = setTimeout(() => resolve(null), 90);
    node.measureInWindow((x, y, width, height) => {
      clearTimeout(late);
      resolve(width > 0 && height > 0 ? { x, y, width, height } : null);
    });
  });
}

/**
 * Onde o cabeçalho real está dentro da abertura. Tudo é medido em relação a ela:
 * no Android a medida da janela não conta a barra de status.
 */
export async function measureTarget(): Promise<Target | null> {
  const [stage, ...rest] = await Promise.all((['stage', 'header', 'mark', 'name', 'tagline'] as const).map(part => measure(parts.get(part))));
  const [header, mark, name, tagline] = rest.map(box => box && stage && { ...box, x: box.x - stage.x, y: box.y - stage.y });
  return header && mark ? { header, mark, name, tagline } : null;
}
