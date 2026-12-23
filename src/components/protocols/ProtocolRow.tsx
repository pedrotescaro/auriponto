import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, HeartPulse } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';
import type { Protocol } from '@/types/domain';

/** Protocolo em uma linha: a condição e, logo embaixo, os pontos por escrito. */
export function ProtocolRow({ protocol, names, onPress, first, action }: {
  protocol: Protocol; names: string[]; onPress: () => void; first?: boolean; action?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const reviewed = protocol.review_status === 'verified';
  return (
    <View style={[styles.line, { borderTopWidth: first ? 0 : 1, borderTopColor: colors.border }]}>
    <Pressable accessibilityRole="button" onPress={onPress}
      accessibilityLabel={`${protocol.name}. ${reviewed ? 'Revisado' : 'Em revisão'}. Pontos: ${names.join(', ')}`}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.soft : 'transparent' }]}>
      <View style={styles.text}>
        <View style={styles.title}>
          <Text style={[typography.bodyMedium, styles.name, { color: colors.text }]}>{protocol.name}</Text>
          {protocol.medical_alert && <HeartPulse size={15} color={colors.warning} accessibilityLabel="Pede avaliação médica" />}
          {reviewed && <Text style={[typography.micro, { color: colors.success }]}>Revisado</Text>}
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{names.join(' · ')}</Text>
      </View>
      {!action && <ChevronRight size={18} color={colors.textMuted} />}
    </Pressable>
    {action}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', marginHorizontal: -10 },
  row: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH, paddingVertical: 11, paddingHorizontal: 10, borderRadius: radius.sm },
  text: { flex: 1, minWidth: 0, gap: 1 },
  title: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  name: { fontWeight: '700', flexShrink: 1 },
});
