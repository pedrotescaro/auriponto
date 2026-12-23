import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { motion } from '@/theme/motion';
import { TOUCH, typography } from '@/theme/tokens';

interface SegmentedProps<T extends string> {
  options: { key: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (key: T) => void;
  /** Nome do grupo para leitores de tela. */
  label?: string;
  /** Largura em que o seletor quebra de linha dentro de uma fileira. */
  basis?: number;
  /** Dentro de um cartão, o trilho precisa se separar do fundo. */
  inset?: boolean;
}

/** Escolha entre poucas opções. O fundo desliza até a opção tocada (Tabs Sliding, da Transitions.dev). */
export function Segmented<T extends string>({ options, value, onChange, label, basis = 150, inset }: SegmentedProps<T>) {
  const { colors } = useTheme();
  // Com a fonte do sistema maior, cada seletor passa a ocupar uma linha inteira.
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const position = useSharedValue(index);
  const step = width / options.length;
  useEffect(() => {
    position.set(reduced ? index : withTiming(index, motion.slide));
  }, [position, reduced, index]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: position.get() * step }] }));
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.wrap, { flexBasis: basis * Math.max(1, fontScale), backgroundColor: inset ? colors.surfaceMuted : colors.surface }]}>
      <Animated.View pointerEvents="none" style={[styles.slider, { backgroundColor: colors.neutralFill, width: Math.max(0, step - 6) }, slide]} />
      {options.map((option, i) => {
        const on = i === index;
        return (
          <Pressable key={option.key} accessibilityRole="radio" accessibilityLabel={option.label} aria-checked={on}
            style={styles.option} onPress={() => !on && onChange(option.key)}>
            {option.icon}
            <Text style={[typography.label, styles.text, { color: on ? colors.onNeutralFill : colors.textSecondary }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, flexShrink: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'stretch' },
  slider: { position: 'absolute', left: 3, top: 3, bottom: 3, borderRadius: 13 },
  option: { flex: 1, minHeight: TOUCH, gap: 7, paddingHorizontal: 4, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 12, flexShrink: 1, textAlign: 'center' },
});
