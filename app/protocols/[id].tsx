import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  Copy,
  Edit3,
  FileText,
  Heart,
  Share2,
  Stethoscope,
} from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Columns, Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { ProtocolEar } from '@/components/atlas/EarAtlasSvg';
import { pointCaption, PointList } from '@/components/atlas/PointList';
import { SIDE_LABEL } from '@/components/sessions/PointsStage';
import { placePoint, shortPlace } from '@/data/protocolSearch';
import { Badge, Button, Card, Notice, SectionHeader, Segmented } from '@/components/ui';
import { getEvidenceLabel, getMaterialLabel, getReferenceSystemName } from '@/data/educationalSeed';
import { useFavorites, usePoints, useProtocol, useProtocolVersions, useReferences } from '@/hooks/useAuriData';
import { useScrollAnchor } from '@/hooks/useScrollAnchor';
import { buildPdfHtml, generateAndSharePdf } from '@/services/pdf/pdfGenerator';
import { canAccess, canAccessRealPatients, canReviewClinicalContent, canTryInSession } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, spacing, typography } from '@/theme/tokens';
import { EarSide } from '@/types/domain';
import { goBack } from '@/utils/goBack';

export default function ProtocolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);

  const isDemo = useAuthStore((s) => s.isDemoMode);
  const [side, setSide] = useState<EarSide>('right');
  const { scrollRef, onScroll, anchorRef, reveal } = useScrollAnchor();
  const [activeId, setActiveId] = useState<string | null>(null);

  const { data: protocol } = useProtocol(id);
  const { data: allPoints = [] } = usePoints();
  const { data: versions = [] } = useProtocolVersions(id);
  const { data: references = [] } = useReferences();
  const { data: favorites = [] } = useFavorites();

  if (!protocol) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
        <Button label="Voltar" onPress={() => goBack('/protocols')} />
      </SafeAreaView>
    );
  }

  const isFav = favorites.some((f) => f.target_type === 'protocol' && f.target_id === protocol.id);
  const mappedPoints = protocol.points
    .map((pp) => allPoints.find((pt) => pt.id === pp.point_id))
    .filter((pt): pt is NonNullable<typeof pt> => Boolean(pt));
  const rows = protocol.points.flatMap((pp) => {
    const pt = allPoints.find((item) => item.id === pp.point_id);
    return pt ? [{ ...placePoint(pt, pp.source_terms), meta: `${SIDE_LABEL[pp.laterality]} · ${getMaterialLabel(pp.material_suggestion)}` }] : [];
  });
  const relatedRefs = references.filter((r) => protocol.reference_ids.includes(r.id));

  const canEdit = canAccess(profile?.role, 'create_custom_protocol') && (!protocol.is_system || canReviewClinicalContent(profile?.role));
  const canDuplicate = canAccess(profile?.role, 'create_custom_protocol');
  const canStartSession = canAccessRealPatients(profile?.role) && canTryInSession(protocol, isDemo);

  const handleDuplicate = async () => {
    if (!profile) return;
    const copy = await auriRepository.duplicateProtocol(protocol.id, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['protocols'] });
    showToast('Cópia criada em Protocolos personalizados.', 'success');
    router.replace(`/protocols/${copy.id}`);
  };

  const handleShare = async () => {
    const pointLines = rows.map((p) => `- ${p.title} (${p.code}): ${shortPlace(p.place)}`).concat((protocol.free_terms ?? []).map((t) => `- ${t.label}`)).join('\n');
    await Share.share({
      title: protocol.name,
      message: `Protocolo Auriponto (sem dados de pacientes)\n${protocol.name} — v${protocol.current_version}\nSistema: ${getReferenceSystemName(protocol.reference_system_code)}\nObjetivo: ${protocol.therapeutic_objective}\nPontos:\n${pointLines}\n\nAviso: apoio informacional sob avaliação do profissional habilitado.`,
    }).catch(() => undefined);
  };

  const handlePdf = async () => {
    const html = buildPdfHtml('protocol_sheet', { professional: profile, protocol, points: allPoints });
    const res = await generateAndSharePdf(html);
    showToast(res.message, res.ok ? 'success' : 'danger');
  };

  const handleVerify = async () => {
    if (!profile) return;
    await auriRepository.reviewProtocol(protocol.id, 'verified', profile.id, profile.full_name, profile.role);
    queryClient.invalidateQueries({ queryKey: ['protocol', protocol.id] });
    queryClient.invalidateQueries({ queryKey: ['protocols'] });
    showToast('Protocolo aprovado.', 'success');
  };

  return (
    <Screen back="Protocolos" scrollRef={scrollRef} onScroll={onScroll} right={
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Favoritar protocolo"
        accessibilityState={{ selected: isFav }}
        style={styles.heart}
        onPress={async () => {
          if (!profile) return;
          const added = await auriRepository.toggleFavorite(profile.id, 'protocol', protocol.id);
          queryClient.invalidateQueries({ queryKey: ['favorites'] });
          showToast(added ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.', 'info');
        }}
      >
        <Heart size={22} color={isFav ? colors.favorite : colors.textMuted} fill={isFav ? colors.favorite : 'transparent'} />
      </Pressable>
    }>

        <View style={{ gap: 6 }}>
          <Text style={[typography.label, { color: colors.tint }]}>
            {getReferenceSystemName(protocol.reference_system_code)} · Versão v{protocol.current_version}
          </Text>
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.display, { color: colors.heading }]}>{protocol.name}</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{[...rows.map((r) => r.title), ...(protocol.free_terms ?? []).map((t) => t.label)].join(' · ')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Badge
              label={protocol.review_status === 'verified' ? 'Revisado' : 'Em revisão'}
              tone={protocol.review_status === 'verified' ? 'success' : 'warning'}
            />
            <Badge label={getEvidenceLabel(protocol.evidence_level)} tone="info" />
          </View>
        </View>

        {protocol.medical_alert && <Notice tone="warning" title="Antes de aplicar" text={protocol.medical_alert} />}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {canStartSession ? (
            <Button
              label="Usar em atendimento"
              variant="forest"
              icon={<Stethoscope size={15} />}
              onPress={() => router.push(`/sessions/new?protocolId=${protocol.id}`)}
            />
          ) : null}
          {canEdit ? (
            <Button
              label="Editar"
              variant="outline"
              size="sm"
              icon={<Edit3 size={14} color={colors.text} />}
              onPress={() => router.push(`/protocols/${protocol.id}/edit`)}
            />
          ) : null}
          {canDuplicate ? (
            <Button
              label="Duplicar"
              variant="secondary"
              size="sm"
              icon={<Copy size={14} color={colors.heading} />}
              onPress={handleDuplicate}
            />
          ) : null}
          <Button
            label="PDF"
            variant="outline"
            size="sm"
            icon={<FileText size={14} color={colors.text} />}
            onPress={handlePdf}
          />
          <Button
            label="Compartilhar"
            variant="outline"
            size="sm"
            icon={<Share2 size={14} color={colors.text} />}
            onPress={handleShare}
          />
        </View>

        <Columns ratio={[1, 1.1]} left={<>
        <View style={{ flexDirection: 'row' }}>
          <Segmented label="Orelha mostrada" value={side} onChange={setSide} options={[{ key: 'right', label: 'Direita' }, { key: 'left', label: 'Esquerda' }]} />
        </View>

        <View ref={anchorRef} collapsable={false} style={{ gap: 8 }}>
        <ProtocolEar
          side={side}
          points={mappedPoints}
          selectedPointIds={mappedPoints.map((p) => p.id)}
          focusedId={activeId ?? undefined}
          footer={pointCaption(rows, activeId)}
          height={340}
          onSelectPoint={(pt) => setActiveId(pt.id === activeId ? null : pt.id)}
        />
        </View>
        </>} right={<>

        <Card style={{ gap: 4 }}>
          <SectionHeader title={rows.length === 1 ? '1 ponto' : `${rows.length} pontos`} subtitle="Toque num nome para ver onde ele fica." />
          <PointList points={rows} free={protocol.free_terms} activeId={activeId} onSelect={(pid) => { setActiveId(pid === activeId ? null : pid); if (pid !== activeId) reveal(); }}
            renderActions={(row) => <Button label="Abrir ficha do ponto" size="sm" variant="ghost" style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} onPress={() => router.push(`/points/${row.id}`)} />} />
          {(protocol.source_notes ?? []).map((note) => <Notice key={note} quiet text={note} />)}
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Objetivo terapêutico" />
          <Text style={[typography.body, { color: colors.text }]}>{protocol.therapeutic_objective}</Text>
          <SectionHeader title="Descrição" />
          <Text style={[typography.body, { color: colors.textSecondary }]}>{protocol.description}</Text>
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Materiais e orientações" />
          <Text style={[typography.body, { color: colors.text }]}>
            {protocol.materials.join(', ')}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {protocol.application_guidelines}
          </Text>
          <Text style={[typography.label, { color: colors.warning, marginTop: 6 }]}>Precauções</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>{protocol.precautions}</Text>
          <Text style={[typography.label, { color: colors.danger, marginTop: 6 }]}>Contraindicações</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>{protocol.contraindications}</Text>
        </Card>

        {relatedRefs.length > 0 ? (
          <Card style={{ gap: 8 }}>
            <SectionHeader title="Referências científicas" />
            {relatedRefs.map((r) => (
              <Text key={r.id} style={[typography.caption, { color: colors.textSecondary }]}>
                • {r.title} ({r.publication_year || 'sem data'}){r.pmid ? ` · PMID ${r.pmid}` : ''}
              </Text>
            ))}
          </Card>
        ) : null}

        <Card style={{ gap: 6 }}>
          <SectionHeader title="Revisão e histórico de versões" />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Responsável: {protocol.reviewed_by_name ?? 'Aguardando revisão'}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Última revisão: {protocol.reviewed_at ? new Date(protocol.reviewed_at).toLocaleDateString('pt-BR') : 'Pendente'}
          </Text>
          {versions.map((v) => (
            <Text key={v.id} style={[typography.micro, { color: colors.textMuted }]}>
              • v{v.version_number} — {v.change_summary} ({new Date(v.created_at).toLocaleDateString('pt-BR')})
            </Text>
          ))}
        </Card>

        {canReviewClinicalContent(profile?.role) && protocol.review_status !== 'verified' ? (
          <Button
            label="Aprovar protocolo (Revisor Clínico)"
            variant="forest"
            icon={<CheckCircle2 size={16} />}
            onPress={handleVerify}
          />
        ) : null}
        <Notice quiet text="Material de estudo. A aplicação depende da sua avaliação e não garante resultado." />
        </>} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heart: { width: TOUCH, height: TOUCH, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
});
