import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Lock, Plus, Search, Stethoscope } from 'lucide-react-native';
import { CardGrid, Screen } from '@/components/ui/Screen';
import { Badge, Button, Card, EmptyState, Input } from '@/components/ui';
import { usePatients, useSessions } from '@/hooks/useAuriData';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, typography } from '@/theme/tokens';

export default function SessionsHistoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const canPatients = canAccessRealPatients(profile?.role);

  const [search, setSearch] = useState('');
  const { data: sessions = [] } = useSessions();
  const { data: patients = [] } = usePatients();

  const patientName = (pid: string) =>
    patients.find((p) => p.id === pid)?.full_name ?? 'Paciente';

  const filtered = sessions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${patientName(s.patient_id)} ${s.protocol_snapshot.protocol_name} ${s.current_complaint}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <Screen root back="Voltar">
        <View style={styles.header}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading, flexGrow: 1 }]}>Atendimentos</Text>
          {canPatients ? (
            <Button
              label="Novo"
              size="sm"
              variant="forest"
              icon={<Plus size={15} />}
              onPress={() => router.push('/sessions/new')}
            />
          ) : null}
        </View>

        {!canPatients ? (
          <EmptyState
            icon={<Lock size={24} color={colors.warning} />}
            title="Acesso restrito"
            description="Seu perfil não tem acesso ao histórico clínico de atendimentos."
          />
        ) : (
          <>
            <Input
              placeholder="Buscar por paciente, queixa ou protocolo..."
              value={search}
              onChangeText={setSearch}
              leftIcon={<Search size={18} color={colors.textMuted} />}
            />
            {filtered.length === 0 ? (
              <CardGrid><EmptyState
                icon={<Stethoscope size={24} color={colors.tint} />}
                title="Nenhum atendimento encontrado"
                description="Registre um atendimento para acompanhar a evolução."
                actionLabel="Iniciar atendimento"
                onAction={() => router.push('/sessions/new')}
              /></CardGrid>
            ) : (
              <CardGrid>{filtered.map((s) => (
                <Card key={s.id} onPress={() => router.push(`/sessions/${s.id}`)} style={{ flexGrow: 1, gap: 6 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={[typography.label, { color: colors.tint }]}>
                      {new Date(s.session_date).toLocaleDateString('pt-BR')}
                    </Text>
                    <Badge label={`${new Set(s.points.map((p) => p.point_id)).size} ${new Set(s.points.map((p) => p.point_id)).size === 1 ? 'ponto' : 'pontos'}`} tone="sage" />
                  </View>
                  <Text style={[typography.h3, { color: colors.text }]}>{patientName(s.patient_id)}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {s.protocol_snapshot.protocol_name}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={[typography.micro, { color: colors.textMuted, flex: 1 }]}>{s.final_assessment_summary}</Text>
                    <ChevronRight size={18} color={colors.textMuted} />
                  </View>
                </Card>
              ))}</CardGrid>
            )}
          </>
        )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
});
