import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, RefreshCw } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, typography } from '@/theme/tokens';
import { Button } from './index';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Ocorreu um erro inesperado.' };
  }

  componentDidCatch(error: Error) {
    console.warn('[Auriponto ErrorBoundary]', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <Failure message={this.state.message} onRetry={() => this.setState({ hasError: false, message: '' })} />;
  }
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <AlertTriangle size={36} color={colors.danger} />
        <Text style={[typography.h3, { color: colors.text, textAlign: 'center' }]}>Algo saiu do esperado</Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>{message}</Text>
        <Button label="Recarregar tela" icon={<RefreshCw size={16} />} onPress={onRetry} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { borderRadius: radius.lg, padding: 24, width: '100%', maxWidth: 420, alignItems: 'center', gap: 12, borderWidth: 1 },
});
