import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, Check, Lock, Search } from 'lucide-react-native';
import { PointList } from '@/components/atlas/PointList';
import { PointsStage, sessionRows } from '@/components/sessions/PointsStage';
import { StepBar } from '@/components/sessions/StepBar';
import { useSessionPoints } from '@/components/sessions/useSessionPoints';
import { Avatar, Button, Card, Chip, ChipWrap, EmptyState, Input, Notice, ScaleSelector, SectionHeader, Skeleton } from '@/components/ui';
import { CardGrid, Columns, Screen } from '@/components/ui/Screen';
import { getMaterialLabel, getPatientStatusLabel, getPregnancyStatusLabel } from '@/data/educationalSeed';
import { plain } from '@/data/protocolSearch';
import { useAnamneses, useConsents, usePatients, usePoints, useProtocols } from '@/hooks/useAuriData';
import { useScrollAnchor } from '@/hooks/useScrollAnchor';
import { canAccessRealPatients, canTryInSession } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, typography } from '@/theme/tokens';
import type { AuricularPoint, MaterialType, Protocol } from '@/types/domain';
import { goBack } from '@/utils/goBack';

const STEPS = ['Paciente', 'Queixa', 'Pontos', 'Aplicação', 'Resposta', 'Revisão'];
const TITLES = [
  'Quem você vai atender?',
  'Como a pessoa chegou hoje?',
  'Quais pontos usar?',
  'Como você aplicou?',
  'Como a pessoa saiu?',
  'Confira antes de salvar',
];
const [PATIENT, COMPLAINT, POINTS, APPLY, RESPONSE, REVIEW] = STEPS.keys();
const MATERIALS: MaterialType[] = ['seed', 'sphere', 'crystal', 'needle', 'custom'];
const RETURNS = [null, 7, 14, 30];

type Params = { patientId?: string; protocolId?: string; appointmentId?: string };
type Scores = { pain: number; stress: number; sleep: number; wellbeing: number };
const SCALES: { key: keyof Scores; label: string; low: string; high: string }[] = [
  { key: 'pain', label: 'Dor', low: 'Sem dor', high: 'Pior dor' },
  { key: 'stress', label: 'Estresse', low: 'Calmo', high: 'Muito alto' },
  { key: 'sleep', label: 'Sono', low: 'Muito ruim', high: 'Ótimo' },
  { key: 'wellbeing', label: 'Bem-estar', low: 'Muito ruim', high: 'Ótimo' },
];

export default function NewSessionScreen() {
  const params = useLocalSearchParams<Params>();
  const router = useRouter();
  const { colors } = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const { data: protocols = [], isLoading } = useProtocols();
  const { data: catalog = [], isLoading: loadingPoints } = usePoints();
  if (!canAccessRealPatients(profile?.role)) {
    return (
      <Screen back="Voltar" reading>
        <EmptyState icon={<Lock size={24} color={colors.warning} />} title="Só para profissionais" description="Seu perfil não registra atendimentos." actionLabel="Voltar" onAction={() => goBack('/sessions')} />
      </Screen>
    );
  }
  if (loadingPoints || isLoading) {
    return <Screen back="Cancelar"><Skeleton height={48} /><Skeleton height={280} radiusVal={20} /></Screen>;
  }
  return <SessionForm key={params.protocolId ?? 'manual'} params={params} protocols={protocols} catalog={catalog} />;
}

function Fact({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

function SessionForm({ params, protocols, catalog }: { params: Params; protocols: Protocol[]; catalog: AuricularPoint[] }) {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const showToast = useUiStore((s) => s.showToast);
  const clearToast = useUiStore((s) => s.clearToast);
  const { scrollRef, onScroll, anchorRef, reveal, toTop } = useScrollAnchor();

  const preset = protocols.find((p) => p.id === params.protocolId && canTryInSession(p, isDemo));
  const session = useSessionPoints(catalog, preset);

  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [patientId, setPatientId] = useState(params.patientId ?? '');
  const [search, setSearch] = useState('');
  const [complaint, setComplaint] = useState('');
  const [before, setBefore] = useState<Scores>({ pain: 5, stress: 5, sleep: 5, wellbeing: 5 });
  // Só guarda o que mudou: sem resposta, o depois é igual ao antes, e não uma melhora inventada.
  const [changed, setChanged] = useState<Partial<Scores>>({});
  const after: Scores = { ...before, ...changed };
  const [customMaterial, setCustomMaterial] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [guidance, setGuidance] = useState('Limpar a orelha com cuidado, sem esfregar. Retirar se houver dor ou irritação.');
  const [response, setResponse] = useState('');
  const [adverse, setAdverse] = useState('');
  const [notes, setNotes] = useState('');
  const [returnDays, setReturnDays] = useState<number | null>(7);
  const [saving, setSaving] = useState(false);

  const { data: patients = [] } = usePatients();
  const { data: anamneses = [] } = useAnamneses(patientId || undefined);
  const { data: consents = [] } = useConsents(patientId || undefined);
  const patient = patients.find((p) => p.id === patientId);
  const anamnesis = anamneses[0];
  const pregnancy = anamnesis?.pregnancy_status === 'yes' || anamnesis?.pregnancy_status === 'suspected';
  const photoConsent = consents.some((c) => c.consent_type === 'clinical_photography' && c.granted);
  const found = patients.filter((p) => plain(p.full_name).includes(plain(search)));
  const material = session.material === 'custom' ? customMaterial.trim() || 'Personalizado' : getMaterialLabel(session.material);

  const go = (next: number) => {
    if (next > PATIENT && !patient) {
      setStep(PATIENT);
      return showToast('Escolha um paciente para continuar.', 'warning');
    }
    if (next > POINTS && session.selected.length === 0) {
      setStep(POINTS);
      return showToast('Escolha pelo menos um ponto para continuar.', 'warning');
    }
    clearToast();
    setStep(next);
    setReached(Math.max(reached, next));
  };

  const addPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]?.uri) setPhotos((list) => [...list, res.assets[0].uri]);
  };

  const save = async () => {
    if (!profile || !patient || session.selected.length === 0) return go(REVIEW);
    setSaving(true);
    const scores = (s: Scores) => ({ pain_eva: s.pain, stress_score: s.stress, sleep_quality: s.sleep, wellbeing_score: s.wellbeing });
    try {
      const created = await auriRepository.createSession({
        patient_id: patientId,
        appointment_id: params.appointmentId ?? null,
        protocol_id: session.protocol?.id ?? null,
        current_complaint: complaint.trim() || 'Acompanhamento de rotina',
        laterality: session.laterality,
        selectedPoints: session.selected.map((p) => p.material_type === 'custom' ? { ...p, material_custom: material } : p),
        initial: scores(before),
        final: scores(after),
        guidance_given: guidance,
        patient_reported_response: response,
        adverse_events: adverse.trim() || 'Nenhum evento adverso relatado.',
        professional_notes: notes,
        photo_uris: photos,
        return_days: returnDays,
      }, profile.id, profile.role);
      for (const key of ['sessions', 'evolutions', 'appointments', 'audit-logs']) queryClient.invalidateQueries({ queryKey: [key] });
      showToast('Atendimento salvo.', 'success');
      router.replace(`/sessions/${created.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Não deu para salvar. Tente de novo.', 'danger');
      setSaving(false);
    }
  };

  const rows = sessionRows(session);
  const last = step === REVIEW;

  return (
    <Screen back="Cancelar" scrollKey={step} scrollRef={scrollRef} onScroll={onScroll} footer={<>
      {step > 0 && <Button label="Voltar" variant="outline" onPress={() => setStep(step - 1)} />}
      <View style={{ flex: 1 }} />
      {last
        ? <Button label="Salvar atendimento" loading={saving} icon={<Check size={17} />} onPress={save} />
        : <Button label="Continuar" onPress={() => go(step + 1)} />}
    </>}>
      <View style={{ gap: 6 }}>
        <StepBar steps={STEPS} current={step} reached={reached} onGo={go} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {[`Etapa ${step + 1} de ${STEPS.length}`, step > PATIENT && patient?.full_name, step < POINTS && preset && `Protocolo: ${preset.name}`].filter(Boolean).join(' · ')}
        </Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>{TITLES[step]}</Text>
      </View>

      {step === PATIENT && (patient ? (
        <Columns left={
          <Card style={styles.patient}>
            <Avatar name={patient.full_name} size={46} tone="sage" />
            <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 130 }}>
              <Text style={[typography.h3, { color: colors.text }]}>{patient.full_name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{getPatientStatusLabel(patient.status)}</Text>
            </View>
            <Button label="Trocar" size="sm" variant="secondary" onPress={() => setPatientId('')} />
          </Card>
        } right={anamnesis ? <>
          {pregnancy && <Notice tone="warning" title="Gestação informada ou em suspeita" text="Peça avaliação obstétrica antes de escolher os pontos." />}
          <Card style={{ gap: 10 }}>
            <SectionHeader title="Anamnese" />
            <Fact label="Queixa principal" value={anamnesis.chief_complaint} />
            <Fact label="Alergias" value={anamnesis.allergies || 'Nenhuma informada'} />
            <Fact label="Medicamentos" value={anamnesis.medications || 'Nenhum informado'} />
            <Fact label="Gestação" value={getPregnancyStatusLabel(anamnesis.pregnancy_status)} />
            <Button label="Abrir anamnese" size="sm" variant="outline" onPress={() => router.push(`/anamnesis/${patientId}`)} />
          </Card>
        </> : <>
          <Notice tone="warning" title="Ainda sem anamnese" text="Registre alergias, medicamentos e gestação antes de aplicar." />
          <Button label="Fazer anamnese" variant="outline" onPress={() => router.push(`/anamnesis/${patientId}`)} />
        </>} />
      ) : <>
        <Input placeholder="Buscar paciente" accessibilityLabel="Buscar paciente" value={search} onChangeText={setSearch} leftIcon={<Search size={18} color={colors.textMuted} />} />
        {found.length === 0 && <EmptyState icon={<Search size={24} color={colors.tint} />} title="Nenhum paciente encontrado" description="Confira o nome ou cadastre alguém novo." actionLabel="Cadastrar paciente" onAction={() => router.push('/patients/new')} />}
        <CardGrid>{found.map((p) => (
          <Card key={p.id} onPress={() => setPatientId(p.id)} style={styles.patient}>
            <Avatar name={p.full_name} size={46} tone="sage" />
            <View style={{ flex: 1 }}>
              <Text style={[typography.h3, { color: colors.text }]}>{p.full_name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{getPatientStatusLabel(p.status)}</Text>
            </View>
          </Card>
        ))}</CardGrid>
      </>)}

      {step === COMPLAINT && <Columns ratio={[1, 1.2]} left={
        <Card><Input label="Queixa de hoje" value={complaint} onChangeText={setComplaint} multiline placeholder="O que a pessoa contou hoje?" /></Card>
      } right={
        <Card style={{ gap: 18 }}>
          <SectionHeader title="Antes da aplicação" subtitle="De 0 a 10, como a pessoa se sente agora." />
          {SCALES.map((s) => <ScaleSelector key={s.key} label={s.label} value={before[s.key]} lowLabel={s.low} highLabel={s.high}
            onChange={(value) => setBefore({ ...before, [s.key]: value })} />)}
        </Card>
      } />}

      {step === POINTS && <>
        {pregnancy && <Notice tone="warning" title="Gestação informada ou em suspeita" text="Só escolha pontos depois da avaliação obstétrica." />}
        <PointsStage session={session} protocols={protocols} isDemo={isDemo} anchorRef={anchorRef} reveal={reveal} toTop={toTop} />
      </>}

      {step === APPLY && <Columns left={
        <Card style={{ gap: 12 }}>
          <SectionHeader title="Material" subtitle="Vale para todos os pontos." />
          <ChipWrap>{MATERIALS.map((m) => <Chip key={m} label={getMaterialLabel(m)} active={session.material === m} onPress={() => session.setMaterial(m)} />)}</ChipWrap>
          {session.material === 'custom' && <Input label="Qual material?" value={customMaterial} onChangeText={setCustomMaterial} />}
          <Input label="Orientações para casa" value={guidance} onChangeText={setGuidance} multiline />
        </Card>
      } right={
        <Card style={{ gap: 12 }}>
          <SectionHeader title="Fotos" subtitle="Opcional." />
          {!photoConsent && <Notice quiet tone="warning" text="Esta pessoa ainda não autorizou fotos clínicas. Registre o consentimento na ficha antes de fotografar." />}
          {photos.length > 0 && <View style={styles.photos}>{photos.map((uri) => <Image key={uri} source={{ uri }} style={styles.photo} accessibilityLabel="Foto do atendimento" />)}</View>}
          <Button label="Adicionar foto" variant="outline" disabled={!photoConsent} icon={<Camera size={16} />} onPress={addPhoto} />
        </Card>
      } />}

      {step === RESPONSE && <Columns ratio={[1.2, 1]} left={
        <Card style={{ gap: 18 }}>
          <SectionHeader title="Depois da aplicação" subtitle="Começa igual ao antes. Mude só o que mudou." />
          {SCALES.map((s) => <ScaleSelector key={s.key} label={`${s.label} (antes: ${before[s.key]})`} value={after[s.key]} lowLabel={s.low} highLabel={s.high}
            onChange={(value) => setChanged({ ...changed, [s.key]: value })} />)}
        </Card>
      } right={
        <Card style={{ gap: 14 }}>
          <Input label="O que a pessoa relatou" value={response} onChangeText={setResponse} multiline />
          <Input label="Intercorrências" value={adverse} onChangeText={setAdverse} multiline placeholder="Deixe vazio se não houve" />
          <Input label="Suas observações" value={notes} onChangeText={setNotes} multiline />
        </Card>
      } />}

      {step === REVIEW && <Columns left={<>
        <Card style={{ gap: 10 }}>
          <Fact label="Paciente" value={patient?.full_name ?? 'Não escolhido'} />
          <Fact label="Queixa" value={complaint.trim() || 'Acompanhamento de rotina'} />
          <Fact label="Protocolo" value={session.protocol?.name ?? 'Pontos escolhidos por você'} />
          <Fact label="Material" value={material} />
          <Fact label="Antes e depois" value={SCALES.map((s) => `${s.label}: ${before[s.key]} → ${after[s.key]}`).join('\n')} />
        </Card>
        <Card style={{ gap: 10 }}>
          <SectionHeader title="Retorno" subtitle={returnDays ? 'Entra na agenda ao salvar.' : 'Nenhum horário será criado.'} />
          <ChipWrap>{RETURNS.map((d) => <Chip key={String(d)} label={d ? `${d} dias` : 'Sem retorno'} active={returnDays === d} onPress={() => setReturnDays(d)} />)}</ChipWrap>
        </Card>
      </>} right={<>
        {session.protocol?.medical_alert && <Notice tone="warning" title="Antes de aplicar" text={session.protocol.medical_alert} />}
        <Card style={{ gap: 4 }}>
          <SectionHeader title={rows.length === 1 ? '1 ponto' : `${rows.length} pontos`} subtitle="Nome e lugar na orelha" />
          <PointList points={rows} free={session.protocol?.free_terms} />
        </Card>
        <Notice quiet text="Depois de salvo, este registro não muda, mesmo que o protocolo seja editado." />
      </>} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  patient: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: 88, height: 88, borderRadius: 12 },
});
