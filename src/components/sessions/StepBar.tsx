import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useResponsive } from '@/hooks/useResponsive';
import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';

/** Progresso do atendimento. Cada trecho já visitado também é um atalho. */
export function StepBar({ steps, current, reached, onGo }: { steps: string[]; current: number; reached: number; onGo: (step: number) => void }) {
  const { colors } = useTheme();
  const { isTablet } = useResponsive();
  const reduced = useReducedMotion();
  const progress = useSharedValue(current + 1);
  useEffect(() => {
    progress.set(reduced ? current + 1 : withTiming(current + 1, motion.reveal));
  }, [progress, reduced, current]);
  return (
    <View style={styles.wrap}>
      {steps.map((step, i) => {
        const open = i <= reached;
        return (
          <Pressable key={step} disabled={!open || i === current} onPress={() => onGo(i)} accessibilityRole="button"
            accessibilityLabel={`Etapa ${i + 1} de ${steps.length}: ${step}`} aria-current={i === current ? 'step' : undefined} style={styles.step}>
            <View style={[styles.track, { backgroundColor: colors.borderStrong }]}>
              <Fill index={i} progress={progress} color={colors.controlOn} />
            </View>
            {isTablet && <Text style={[typography.label, { color: i === current ? colors.text : open ? colors.textSecondary : colors.textMuted }]}>{step}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

function Fill({ index, progress, color }: { index: number; progress: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0, Math.min(1, progress.get() - index)) }] }));
  return <Animated.View style={[styles.fill, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', marginRight: -6 },
  step: { flex: 1, paddingRight: 6, minHeight: TOUCH, justifyContent: 'center', gap: 6 },
  track: { height: 5, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 5, borderRadius: radius.pill, transformOrigin: 'left' },
});
