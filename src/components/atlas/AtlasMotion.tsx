import React, { useEffect } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Segmented } from '@/components/ui/Segmented';
import { motion as timing } from '@/theme/motion';

// Adaptação nativa de Panel Reveal, da Transitions.dev.
export function AtlasReveal({ children, distance = 8 }: React.PropsWithChildren<{ distance?: number }>) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    progress.set(reduced ? 1 : withTiming(1, timing.reveal));
  }, [progress, reduced]);
  const motion = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: distance * (1 - progress.get()) }],
  }));
  return <Animated.View style={motion}>{children}</Animated.View>;
}

export function AtlasSwitch({ labels, second, onChange }: {
  labels: [string, string];
  second: boolean;
  onChange: (second: boolean) => void;
}) {
  return (
    <Segmented options={labels.map((label, i) => ({ key: String(i), label }))} value={second ? '1' : '0'} onChange={(key) => onChange(key === '1')} />
  );
}
