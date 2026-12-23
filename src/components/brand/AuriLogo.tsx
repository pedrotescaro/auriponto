import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { BRAND_LIGHT } from '@/theme/tokens';
import { MARK } from './mark';

export const BRAND_NAME = 'Auriponto';

interface AuriLogoProps {
  size?: number;
  backgroundColor?: string;
  rounded?: boolean;
  /** Cor do traço. O padrão claro é para fundos verdes. */
  color?: string;
  accent?: string;
}

export function BrandMark({ size, color = BRAND_LIGHT, accent }: { size: number; color?: string; accent?: string }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d={MARK.helix} fill={color} />
      <Path d={MARK.antihelix} fill={color} />
      <Circle cx={MARK.dot.x} cy={MARK.dot.y} r={MARK.dot.r} fill={accent ?? colors.lime} />
    </Svg>
  );
}

export function AuriLogo({ size = 96, backgroundColor = 'transparent', rounded = true, color, accent }: AuriLogoProps) {
  const framed = backgroundColor !== 'transparent';
  return (
    <View
      style={[styles.container, { width: size, height: size, backgroundColor, borderRadius: rounded ? size * 0.24 : 0 }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Logo ${BRAND_NAME}`}
    >
      <BrandMark size={framed ? size * 0.72 : size} color={color} accent={accent} />
    </View>
  );
}

/** O nome na letra da marca. */
export function BrandName({ size = 34, color = BRAND_LIGHT, style }: { size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text allowFontScaling={false} style={[styles.name, { fontSize: size, lineHeight: size * 1.28, letterSpacing: size * -0.03, color }, style]}>{BRAND_NAME}</Text>;
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontFamily: 'Outfit', fontWeight: '500' },
});
