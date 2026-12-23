import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layoutFor } from '@/theme/layout';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  return useMemo(() => {
    const layout = layoutFor(width, height);
    const paddingLeft = layout.gutter + left;
    const paddingRight = layout.gutter + right;
    return {
      ...layout,
      width,
      height,
      /** Margem lateral já somada à área segura, para celular na horizontal. */
      gutters: { paddingLeft, paddingRight },
      /** Coluna central de uma tela: largura máxima e margens da faixa atual. */
      page: { width: '100%', alignSelf: 'center', maxWidth: layout.contentMaxWidth + paddingLeft + paddingRight, paddingLeft, paddingRight } as const,
      reading: { width: '100%', alignSelf: 'center', maxWidth: layout.readingMaxWidth + paddingLeft + paddingRight, paddingLeft, paddingRight } as const,
    };
  }, [width, height, left, right]);
}
