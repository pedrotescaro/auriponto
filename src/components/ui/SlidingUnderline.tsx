import { useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion } from '@/theme/motion';

/** Guarda a posição de cada aba para o traço deslizar entre elas. */
export function useTabSlots() {
  const [slots, setSlots] = useState<Record<string, { x: number; width: number }>>({});
  const onSlot = (key: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setSlots(old => old[key]?.x === x && old[key]?.width === width ? old : { ...old, [key]: { x, width } });
  };
  return { slots, onSlot };
}

interface Props { slot?: { x: number; width: number }; color: string; height: number; inset?: number; maxWidth?: number }

/** Traço da aba ativa. Aparece no lugar certo e só anima quando a aba muda. */
export function SlidingUnderline({ slot, color, height, inset = 0, maxWidth = Infinity }: Props) {
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const w = slot ? Math.min(maxWidth, slot.width * (1 - inset)) : 0;
  const left = slot ? slot.x + (slot.width - w) / 2 : 0;

  useEffect(() => {
    if (!w) return;
    const first = width.get() === 0;
    x.set(first ? left : withTiming(left, motion.slide));
    width.set(first ? w : withTiming(w, motion.slide));
  }, [left, w, x, width]);

  const style = useAnimatedStyle(() => ({ opacity: width.get() ? 1 : 0, width: width.get(), transform: [{ translateX: x.get() }] }));
  return (
    <Animated.View pointerEvents="none" style={[{
      position: 'absolute', left: 0, bottom: 0, height, backgroundColor: color, borderTopLeftRadius: 4, borderTopRightRadius: 4,
    }, style]} />
  );
}
