import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CreateClinicalItemModal } from '@/components/modals/CreateClinicalItemModal';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Rota isolada contendo exclusivamente o gatilho centralizado e o modal autocontido,
 * sem qualquer chrome de navegação, cabeçalho ou barra lateral.
 */
export default function QuickModalStandaloneScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <CreateClinicalItemModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
