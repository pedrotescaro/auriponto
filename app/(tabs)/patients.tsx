import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Lock, Search, UserPlus, Users } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Avatar, Badge, Card, EmptyState, Input, Skeleton } from '@/components/ui';
import { AuriCurvedHeader, HeaderAction } from '@/components/ui/AuriCurvedHeader';
import { useDockSpace } from '@/components/navigation/AuriFloatingTabBar';
import { PatientRecord } from '@/components/patients/PatientRecord';
import { usePatients } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { useAuthStore } from '@/store/authStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';
import { PatientStatus } from '@/types/domain';

const STATUS_META: Record<PatientStatus, { label: string; tone: 'sage' | 'success' | 'info' | 'neutral' }> = {
  active: { label: 'Ativo', tone: 'success' },
  monitoring: { label: 'Em acompanhamento', tone: 'sage' },
  discharged: { label: 'Alta', tone: 'info' },
  archived: { label: 'Arquivado', tone: 'neutral' },
};

export default function PatientsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { page, isTablet, short } = useResponsive();
  const dockSpace = useDockSpace();
  const profile = useAuthStore((s) => s.profile);
  const canPatients = canAccessRealPatients(profile?.role);
  // Lista à esquerda e prontuário à direita.
  const split = isTablet && !short && canPatients;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'all'>('all');

  const { data: patients = [], isLoading } = usePatients();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.full_name} ${p.phone ?? ''} ${p.email ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [patients, search, statusFilter]);

  const current = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;
  const header = (
    <AuriCurvedHeader
      title="Pacientes"
      subtitle={canPatients ? 'Prontuários de demonstração' : 'Acesso restrito'}
      tabs={
        canPatients
          ? [
              { key: 'all', label: 'Todos' },
              { key: 'monitoring', label: 'Em curso' },
              { key: 'active', label: 'Ativos' },
              { key: 'archived', label: 'Arquivados' },
            ]
          : undefined
      }
      activeTab={statusFilter}
      onTabChange={(k) => setStatusFilter(k as PatientStatus | 'all')}
      rightSlot={canPatients ? <HeaderAction label="Novo" accessibilityLabel="Novo paciente" icon={UserPlus} onPress={() => router.push('/patients/new')} /> : undefined}
    />
  );
  const list = !canPatients ? (
    <EmptyState
      icon={<Lock size={24} color={colors.warning} />}
      title="Prontuários indisponíveis para este perfil"
      description="Por segurança e conformidade LGPD, perfis de Estudante, Revisor Clínico e Administrador não possuem acesso indiscriminado a dados de pacientes."
      actionLabel="Explorar Atlas"
      onAction={() => router.push('/(tabs)/atlas')}
    />
  ) : (
    <>
      <Input
        placeholder="Nome, telefone ou e-mail"
        value={search}
        onChangeText={setSearch}
        leftIcon={<Search size={18} color={colors.textMuted} />}
      />

      {isLoading ? (
        <View style={{ gap: 10 }}>
          <Skeleton height={76} radiusVal={16} />
          <Skeleton height={76} radiusVal={16} />
          <Skeleton height={76} radiusVal={16} />
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={24} color={colors.tint} />}
          title="Nenhum paciente encontrado"
          description="Ajuste os filtros de busca ou cadastre um novo paciente."
          actionLabel="Cadastrar paciente"
          onAction={() => router.push('/patients/new')}
        />
      ) : (
        <View style={{ gap: 10 }}>
          {filtered.map((pat) => {
            const meta = STATUS_META[pat.status];
            return (
              <Card
                key={pat.id}
                onPress={() => (split ? setSelectedId(pat.id) : router.push(`/patients/${pat.id}`))}
                style={split && pat.id === current?.id ? { ...styles.card, backgroundColor: colors.rowSelected } : styles.card}
              >
                <Avatar name={pat.full_name} size={46} tone={pat.status === 'monitoring' ? 'sage' : 'champagne'} />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {pat.full_name}
                  </Text>
                  <Text style={[typography.caption, { color: split && pat.id === current?.id ? colors.textSecondary : colors.textMuted }]}>
                    {pat.phone || pat.email || pat.profession || 'Sem contato'}
                  </Text>
                  <Badge label={meta.label} tone={meta.tone} />
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </Card>
            );
          })}
        </View>
      )}
    </>
  );

  if (split) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          {header}
          <View style={[page, styles.split]}>
            <ScrollView style={[pageScroll, { flex: 1 }]} contentContainerStyle={[styles.column, { paddingBottom: dockSpace }]} keyboardShouldPersistTaps="handled">{list}</ScrollView>
            <ScrollView key={current?.id} style={[pageScroll, { flex: 1.35 }]} contentContainerStyle={[styles.column, { paddingBottom: dockSpace }]} keyboardShouldPersistTaps="handled">
              {current && <PatientRecord id={current.id} />}
            </ScrollView>
          </View>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView style={[pageScroll, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: dockSpace }}>
        {header}
        <View style={[page, { paddingTop: 12, gap: 12 }]}>{list}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  split: { flex: 1, flexDirection: 'row', gap: 8 },
  column: { paddingTop: 14, paddingHorizontal: 4, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
});
