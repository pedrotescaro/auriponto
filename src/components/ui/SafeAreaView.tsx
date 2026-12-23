import type { PropsWithChildren } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, useSafeAreaInsets } from 'react-native-safe-area-context';

const ALL: Edge[] = ['top', 'right', 'bottom', 'left'];

/**
 * Área segura lida do provider, já certa no primeiro quadro.
 * A versão nativa mede depois de montar e o cabeçalho pula ao abrir a tela.
 */
export function SafeAreaView({ edges = ALL, style, children }: PropsWithChildren<{ edges?: Edge[]; style?: StyleProp<ViewStyle> }>) {
  const insets = useSafeAreaInsets();
  const { padding = 0 } = StyleSheet.flatten(style) ?? {};
  const base = typeof padding === 'number' ? padding : 0;
  const pad = (edge: Edge) => base + (edges.includes(edge) ? insets[edge] : 0);
  return (
    <View style={[style, { paddingTop: pad('top'), paddingRight: pad('right'), paddingBottom: pad('bottom'), paddingLeft: pad('left') }]}>
      {children}
    </View>
  );
}
