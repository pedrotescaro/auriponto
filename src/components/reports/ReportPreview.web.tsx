import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

/** O documento como vai sair no papel, antes de imprimir. */
export function ReportPreview({ html, title, height }: { html: string; title: string; height: number }) {
  const { colors, shadows } = useTheme();
  return (
    <View style={[{ height, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }, shadows.sm]}>
      <iframe title={title} srcDoc={html} sandbox="" style={{ width: '100%', height: '100%', border: 0, display: 'block' }} />
    </View>
  );
}
