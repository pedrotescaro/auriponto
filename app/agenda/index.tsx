import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ban, Calendar as CalendarIcon, CircleX, Ellipsis, Lock, Plus, Stethoscope, UserX } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { useQueryClient } from '@tanstack/react-query';
import { ActionMenu, Badge, Button, Card, Chip, ChipRow, ChipWrap, EmptyState, Input, ModalSheet, SectionHeader } from '@/components/ui';
import { AuriCurvedHeader, HeaderAction } from '@/components/ui/AuriCurvedHeader';
import { CardGrid } from '@/components/ui/Screen';
import { useAppointments, usePatients } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, TOUCH, typography } from '@/theme/tokens';
import { Appointment, AppointmentStatus } from '@/types/domain';
import { goBack } from '@/utils/goBack';

const STATUS_META: Record<AppointmentStatus, { label: string; tone: 'sage' | 'success' | 'info' | 'warning' | 'danger' | 'neutral' }> = {
  scheduled: { label: 'Agendado', tone: 'sage' },
  confirmed: { label: 'Confirmado', tone: 'success' },
  in_progress: { label: 'Em atendimento', tone: 'info' },
  completed: { label: 'Concluído', tone: 'neutral' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
  no_show: { label: 'Não compareceu', tone: 'warning' },
};

export default function AgendaScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, isDesktop } = useResponsive();
  const { bottom } = useSafeAreaInsets();
  const [menuFor, setMenuFor] = useState<Appointment | null>(null);
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);
  const canPatients = canAccessRealPatients(profile?.role);

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [showNewModal, setShowNewModal] = useState(false);
  const [isBlockedMode, setIsBlockedMode] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeStr, setTimeStr] = useState('15:00');
  const [duration, setDuration] = useState(45);

  const { data: appointments = [] } = useAppointments();
  const { data: patients = [] } = usePatients();

  const filtered = useMemo(() => {
    const now = new Date();
    return appointments.filter((a) => {
      const dt = new Date(a.starts_at);
      if (viewMode === 'day') {
        return dt.toDateString() === now.toDateString();
      }
      if (viewMode === 'week') {
        const diff = (dt.getTime() - now.getTime()) / 86400000;
        return diff >= -1 && diff <= 7;
      }
      return true;
    });
  }, [appointments, viewMode]);

  const handleCreate = async () => {
    if (!profile) return;
    if (!isBlockedMode && !selectedPatientId) {
      showToast('Escolha um paciente para agendar.', 'warning');
      return;
    }
    const iso = `${dateStr}T${timeStr}:00`;
    await auriRepository.saveAppointment(
      {
        patient_id: isBlockedMode ? null : selectedPatientId,
        title: title.trim() || (isBlockedMode ? 'Horário bloqueado' : 'Atendimento auriculoterapia'),
        starts_at: new Date(iso).toISOString(),
        duration_minutes: duration,
        is_blocked: isBlockedMode,
        block_reason: isBlockedMode ? title.trim() : undefined,
      },
      profile.id,
      profile.role
    );
    queryClient.invalidateQueries({ queryKey: ['appointments'] });
    setShowNewModal(false);
    setTitle('');
    showToast(isBlockedMode ? 'Horário bloqueado.' : 'Agendamento criado.', 'success');
  };

  const handleStatus = async (id: string, status: AppointmentStatus) => {
    if (!profile) return;
    await auriRepository.updateAppointmentStatus(id, status, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['appointments'] });
    showToast(`Agendamento: ${STATUS_META[status].label}.`, 'info');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView
        style={[pageScroll, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: bottom + 40 }}
      >
        <AuriCurvedHeader
          title="Agenda"
          onBack={isDesktop ? undefined : () => goBack()}
          tabs={
            canPatients
              ? [
                  { key: 'day', label: 'Hoje' },
                  { key: 'week', label: 'Semanal' },
                  { key: 'month', label: 'Todos' },
                ]
              : undefined
          }
          activeTab={viewMode}
          onTabChange={(k) => setViewMode(k as 'day' | 'week' | 'month')}
          rightSlot={canPatients ? <HeaderAction label="Novo" accessibilityLabel="Novo agendamento" icon={Plus} onPress={() => {
            setIsBlockedMode(false);
            setSelectedPatientId(patients[0]?.id ?? '');
            setShowNewModal(true);
          }} /> : undefined}
        />

        <View style={[page, { paddingTop: 12, gap: 12 }]}>
        {!canPatients ? (
          <EmptyState
            icon={<Lock size={24} color={colors.warning} />}
            title="Agenda indisponível para este perfil"
            description="A gestão de horários de pacientes é restrita a profissionais autorizados."
          />
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Chip
                label="Bloquear horário"
                active={false}
                icon={<Ban size={12} color={colors.warning} />}
                onPress={() => {
                  setIsBlockedMode(true);
                  setShowNewModal(true);
                }}
              />
            </View>

            {filtered.length === 0 ? (
              // Na grade, o quadro vazio tem a mesma largura de um cartão.
              <CardGrid><EmptyState
                icon={<CalendarIcon size={24} color={colors.tint} />}
                title={viewMode === 'day' ? 'Nada marcado para hoje' : viewMode === 'week' ? 'Nada marcado para esta semana' : 'Nenhum horário na agenda'}
                description="Toque em Novo para marcar um horário."
              /></CardGrid>
            ) : (
              <CardGrid>{filtered.map((appt) => {
                const meta = STATUS_META[appt.status];
                return (
                  <Card key={appt.id} style={{ flexGrow: 1, gap: 8, borderColor: appt.is_blocked ? colors.warning : colors.border }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={[typography.label, { color: colors.tint, flexShrink: 1 }]}>
                        {new Date(appt.starts_at).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · {appt.duration_minutes} min
                      </Text>
                      <Badge label={appt.is_blocked ? 'Bloqueio' : meta.label} tone={appt.is_blocked ? 'warning' : meta.tone} />
                    </View>
                    <Text style={[typography.h3, { color: colors.text }]}>{appt.title}</Text>
                    {appt.notes ? (
                      <Text style={[typography.caption, { color: colors.textMuted }]}>{appt.notes}</Text>
                    ) : null}

                    {!appt.is_blocked && appt.status !== 'completed' && appt.status !== 'cancelled' ? (
                      <View style={styles.actions}>
                        <Button
                          label="Atender"
                          size="sm"
                          variant="forest"
                          style={{ flexGrow: 1 }}
                          icon={<Stethoscope size={15} />}
                          onPress={() =>
                            router.push(`/sessions/new?patientId=${appt.patient_id}&appointmentId=${appt.id}`)
                          }
                        />
                        {appt.status === 'scheduled' || appt.status === 'no_show' ? (
                          <Button
                            label="Confirmar"
                            size="sm"
                            variant="secondary"
                            style={{ flexGrow: 1 }}
                            onPress={() => handleStatus(appt.id, 'confirmed')}
                          />
                        ) : null}
                        <Pressable accessibilityRole="button" accessibilityLabel={`Mais opções de ${appt.title}`} onPress={() => setMenuFor(appt)}
                          style={({ pressed }) => [styles.more, { backgroundColor: pressed ? colors.rowSelected : colors.controlQuiet, borderColor: colors.controlBorder }]}>
                          <Ellipsis size={20} color={colors.text} />
                        </Pressable>
                      </View>
                    ) : null}
                  </Card>
                );
              })}</CardGrid>
            )}
          </>
        )}
        </View>
      </ScrollView>

      <ActionMenu
        visible={Boolean(menuFor)}
        title={menuFor?.title ?? ''}
        onClose={() => setMenuFor(null)}
        items={menuFor ? [
          ...(menuFor.status === 'no_show' ? [] : [{ key: 'no_show', label: 'Faltou', icon: <UserX size={19} />, onPress: () => handleStatus(menuFor.id, 'no_show') }]),
          { key: 'cancel', label: 'Cancelar', icon: <CircleX size={19} />, danger: true, onPress: () => handleStatus(menuFor.id, 'cancelled') },
        ] : []}
      />

      <ModalSheet
        visible={showNewModal}
        title={isBlockedMode ? 'Bloquear horário' : 'Novo agendamento'}
        onClose={() => setShowNewModal(false)}
      >
        {!isBlockedMode ? (
          <View style={{ gap: 6 }}>
            <SectionHeader title="Paciente" />
            <ChipRow bleed={16} items={patients.map((p) => ({
              key: p.id, label: p.full_name.split(' ')[0], active: selectedPatientId === p.id, onPress: () => setSelectedPatientId(p.id),
            }))} />
          </View>
        ) : null}
        <Input
          label={isBlockedMode ? 'Motivo do bloqueio' : 'Título do atendimento'}
          value={title}
          onChangeText={setTitle}
          placeholder={isBlockedMode ? 'Ex.: Estudo científico / Almoço' : 'Sessão de acompanhamento'}
        />
        <Input label="Data (AAAA-MM-DD)" value={dateStr} onChangeText={setDateStr} />
        <Input label="Horário (HH:MM)" value={timeStr} onChangeText={setTimeStr} />
        <View style={{ gap: 6 }}>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Duração</Text>
          <ChipWrap>
            {[30, 45, 60].map((d) => (
              <Chip key={d} label={`${d} min`} active={duration === d} onPress={() => setDuration(d)} />
            ))}
          </ChipWrap>
        </View>
        <Button label={isBlockedMode ? 'Confirmar bloqueio' : 'Agendar sessão'} variant="forest" onPress={handleCreate} />
      </ModalSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 'auto', paddingTop: 4 },
  more: { width: TOUCH, height: TOUCH, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
