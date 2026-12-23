import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, FileText, Lock, Printer } from 'lucide-react-native';
import { Columns, Screen } from '@/components/ui/Screen';
import { Button, Card, ChipRow, ModalSheet, Notice, SectionHeader } from '@/components/ui';
import { ProtocolPicker } from '@/components/protocols/ProtocolPicker';
import { ReportPreview } from '@/components/reports/ReportPreview';
import { useAnamneses, useConsents, useEvolutions, usePatients, usePoints, useProtocols, useSessions } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { buildPdfHtml, generateAndSharePdf, PdfDocumentType } from '@/services/pdf/pdfGenerator';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';

const DOC_LIST: { type: PdfDocumentType; label: string; hint: string; requiresPatient: boolean }[] = [
  { type: 'session_report', label: 'Relatório de atendimento', hint: 'Mapa da orelha, pontos e avaliação', requiresPatient: true },
  { type: 'auricular_map', label: 'Mapa dos pontos usados', hint: 'A orelha com os pontos do atendimento', requiresPatient: true },
  { type: 'evolution_report', label: 'Evolução', hint: 'Dor, sono, estresse e bem-estar', requiresPatient: true },
  { type: 'consolidated_report', label: 'Relatório de acompanhamento', hint: 'Resumo do paciente até hoje', requiresPatient: true },
  { type: 'session_history', label: 'Histórico de atendimentos', hint: 'Todos os atendimentos em uma tabela', requiresPatient: true },
  { type: 'anamnesis', label: 'Anamnese', hint: 'Queixa, histórico e hábitos', requiresPatient: true },
  { type: 'patient_sheet', label: 'Ficha cadastral', hint: 'Dados de contato', requiresPatient: true },
  { type: 'consent_term', label: 'Termo de consentimento', hint: 'Para assinar, com o que já foi aceito', requiresPatient: true },
  { type: 'protocol_sheet', label: 'Ficha de protocolo', hint: 'Pontos e lugares, sem dados de paciente', requiresPatient: false },
];
const BY_SESSION: PdfDocumentType[] = ['session_report', 'auricular_map'];

export default function ReportsScreen() {
  const { colors } = useTheme();
  const { isDesktop, height } = useResponsive();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);
  const canPatients = canAccessRealPatients(profile?.role);
  const docs = DOC_LIST.filter((d) => !d.requiresPatient || canPatients);
  // No computador, tocar no modelo mostra a prévia. No celular, já segue para emitir.
  const preview = isDesktop && Platform.OS === 'web';

  const { data: patients = [] } = usePatients();
  const { data: protocols = [] } = useProtocols();
  const { data: points = [] } = usePoints();

  const [patientId, setPatientId] = useState('');
  const activePatientId = patientId || patients[0]?.id || '';
  const { data: anamneses = [] } = useAnamneses(activePatientId || undefined);
  const { data: sessions = [] } = useSessions(activePatientId || undefined);
  const { data: evolutions = [] } = useEvolutions(activePatientId || undefined);
  const { data: consents = [] } = useConsents(activePatientId || undefined);
  const [docType, setDocType] = useState<PdfDocumentType>(docs[0].type);
  const [sessionId, setSessionId] = useState('');
  const [protocolId, setProtocolId] = useState('');
  const [sheet, setSheet] = useState<'confirm' | 'protocol' | null>(null);

  const patient = patients.find((p) => p.id === activePatientId) ?? null;
  const session = sessions.find((s) => s.id === sessionId) ?? sessions[0] ?? null;
  const protocol = protocols.find((p) => p.id === protocolId) ?? null;
  const doc = DOC_LIST.find((d) => d.type === docType)!;
  const catalog = useMemo(() => new Map(points.map((p) => [p.id, p])), [points]);
  const missing = BY_SESSION.includes(docType) && !session ? 'Este paciente ainda não tem atendimentos.'
    : docType === 'protocol_sheet' && !protocol ? 'Escolha um protocolo.' : null;

  const build = (type: PdfDocumentType, chosen = protocol) => buildPdfHtml(type, {
    professional: profile, patient, anamnesis: anamneses[0] ?? null, session, sessions, evolutions, consents, protocol: chosen, points,
  });

  const emit = async (type: PdfDocumentType, chosen = protocol) => {
    if (!profile) return;
    const needsPatient = type !== 'protocol_sheet';
    setSheet(null);
    const res = await generateAndSharePdf(build(type, chosen));
    await auriRepository.logEvent(profile.id, profile.role, 'PDF_GENERATED', 'reports', needsPatient ? activePatientId || null : null, { docType: type });
    showToast(res.message, res.ok ? 'success' : 'danger');
  };

  const choose = (type: PdfDocumentType) => {
    setDocType(type);
    if (type === 'protocol_sheet') setSheet('protocol');
    else if (!preview) {
      if (BY_SESSION.includes(type) && !session) showToast('Este paciente ainda não tem atendimentos.', 'warning');
      else setSheet('confirm');
    }
  };

  const options = <>
    {canPatients && patients.length > 0 && (
      <Card style={{ gap: 10 }}>
        <SectionHeader title="Paciente" />
        <ChipRow bleed={16} items={patients.map((p) => ({ key: p.id, label: p.full_name, active: activePatientId === p.id, onPress: () => { setPatientId(p.id); setSessionId(''); } }))} />
        {sessions.length > 1 && BY_SESSION.includes(docType) && <>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Atendimento</Text>
          <ChipRow bleed={16} items={sessions.map((s) => ({
            key: s.id, label: new Date(s.session_date).toLocaleDateString('pt-BR'), active: s.id === session?.id, onPress: () => setSessionId(s.id),
          }))} />
        </>}
      </Card>
    )}
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      {docs.map((item, i) => {
        const on = preview && item.type === docType;
        return (
          <Pressable key={item.type} accessibilityRole="button" aria-current={on || undefined} onPress={() => choose(item.type)}
            style={({ pressed }) => [styles.row, {
              borderTopWidth: i ? 1 : 0, borderTopColor: colors.border, backgroundColor: on ? colors.rowSelected : 'transparent', opacity: pressed ? 0.7 : 1,
            }]}>
            <FileText size={19} color={colors.tint} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{item.label}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{item.hint}</Text>
            </View>
            {item.requiresPatient && <Lock size={14} color={colors.textMuted} />}
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
        );
      })}
    </Card>
    <Notice quiet text="Os modelos com cadeado têm dados de saúde. Cada emissão fica no histórico." />
  </>;

  return (
    <Screen root back="Voltar" title="Relatórios" subtitle="Escolha o modelo, confira e salve em PDF">
      {preview ? <Columns from="desktop" ratio={[1, 1.45]} left={options} right={<>
        <View style={styles.previewBar}>
          <Text style={[typography.h3, { color: colors.text, flex: 1 }]}>{docType === 'protocol_sheet' && protocol ? protocol.name : doc.label}</Text>
          {docType === 'protocol_sheet' && <Button label="Trocar protocolo" variant="outline" onPress={() => setSheet('protocol')} />}
          <Button label="Imprimir ou salvar PDF" variant="forest" icon={<Printer size={16} />} disabled={Boolean(missing)}
            onPress={() => (doc.requiresPatient ? setSheet('confirm') : emit(docType))} />
        </View>
        {missing
          ? <Card style={styles.empty}><Text style={[typography.body, { color: colors.textSecondary }]}>{missing}</Text></Card>
          : <ReportPreview html={build(docType)} title={`Prévia: ${doc.label}`} height={Math.max(480, height - 210)} />}
      </>} /> : options}

      <ModalSheet visible={sheet === 'confirm'} title={doc.label} onClose={() => setSheet(null)}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          Este documento tem dados de saúde{patient ? ` de ${patient.full_name}` : ''}. Quem vai receber está autorizado?
        </Text>
        <Button label="Sim, emitir PDF" variant="forest" icon={<Printer size={16} />} onPress={() => emit(docType)} />
        <Button label="Cancelar" variant="outline" onPress={() => setSheet(null)} />
      </ModalSheet>
      <ModalSheet visible={sheet === 'protocol'} title="Qual protocolo?" onClose={() => setSheet(null)}>
        <ProtocolPicker protocols={protocols} catalog={catalog} onPick={(p) => {
          setProtocolId(p.id);
          if (preview) setSheet(null);
          else void emit('protocol_sheet', p);
        }} />
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH, paddingHorizontal: 16, paddingVertical: 11 },
  previewBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, minHeight: TOUCH },
  empty: { minHeight: 240, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
});
