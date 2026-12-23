import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Archive,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lock,
  ShieldCheck,
  Stethoscope,
  Trash2,
} from 'lucide-react-native';
import { useQueryClient } from '@tanstack/react-query';
import { PatientEvolutionPanel } from '@/components/evolution/PatientEvolutionPanel';
import { Avatar, Badge, Button, Card, Notice, ChipRow, EmptyState, ModalSheet, SectionHeader, Skeleton } from '@/components/ui';
import { getPatientStatusLabel, getPregnancyStatusLabel } from '@/data/educationalSeed';
import { useAnamneses, useConsents, useEvolutions, usePatient, usePoints, useSessions } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { buildPdfHtml, generateAndSharePdf, PdfDocumentType } from '@/services/pdf/pdfGenerator';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';
import { ConsentType } from '@/types/domain';

const TAB_ITEMS = [
  { key: 'overview', label: 'Visão geral' },
  { key: 'anamnesis', label: 'Anamnese' },
  { key: 'sessions', label: 'Atendimentos' },
  { key: 'evolution', label: 'Evolução' },
  { key: 'documents', label: 'Documentos' },
];

const CONSENT_LABELS: Record<ConsentType, string> = {
  clinical_care: 'Termo de atendimento complementar',
  sensitive_data_lgpd: 'Tratamento de dados sensíveis (LGPD)',
  clinical_photography: 'Registro fotográfico auricular',
  report_sharing: 'Compartilhamento de relatórios',
};

/** Prontuário completo. Usado na tela própria e ao lado da lista em telas largas. */
export function PatientRecord({ id, onBack }: { id: string; onBack?: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { gap } = useResponsive();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);

  const [tab, setTab] = useState('overview');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [lgpdModal, setLgpdModal] = useState<PdfDocumentType | null>(null);

  const { data: patient, isPending } = usePatient(id);
  const { data: anamneses = [] } = useAnamneses(id);
  const { data: sessions = [] } = useSessions(id);
  const { data: catalog = [] } = usePoints();
  const { data: evolutions = [] } = useEvolutions(id);
  const { data: consents = [] } = useConsents(id);

  if (!canAccessRealPatients(profile?.role)) {
    return (
      <EmptyState
        icon={<Lock size={24} color={colors.warning} />}
        title="Acesso negado"
        description="Seu perfil não possui permissão para visualizar prontuários."
        actionLabel={onBack && 'Voltar'}
        onAction={onBack}
      />
    );
  }

  if (isPending) return <><Skeleton height={164} radiusVal={16} /><Skeleton height={48} radiusVal={16} /><Skeleton height={320} radiusVal={16} /></>;

  if (!patient) {
    return (
      <EmptyState
        icon={<ClipboardList size={24} color={colors.tint} />}
        title="Paciente não encontrado"
        description="O registro pode ter sido removido ou não pertence à sua clínica."
        actionLabel={onBack && 'Voltar'}
        onAction={onBack}
      />
    );
  }

  const latestAnamnesis = anamneses[0] ?? null;

  const handleToggleArchive = async () => {
    if (!profile) return;
    const nextStatus = patient.status === 'archived' ? 'active' : 'archived';
    await auriRepository.setPatientStatus(patient.id, nextStatus, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['patients'] });
    queryClient.invalidateQueries({ queryKey: ['patient', patient.id] });
    showToast(nextStatus === 'archived' ? 'Paciente arquivado.' : 'Paciente reativado.', 'info');
  };

  const handleDelete = async () => {
    if (!profile || deleting) return;
    setDeleting(true);
    try {
      await auriRepository.deletePatient(patient.id, profile.id, profile.role);
      setConfirmDelete(false);
      showToast('Paciente excluído.', 'success');
      onBack?.();
      await queryClient.invalidateQueries();
    } catch {
      showToast('Não foi possível excluir. Tente de novo.', 'danger');
      setDeleting(false);
    }
  };

  const handleConsentToggle = async (type: ConsentType, currentlyGranted: boolean) => {
    if (!profile) return;
    await auriRepository.recordConsent(patient.id, type, !currentlyGranted, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['consents', patient.id] });
    showToast(!currentlyGranted ? 'Consentimento registrado.' : 'Consentimento revogado.', 'success');
  };

  const handleExportPdf = async (docType: PdfDocumentType) => {
    if (!profile) return;
    const html = buildPdfHtml(docType, {
      professional: profile,
      patient,
      anamnesis: latestAnamnesis,
      session: sessions[0] ?? null,
      sessions,
      evolutions,
      consents,
      points: catalog,
    });
    const res = await generateAndSharePdf(html);
    await auriRepository.logEvent(profile.id, profile.role, 'PDF_EXPORTED', 'patients', patient.id, { docType });
    setLgpdModal(null);
    showToast(res.message, res.ok ? 'success' : 'danger');
  };

  const latestConsentStatus = (type: ConsentType) =>
    consents.find((c) => c.consent_type === type)?.granted ?? false;

  return (
    <View style={{ gap }}>
        {/* Cabeçalho do prontuário */}
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar name={patient.full_name} size={58} tone="forest" />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[typography.h2, { color: colors.text }]}>{patient.full_name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {patient.profession || 'Profissão não informada'} · {patient.phone || 'Sem telefone'}
              </Text>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                <Badge label={getPatientStatusLabel(patient.status)} tone="sage" />
                {patient.is_fictional_demo ? <Badge label="Fictício" tone="champagne" /> : null}
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button
              label="Iniciar atendimento"
              variant="forest"
              icon={<Stethoscope size={15} />}
              style={{ flexGrow: 1 }}
              onPress={() => router.push(`/sessions/new?patientId=${patient.id}`)}
            />
            <Button
              label={patient.status === 'archived' ? 'Reativar' : 'Arquivar'}
              variant="outline"
              icon={<Archive size={15} color={colors.text} />}
              style={{ flexGrow: 1 }}
              onPress={handleToggleArchive}
            />
            <Button
              label="Excluir"
              variant="outline"
              icon={<Trash2 size={15} color={colors.danger} />}
              style={{ flexGrow: 1 }}
              onPress={() => setConfirmDelete(true)}
            />
          </View>
        </Card>

        <ModalSheet visible={confirmDelete} title="Excluir paciente?" onClose={() => setConfirmDelete(false)}>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {patient.full_name} será apagado deste aparelho, com anamnese, atendimentos, horários e evolução. Não dá para desfazer. Para só tirar da lista, use Arquivar.
          </Text>
          <Button label={deleting ? 'Excluindo…' : 'Excluir paciente'} variant="danger" disabled={deleting} onPress={handleDelete} />
          <Button label="Manter paciente" variant="outline" onPress={() => setConfirmDelete(false)} />
        </ModalSheet>

        <ChipRow items={TAB_ITEMS.map((item) => ({ ...item, active: tab === item.key, onPress: () => setTab(item.key) }))} />

        {/* ABA 1: Visão geral */}
        {tab === 'overview' ? (
          <View style={{ gap: 12 }}>
            <Card style={{ gap: 8 }}>
              <SectionHeader title="Dados cadastrais" />
              <InfoRow label="Nascimento" value={patient.birth_date ?? '—'} />
              <InfoRow label="E-mail" value={patient.email ?? '—'} />
              <InfoRow label="Telefone" value={patient.phone ?? '—'} />
              <InfoRow label="Endereço" value={patient.address ?? '—'} />
              <InfoRow
                label="Contato de emergência"
                value={`${patient.emergency_contact_name ?? '—'} ${patient.emergency_contact_phone ?? ''}`}
              />
              <InfoRow label="Cadastro" value={new Date(patient.created_at).toLocaleDateString('pt-BR')} />
            </Card>
            <Card style={{ gap: 6 }}>
              <SectionHeader title="Observações" />
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                {patient.notes || 'Sem observações registradas.'}
              </Text>
            </Card>
            <Card style={{ gap: 10 }}>
              <SectionHeader title="Consentimentos LGPD" subtitle="Gerencie autorizações ativas" />
              {(['clinical_care', 'sensitive_data_lgpd', 'clinical_photography', 'report_sharing'] as ConsentType[]).map(
                (ct) => {
                  const granted = latestConsentStatus(ct);
                  return (
                    <View key={ct} style={styles.consentRow}>
                      <ShieldCheck size={18} color={granted ? colors.success : colors.textMuted} />
                      <Text style={[typography.caption, styles.consentText, { color: colors.text }]}>
                        {CONSENT_LABELS[ct]}
                      </Text>
                      <Button
                        label={granted ? 'Revogar' : 'Registrar'}
                        size="sm"
                        variant={granted ? 'outline' : 'secondary'}
                        onPress={() => handleConsentToggle(ct, granted)}
                      />
                    </View>
                  );
                }
              )}
            </Card>
          </View>
        ) : null}

        {/* ABA 2: Anamnese */}
        {tab === 'anamnesis' ? (
          <View style={{ gap: 12 }}>
            <Button
              label={latestAnamnesis ? 'Nova versão / Atualizar anamnese' : 'Preencher anamnese'}
              variant="forest"
              onPress={() => router.push(`/anamnesis/${patient.id}`)}
            />
            {latestAnamnesis ? (
              <Card style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    Versão atual (v{latestAnamnesis.version})
                  </Text>
                  <Badge
                    label={latestAnamnesis.status === 'completed' ? 'Concluída' : 'Rascunho'}
                    tone={latestAnamnesis.status === 'completed' ? 'success' : 'warning'}
                  />
                </View>
                <InfoRow label="Queixa principal" value={latestAnamnesis.chief_complaint} />
                <InfoRow label="Alergias" value={latestAnamnesis.allergies || 'Nenhuma relatada'} />
                <InfoRow label="Medicamentos" value={latestAnamnesis.medications || 'Nenhum'} />
                <InfoRow label="Gestação" value={getPregnancyStatusLabel(latestAnamnesis.pregnancy_status)} />
                <InfoRow
                  label="Escalas"
                  value={`Dor ${latestAnamnesis.pain_intensity}/10 · Sono ${latestAnamnesis.sleep_quality}/10 · Estresse ${latestAnamnesis.stress_level}/10`}
                />
                <InfoRow label="Objetivos" value={latestAnamnesis.treatment_goals || '—'} />
              </Card>
            ) : (
              <EmptyState
                icon={<ClipboardList size={24} color={colors.tint} />}
                title="Anamnese ainda não registrada"
                description="Preencha o formulário em etapas antes de iniciar os atendimentos."
                actionLabel="Iniciar anamnese"
                onAction={() => router.push(`/anamnesis/${patient.id}`)}
              />
            )}
            {anamneses.length > 1 ? (
              <Card style={{ gap: 8 }}>
                <SectionHeader title="Histórico de versões preservado" />
                {anamneses.map((a) => (
                  <Text key={a.id} style={[typography.caption, { color: colors.textSecondary }]}>
                    • v{a.version} ({a.status}) — {new Date(a.created_at).toLocaleString('pt-BR')}
                  </Text>
                ))}
              </Card>
            ) : null}
          </View>
        ) : null}

        {/* ABA 3: Atendimentos */}
        {tab === 'sessions' ? (
          <View style={{ gap: 10 }}>
            <Button
              label="Registrar novo atendimento"
              variant="forest"
              icon={<Stethoscope size={15} />}
              onPress={() => router.push(`/sessions/new?patientId=${patient.id}`)}
            />
            {sessions.length === 0 ? (
              <EmptyState
                icon={<Stethoscope size={24} color={colors.tint} />}
                title="Sem atendimentos registrados"
                description="Inicie o primeiro atendimento para registrar pontos, materiais e snapshot do protocolo."
              />
            ) : (
              sessions.map((s) => (
                <Card key={s.id} onPress={() => router.push(`/sessions/${s.id}`)} style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between' }}>
                    <Text style={[typography.label, { color: colors.tint }]}>
                      {new Date(s.session_date).toLocaleDateString('pt-BR')}
                    </Text>
                    <Badge label={`${s.points.length} pontos`} tone="sage" />
                  </View>
                  <Text style={[typography.h3, { color: colors.text }]}>
                    {s.protocol_snapshot.protocol_name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {s.current_complaint || 'Sem queixa descrita'}
                  </Text>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {s.final_assessment_summary}
                  </Text>
                </Card>
              ))
            )}
          </View>
        ) : null}

        {/* ABA 4: Evolução */}
        {tab === 'evolution' ? (
          <PatientEvolutionPanel evolutions={evolutions} sessions={sessions} />
        ) : null}

        {/* ABA 5: Documentos */}
        {tab === 'documents' ? (
          <View style={{ gap: 10 }}>
            <Notice
              title="Contém dados de saúde"
              text="Antes de compartilhar, confirme quem vai receber e se a pessoa autorizou."
            />
            {(
              [
                ['patient_sheet', 'Ficha cadastral (PDF)'],
                ['anamnesis', 'Anamnese completa (PDF)'],
                ['session_history', 'Histórico de sessões (PDF)'],
                ['evolution_report', 'Relatório de evolução (PDF)'],
                ['auricular_map', 'Mapa auricular da última sessão (PDF)'],
                ['consent_term', 'Termo de consentimento LGPD (PDF)'],
                ['consolidated_report', 'Relatório consolidado (PDF)'],
              ] as [PdfDocumentType, string][]
            ).map(([docType, label]) => (
              <Card key={docType} onPress={() => setLgpdModal(docType)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <FileText size={20} color={colors.tint} />
                <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}>{label}</Text>
                <Badge label="Exportar" tone="forest" />
              </Card>
            ))}
          </View>
        ) : null}

      <ModalSheet
        visible={Boolean(lgpdModal)}
        title="Proteção de Dados (LGPD)"
        onClose={() => setLgpdModal(null)}
      >
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          Este documento contém dados pessoais sensíveis de saúde de {patient.full_name}. Ao prosseguir, a emissão será registrada na trilha de auditoria.
        </Text>
        <Button
          label="Confirmar emissão protegida"
          variant="forest"
          icon={<CheckCircle2 size={16} />}
          onPress={() => lgpdModal && handleExportPdf(lgpdModal)}
        />
        <Button label="Cancelar" variant="outline" onPress={() => setLgpdModal(null)} />
      </ModalSheet>
    </View>
  );
}

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={[typography.micro, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  consentRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  consentText: { flexGrow: 1, flexShrink: 1, flexBasis: 130 },
});
