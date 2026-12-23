import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CheckSquare, Save, Square } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { Badge, Button, Card, Chip, ChipRow, ChipWrap, Notice, Input, ScaleSelector, SectionHeader } from '@/components/ui';
import { useAnamneses, usePatient } from '@/hooks/useAuriData';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, typography } from '@/theme/tokens';
import { Anamnesis, PregnancyStatus } from '@/types/domain';
import { goBack } from '@/utils/goBack';

const STEPS = ['Queixa & Histórico', 'Saúde & Medicamentos', 'Hábitos & Escalas', 'Auriculoterapia', 'Consentimento'];

export default function AnamnesisScreen() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const { data: history = [], isLoading } = useAnamneses(patientId);
  if (isLoading) return <SafeAreaView><Text>Carregando histórico…</Text></SafeAreaView>;
  return <HistoryForm key={patientId} patientId={patientId} history={history} />;
}

function HistoryForm({ patientId, history }: { patientId: string; history: Anamnesis[] }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);

  const { data: patient } = usePatient(patientId);
  const latest = history[0];

  const [step, setStep] = useState(0);
  const [chiefComplaint, setChiefComplaint] = useState(latest?.chief_complaint ?? '');
  const [clinicalHistory, setClinicalHistory] = useState(latest?.clinical_history ?? '');
  const [familyHistory, setFamilyHistory] = useState(latest?.family_history ?? '');
  const [medications, setMedications] = useState(latest?.medications ?? '');
  const [allergies, setAllergies] = useState(latest?.allergies ?? '');
  const [preexisting, setPreexisting] = useState(latest?.preexisting_conditions ?? '');
  const [surgeries, setSurgeries] = useState(latest?.previous_surgeries ?? '');
  const [pregnancy, setPregnancy] = useState<PregnancyStatus>(latest?.pregnancy_status ?? 'not_applicable');
  const [sleepQuality, setSleepQuality] = useState(latest?.sleep_quality ?? 5);
  const [stressLevel, setStressLevel] = useState(latest?.stress_level ?? 5);
  const [painIntensity, setPainIntensity] = useState(latest?.pain_intensity ?? 5);
  const [dietNotes, setDietNotes] = useState(latest?.diet_notes ?? '');
  const [physicalActivity, setPhysicalActivity] = useState(latest?.physical_activity ?? '');
  const [sensitivity, setSensitivity] = useState(latest?.auricular_sensitivity ?? '');
  const [previousExp, setPreviousExp] = useState(latest?.previous_auriculotherapy ?? '');
  const [goals, setGoals] = useState(latest?.treatment_goals ?? '');
  const [profNotes, setProfNotes] = useState(latest?.professional_notes ?? '');
  const [consentChecked, setConsentChecked] = useState(false);

  const handleSave = async (status: 'draft' | 'completed') => {
    if (!profile || !patientId) return;
    if (status === 'completed' && chiefComplaint.trim().length < 3) {
      showToast('Falta a queixa principal.', 'warning');
      setStep(0);
      return;
    }
    if (status === 'completed' && !consentChecked) {
      showToast('Marque o consentimento para concluir a anamnese.', 'warning');
      return;
    }

    let consentId: string | null = null;
    if (status === 'completed' && consentChecked) {
      const c = await auriRepository.recordConsent(
        patientId,
        'clinical_care',
        true,
        profile.id,
        profile.role,
        'Consentimento registrado junto à anamnese.'
      );
      consentId = c.id;
    }

    const saved = await auriRepository.saveAnamnesis(
      {
        patient_id: patientId,
        status,
        chief_complaint: chiefComplaint.trim() || 'Rascunho sem queixa informada',
        clinical_history: clinicalHistory,
        family_history: familyHistory,
        medications,
        allergies,
        preexisting_conditions: preexisting,
        previous_surgeries: surgeries,
        pregnancy_status: pregnancy,
        sleep_quality: sleepQuality,
        stress_level: stressLevel,
        diet_notes: dietNotes,
        physical_activity: physicalActivity,
        pain_intensity: painIntensity,
        auricular_sensitivity: sensitivity,
        previous_auriculotherapy: previousExp,
        treatment_goals: goals,
        professional_notes: profNotes,
        informed_consent_id: consentId,
      },
      profile.id,
      profile.role
    );

    queryClient.invalidateQueries({ queryKey: ['anamneses', patientId] });
    queryClient.invalidateQueries({ queryKey: ['consents', patientId] });
    showToast(
      status === 'draft'
        ? `Rascunho v${saved.version} salvo (histórico preservado).`
        : `Anamnese v${saved.version} concluída!`,
      'success'
    );
    if (status === 'completed') goBack(`/patients/${patientId}`);
  };

  return (
    <Screen back="Prontuário" reading>

        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Anamnese em etapas</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {patient?.full_name ?? 'Paciente'} · Próxima versão: v{(history[0]?.version ?? 0) + 1} (preserva histórico)
        </Text>

        {/* Barra de progresso */}
        <ChipRow items={STEPS.map((label, idx) => ({ key: label, label: `${idx + 1}. ${label}`, active: step === idx, onPress: () => setStep(idx) }))} />

        {pregnancy === 'yes' || pregnancy === 'suspected' ? (
          <Notice tone="warning" title="Gestação informada ou em suspeita" text="Peça avaliação obstétrica antes de escolher os pontos." />
        ) : null}

        <Card style={{ gap: 14 }}>
          {step === 0 ? (
            <>
              <Input label="Queixa principal *" value={chiefComplaint} onChangeText={setChiefComplaint} multiline placeholder="Descreva o motivo principal do acompanhamento..." />
              <Input label="Histórico clínico" value={clinicalHistory} onChangeText={setClinicalHistory} multiline />
              <Input label="Histórico familiar" value={familyHistory} onChangeText={setFamilyHistory} multiline />
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Input label="Medicamentos em uso" value={medications} onChangeText={setMedications} multiline />
              <Input label="Alergias (ex.: adesivo/esparadrapo, metais)" value={allergies} onChangeText={setAllergies} />
              <Input label="Condições preexistentes" value={preexisting} onChangeText={setPreexisting} multiline />
              <Input label="Cirurgias anteriores" value={surgeries} onChangeText={setSurgeries} />
              <View style={{ gap: 6 }}>
                <Text style={[typography.label, { color: colors.textSecondary }]}>Gestação (quando aplicável)</Text>
                <ChipWrap>
                  {(
                    [
                      ['not_applicable', 'Não aplicável'],
                      ['no', 'Não'],
                      ['yes', 'Sim'],
                      ['suspected', 'Suspeita'],
                      ['unknown', 'Não sabe'],
                    ] as [PregnancyStatus, string][]
                  ).map(([val, lbl]) => (
                    <Chip key={val} label={lbl} active={pregnancy === val} onPress={() => setPregnancy(val)} />
                  ))}
                </ChipWrap>
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <ScaleSelector label="Qualidade do sono (0–10)" value={sleepQuality} onChange={setSleepQuality} lowLabel="Muito ruim" highLabel="Excelente" />
              <ScaleSelector label="Nível de estresse (0–10)" value={stressLevel} onChange={setStressLevel} lowLabel="Baixo" highLabel="Muito alto" />
              <ScaleSelector label="Intensidade da dor (EVA 0–10)" value={painIntensity} onChange={setPainIntensity} lowLabel="Sem dor" highLabel="Máxima" />
              <Input label="Alimentação" value={dietNotes} onChangeText={setDietNotes} multiline />
              <Input label="Atividade física" value={physicalActivity} onChangeText={setPhysicalActivity} />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Input label="Sensibilidade auricular" value={sensitivity} onChangeText={setSensitivity} placeholder="Ex.: discreta, moderada, regiões sensíveis..." />
              <Input label="Experiências anteriores com auriculoterapia" value={previousExp} onChangeText={setPreviousExp} multiline />
              <Input label="Objetivos do acompanhamento" value={goals} onChangeText={setGoals} multiline />
              <Input label="Observações profissionais" value={profNotes} onChangeText={setProfNotes} multiline />
            </>
          ) : null}

          {step === 4 ? (
            <>
              <SectionHeader title="Consentimento informado" subtitle="Obrigatório para concluir a anamnese" />
              <Notice
                text="A auriculoterapia é uma prática complementar e não substitui diagnóstico nem tratamento médico. Os dados da pessoa ficam protegidos pela LGPD."
              />
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consentChecked }} onPress={() => setConsentChecked((v) => !v)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: TOUCH }}>
                {consentChecked ? <CheckSquare size={22} color={colors.controlOn} /> : <Square size={22} color={colors.textMuted} />}
                <Text style={[typography.body, { color: colors.text, flex: 1 }]}>
                  Confirmo que o consentimento informado foi obtido e explicado ao paciente.
                </Text>
              </Pressable>
            </>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            {step > 0 ? (
              <Button label="Anterior" variant="outline" style={{ flex: 1 }} onPress={() => setStep(step - 1)} />
            ) : null}
            {step < STEPS.length - 1 ? (
              <Button label="Próxima etapa" variant="forest" style={{ flex: 1 }} onPress={() => setStep(step + 1)} />
            ) : (
              <Button label="Concluir anamnese" variant="forest" style={{ flex: 1 }} onPress={() => handleSave('completed')} />
            )}
          </View>
          <Button
            label="Salvar rascunho"
            variant="secondary"
            icon={<Save size={15} color={colors.heading} />}
            onPress={() => handleSave('draft')}
          />
        </Card>

        {history.length > 0 ? (
          <Card style={{ gap: 8 }}>
            <SectionHeader title="Histórico de alterações preservado" />
            {history.map((h) => (
              <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                  v{h.version} — {new Date(h.created_at).toLocaleString('pt-BR')}
                </Text>
                <Badge label={h.status === 'completed' ? 'Concluída' : 'Rascunho'} tone={h.status === 'completed' ? 'success' : 'warning'} />
              </View>
            ))}
          </Card>
        ) : null}
    </Screen>
  );
}
