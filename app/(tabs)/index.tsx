import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import {
  ArrowUpRight, BookOpen, Calendar, ChevronRight, Clock, FileText, MessageCircle, Stethoscope, UserPlus,
} from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { DashboardAreaChart } from '@/components/charts/Charts';
import { Avatar, Badge, Card, SectionHeader, Skeleton } from '@/components/ui';
import { HeaderDiagonalWatermark } from '@/components/ui/AuriCurvedHeader';
import { CardGrid, Columns } from '@/components/ui/Screen';
import { useDockSpace } from '@/components/navigation/AuriFloatingTabBar';
import { useAppointments, useAuditLogs, useFavorites, usePatients, useProtocols, useSessions } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { auditLabel } from '@/data/auditLabels';
import { useTranslation } from '@/i18n';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { useAuthStore } from '@/store/authStore';
import { motion } from '@/theme/motion';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { HEADER_RADIUS, TITLE_SCALE, TOUCH, radius, spacing, typography } from '@/theme/tokens';

import { sessionSeries, type PeriodKey } from '@/data/sessionSeries';
import { AuriLogo } from '@/components/brand/AuriLogo';
import { IntroPart, useIntroPart } from '@/components/brand/introStage';

export default function DashboardScreen() {
  const headerPart = useIntroPart('header');
  const { colors } = useTheme();
  const { t, language } = useTranslation();
  const router = useRouter();
  const { contentMaxWidth, gutters, page, gap, height, isTablet, isDesktop } = useResponsive();
  const { fontScale } = useWindowDimensions();
  const dockSpace = useDockSpace();
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const canPatients = canAccessRealPatients(profile?.role);

  const compact = height < 740;
  const [period, setPeriod] = useState<PeriodKey>('month');

  const { data: patients = [] } = usePatients();
  const { data: sessions = [], isPending: sessionsPending } = useSessions();
  const { data: appointments = [], isPending: appointmentsPending } = useAppointments();
  const { data: protocols = [] } = useProtocols();
  const { data: favorites = [] } = useFavorites();
  const { data: auditLogs = [] } = useAuditLogs();

  const scheduledAppointments = appointments.filter(
    (a) => !a.is_blocked && (a.status === 'scheduled' || a.status === 'confirmed') && new Date(a.ends_at) >= new Date()
  );
  const monitoringPatients = patients.filter((p) => p.status === 'monitoring');

  const favProtocolIds = new Set(
    favorites.filter((f) => f.target_type === 'protocol').map((f) => f.target_id)
  );
  const favoriteProtocols = protocols.filter((p) => favProtocolIds.has(p.id));

  const chartSeries = useMemo(() => sessionSeries(
    sessions.filter((session) => session.status === 'completed').map((s) => s.session_date), period
  ), [sessions, period]);
  const completed = chartSeries.reduce((sum, item) => sum + item.value, 0);
  const periodDays = { week: 7, month: 30, quarter: 90, year: 365 }[period];
  const english = language === 'en-US';
  const chartHeight = compact && !isTablet ? 72 : isTablet ? 136 : 101;

  const nameParts = (profile?.full_name ?? 'Profissional').split(' ');
  const firstName =
    /^dr(a)?\.$/i.test(nameParts[0] ?? '') && nameParts[1]
      ? `${nameParts[0]} ${nameParts[1]}`
      : nameParts[0] ?? 'Profissional';

  const formatApptDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // No celular a lista fica no conteúdo; a partir de 600 ela sobe para o lado do gráfico.
  const upcoming = (onHeader: boolean) => {
    const ink = onHeader ? colors.onHeader : colors.text;
    const soft = onHeader ? colors.onHeaderMuted : colors.textSecondary;
    const line = onHeader ? colors.headerControlBorder : colors.border;
    return (
      <View style={{ gap: 12 }}>
        <View style={styles.sectionRow}>
          <Text accessibilityRole="header" style={[typography.h3, { color: ink, flex: 1 }]}>{t.dashboard.upcomingAppointments}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push('/agenda')} style={styles.sectionLink}>
            <Text style={[typography.label, { color: onHeader ? colors.lime : colors.accent }]}>{t.dashboard.openAgenda}</Text>
          </Pressable>
        </View>
        {appointmentsPending && <Skeleton height={104} radiusVal={16} color={onHeader ? colors.headerSkeleton : undefined} />}
        {!appointmentsPending && scheduledAppointments.length === 0 && <Text style={[typography.body, { color: soft }]}>Nenhum horário agendado.</Text>}
        {scheduledAppointments.slice(0, onHeader ? 2 : 3).map((appt) => {
          const name = patients.find(patient => patient.id === appt.patient_id)?.full_name;
          return <Card key={appt.id} style={onHeader ? { gap: 12, backgroundColor: colors.headerControl, borderColor: line, borderWidth: 1 } : { gap: 12 }} onPress={() => router.push('/agenda')}>
            <View style={styles.listCard}>
              <Avatar name={name ?? appt.title} size={43} tone="sage" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.h3, { color: ink }]}>{name ?? appt.title}</Text>
                <Text style={[typography.caption, { color: soft }]}>{name ? appt.title.replace(' — ' + name.replace(/ \(Fictício\)$/i, ''), '') : appt.status}</Text>
              </View>
              <ChevronRight size={20} color={soft} />
            </View>
            <View style={[styles.listCard, { flexWrap: 'wrap', borderTopWidth: 1, paddingTop: 11, borderColor: line, gap: 6 }]}>
              <Clock size={15} color={soft} />
              <Text style={[typography.caption, { color: soft, flexGrow: 1, flexShrink: 1 }]}>{formatApptDate(appt.starts_at)} · {appt.duration_minutes} min</Text>
              <Text style={[typography.label, { color: onHeader ? colors.onHeader : colors.tint }]}>{appt.status === 'confirmed' ? 'Confirmado' : 'Agendado'}</Text>
            </View>
          </Card>;
        })}
      </View>
    );
  };

  const numbers = (
    <>
      <View style={{ marginTop: compact ? 12 : 22 }}>
        {sessionsPending ? <View style={{ height: 38 * fontScale, justifyContent: 'center' }}><Skeleton width={190} height={26} color={colors.headerSkeleton} /></View> : (
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.display, { color: colors.onHeader }]}>
            {completed} {english ? 'sessions' : completed === 1 ? 'atendimento' : 'atendimentos'}
          </Text>
        )}
        <Text style={[styles.heroSub, { color: colors.onHeaderMuted }]}>{english ? 'Last ' + periodDays + ' days' : 'Últimos ' + periodDays + ' dias'}</Text>
      </View>
      <View style={{ marginTop: 6 }} accessible accessibilityLabel={sessionsPending ? 'Carregando atendimentos' : chartSeries.map(d => d.label + ', ' + d.value).join('. ')}>
        {sessionsPending
          ? <View style={{ height: chartHeight + Math.ceil(16.5 * Math.max(1, fontScale)), paddingTop: 16, paddingBottom: 4 }}><Skeleton height={chartHeight - 8} radiusVal={14} color={colors.headerSkeleton} /></View>
          : <DashboardAreaChart data={chartSeries} height={chartHeight} />}
      </View>
      <View style={styles.periodRow}>
        {(['week', 'month', 'quarter', 'year'] as PeriodKey[]).map((key) => (
          <PeriodPill key={key} label={t.dashboard[key]} on={period === key} onPress={() => setPeriod(key)} />
        ))}
      </View>
    </>
  );

  const favorite = (
          <View style={{ gap: 10 }}>
            <SectionHeader
              title={t.dashboard.favoriteProtocols}
              actionLabel="Biblioteca"
              onAction={() => router.push('/(tabs)/protocols')}
            />
            <CardGrid columns={isDesktop ? 1 : undefined}>{favoriteProtocols.slice(0, isTablet ? 4 : 3).map((proto) => (
              <Card
                key={proto.id}
                onPress={() => router.push(`/protocols/${proto.id}`)}
                style={styles.listCard}
              >
                <View style={[styles.listIcon, { backgroundColor: colors.protectedSoft }]}>
                  <BookOpen size={18} color={colors.heading} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={2}>
                    {proto.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {proto.points.length} pontos · v{proto.current_version}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </Card>
            ))}</CardGrid>
          </View>
  );
  const activity = (
          <View style={{ gap: 10 }}>
            <SectionHeader title={t.dashboard.recentActivity} />
            <Card style={{ gap: 10 }}>
              {!auditLogs.length && <Text style={[typography.caption, { color: colors.textMuted }]}>Nenhuma atividade recente.</Text>}
              {auditLogs.slice(0, 4).map((log) => (
                <View key={log.id} style={styles.auditRow}>
                  <View style={[styles.auditDot, { backgroundColor: colors.tint }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.caption, { color: colors.text, fontWeight: '600' }]}>
                      {auditLabel(log.action)}
                    </Text>
                    <Text style={[typography.micro, { color: colors.textMuted }]}>
                      {new Date(log.created_at).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>
          </View>
  );
  // No computador cabe a lista: um clique a menos para abrir o prontuário.
  const recentPatients = (
    <View style={{ gap: 10 }}>
      <SectionHeader title={t.dashboard.totalPatients} actionLabel={t.dashboard.newPatient} onAction={() => router.push('/patients/new')} />
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {patients.filter((p) => p.status !== 'archived').slice(0, 5).map((patient, i) => {
          const last = sessions.filter((s) => s.patient_id === patient.id && s.status === 'completed').map((s) => s.session_date).sort().at(-1);
          return (
            <Pressable key={patient.id} accessibilityRole="button" onPress={() => router.push(`/patients/${patient.id}`)}
              style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.listCard, styles.personRow, {
                borderTopWidth: i ? 1 : 0, borderTopColor: colors.border, backgroundColor: pressed || hovered ? colors.surfaceMuted : 'transparent',
              }]}>
              <Avatar name={patient.full_name} size={40} tone="sage" />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>{patient.full_name}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {last ? `Último atendimento em ${new Date(last).toLocaleDateString('pt-BR')}` : 'Ainda sem atendimento'}
                </Text>
              </View>
              {patient.status === 'monitoring' && <Badge label="Em acompanhamento" tone="sage" />}
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          );
        })}
        {patients.length === 0 && <Text style={[typography.body, { color: colors.textSecondary, padding: 16 }]}>Nenhum paciente cadastrado.</Text>}
      </Card>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{patients.length} pacientes · {monitoringPatients.length} em acompanhamento</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView
        style={[pageScroll, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: dockSpace }}
      >
        <View ref={headerPart} collapsable={false} style={[styles.hero, gutters, { backgroundColor: colors.headerBg }, compact && { paddingTop: 12, paddingBottom: 16 }]}>
          <HeaderDiagonalWatermark />
          <View style={[styles.inner, { maxWidth: contentMaxWidth }]}>
            <View style={styles.heroTop}>
              <IntroPart part="mark"><AuriLogo size={42} /></IntroPart>
              <View style={{ flex: 1 }}>
                <Text accessibilityRole="header" style={[styles.heroGreeting, { color: colors.onHeader }]}>{t.dashboard.greeting}, {firstName}</Text>
                <Text style={[styles.heroSub, { color: colors.onHeaderMuted }]}>{t.roles[profile?.role ?? 'student']}{isDemo ? ' · ' + t.common.demoDataBadge : ''}</Text>
              </View>
              {canPatients && <Pressable onPress={() => router.push('/agenda')} accessibilityRole="button" accessibilityLabel="Abrir agenda"
                style={({ pressed }) => [styles.heroIconBtn, { borderColor: colors.headerControlBorder, backgroundColor: pressed ? colors.headerPressed : colors.headerButton }]}>
                <Calendar size={21} color={colors.onHeader} />
              </Pressable>}
            </View>
            {!canPatients ? <Text style={[typography.h2, { color: colors.onHeader, marginTop: 24 }]}>Área de estudo</Text>
              : isTablet ? <View style={{ flexDirection: 'row', gap: isDesktop ? 40 : 28 }}>
                <View style={{ flex: isDesktop ? 1.5 : 1.15, minWidth: 0 }}>{numbers}</View>
                <View style={{ flex: 1, minWidth: 0, paddingTop: 14 }}>{upcoming(true)}</View>
              </View> : numbers}
          </View>
        </View>

        <View style={[page, styles.content]}>
          <View style={{ flexDirection: 'row', gap }}>
            <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/atlas')}
              style={({ pressed }) => [styles.action, { backgroundColor: pressed ? colors.limePressed : colors.lime }]}>
              <View style={styles.topLine}>
                <AuriLogo size={41} backgroundColor={colors.logoTile} />
                <ArrowUpRight size={22} color={colors.onLime} />
              </View>
              <Text style={[typography.h3, { color: colors.onLime }]}>{t.dashboard.openAtlas}</Text>
            </Pressable>
            {canPatients && <Pressable accessibilityRole="button" onPress={() => router.push('/sessions/new')}
              style={({ pressed }) => [styles.action, { backgroundColor: pressed ? colors.rowSelected : colors.surface }]}>
              <View style={styles.topLine}>
                <Stethoscope size={29} color={colors.heading} />
                <ArrowUpRight size={22} color={colors.textMuted} />
              </View>
              <Text style={[typography.h3, { color: colors.text }]}>{english ? 'New session' : 'Nova sessão'}</Text>
            </Pressable>}
            {isDesktop && <Pressable accessibilityRole="button" onPress={() => router.push('/assistant')}
              style={({ pressed }) => [styles.action, { backgroundColor: pressed ? colors.rowSelected : colors.surface }]}>
              <View style={styles.topLine}>
                <MessageCircle size={28} color={colors.heading} />
                <ArrowUpRight size={22} color={colors.textMuted} />
              </View>
              <Text style={[typography.h3, { color: colors.text }]}>{english ? 'Ask the assistant' : 'Perguntar ao assistente'}</Text>
            </Pressable>}
          </View>

          {isDesktop ? <Columns from="desktop" ratio={[1.25, 1]} left={canPatients ? recentPatients : favorite} right={<>
            {canPatients && favorite}
            {activity}
          </>} /> : <>
          {canPatients && <>
            {!isTablet && upcoming(false)}
            <SectionHeader title={t.dashboard.totalPatients} actionLabel={t.dashboard.newPatient} onAction={() => router.push('/patients/new')} />
            <CardGrid>
              <Card onPress={() => router.push('/(tabs)/patients')} style={styles.listCard}>
                <UserPlus color={colors.tint} size={22} />
                <Text style={[typography.bodyMedium, { flex: 1, color: colors.text }]}>{patients.length} pacientes · {monitoringPatients.length} em acompanhamento</Text>
                <ChevronRight size={20} color={colors.textMuted} />
              </Card>
              <Card onPress={() => router.push('/sessions')} style={styles.listCard}>
                <Calendar color={colors.tint} size={22} />
                <Text style={[typography.bodyMedium, { flex: 1, color: colors.text }]}>{sessions.filter(item => item.status === 'completed').length} realizados · {scheduledAppointments.length} agendados</Text>
                <ChevronRight size={20} color={colors.textMuted} />
              </Card>
            </CardGrid>
          </>}
          <Card onPress={() => router.push('/assistant')} style={styles.listCard}>
            <MessageCircle color={colors.tint} size={21} />
            <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}>Assistente educacional</Text>
            <ChevronRight size={20} color={colors.textMuted} />
          </Card>

          {favorite}
          {/* Acessos extras */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Card onPress={() => router.push('/reports')} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <FileText size={20} color={colors.tint} />
              <Text style={[typography.label, { color: colors.text }]}>Relatórios PDF</Text>
            </Card>
            <Card onPress={() => router.push('/references')} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <BookOpen size={20} color={colors.tint} />
              <Text style={[typography.label, { color: colors.text }]}>Referências</Text>
            </Card>
          </View>
          {activity}
          </>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** O verde acende e apaga junto com a onda do gráfico. */
function PeriodPill({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const lit = useSharedValue(on ? 1 : 0);
  useEffect(() => { lit.set(reduced ? Number(on) : withTiming(Number(on), motion.slide)); }, [lit, on, reduced]);
  const fill = useAnimatedStyle(() => ({ opacity: lit.get() }));
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={styles.periodHit}>
      <View style={[styles.periodPill, { borderColor: colors.headerControlBorder, backgroundColor: colors.headerControl }]}>
        <Animated.View style={[styles.periodFill, { backgroundColor: colors.lime }, fill]} />
        <Text style={[typography.label, { color: on ? colors.onLime : colors.onHeader }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderBottomLeftRadius: HEADER_RADIUS,
    borderBottomRightRadius: HEADER_RADIUS,
    paddingTop: 20,
    paddingBottom: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  inner: { width: '100%', alignSelf: 'center' },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroGreeting: { ...typography.h2, fontWeight: '800', letterSpacing: -0.3 },
  heroSub: { ...typography.caption, marginTop: 2 },
  heroIconBtn: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionLink: { minHeight: TOUCH, minWidth: TOUCH, justifyContent: 'center', alignItems: 'flex-end' },
  periodRow: { maxWidth: 520, width: '100%', flexDirection: 'row', flexWrap: 'wrap', columnGap: 7, marginTop: 12 },
  periodHit: { flexGrow: 1, minWidth: TOUCH, minHeight: TOUCH, justifyContent: 'center' },
  periodPill: { minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: radius.pill, borderWidth: 1 },
  periodFill: { position: 'absolute', top: -1, right: -1, bottom: -1, left: -1, borderRadius: radius.pill },
  action: { flex: 1, gap: 10, padding: 14, borderRadius: 21, justifyContent: 'space-between' },
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 41 },
  content: { paddingTop: spacing.lg, gap: 20 },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personRow: { paddingHorizontal: 16, paddingVertical: 12, minHeight: 64 },
  auditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  auditDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
