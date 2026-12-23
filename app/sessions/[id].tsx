import { snapshotViews } from '@/data/snapshotViews';
import { SVG_VERSION, ATLAS_LOCATIONS } from '@/data/atlasLocations';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FileText, Lock } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Columns, Screen } from '@/components/ui/Screen';
import { EarAtlasSvg } from '@/components/atlas/EarAtlasSvg';
import { pointCaption, PointList } from '@/components/atlas/PointList';
import { SIDE_LABEL } from '@/components/sessions/PointsStage';
import { placePoint } from '@/data/protocolSearch';
import { Badge, Button, Card, Notice, SectionHeader } from '@/components/ui';
import { getMaterialLabel } from '@/data/educationalSeed';
import { usePatient, usePoints, useSession } from '@/hooks/useAuriData';
import { useScrollAnchor } from '@/hooks/useScrollAnchor';
import { buildPdfHtml, generateAndSharePdf } from '@/services/pdf/pdfGenerator';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, spacing, typography } from '@/theme/tokens';
import { AuricularPoint } from '@/types/domain';
import { goBack } from '@/utils/goBack';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);

  const { scrollRef, onScroll, anchorRef, reveal } = useScrollAnchor();
  const [activeId, setActiveId] = useState<string | null>(null);
  const { data: session } = useSession(id);
  const { data: catalog = [] } = usePoints();
  const { data: patient } = usePatient(session?.patient_id);

  if (!session) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
        <Button label="Voltar" onPress={() => goBack('/sessions')} />
      </SafeAreaView>
    );
  }

  // Constrói pontos virtuais estritamente a partir do SNAPSHOT IMUTÁVEL da sessão
  const snapshotPoints: AuricularPoint[] = session.points.map((sp) => ({
    id: sp.id,
    code: sp.point_code_snapshot,
    name_pt: sp.point_name_snapshot,
    name_en: sp.point_name_snapshot,
    alternative_names: [],
    reference_system_id: sp.reference_system_snapshot,
    reference_system_code: sp.reference_system_snapshot,
    region_id: sp.region_snapshot,
    region_code: sp.region_snapshot,
    body_system: '',
    location_description: '',
    description: '',
    literature_applications: [],
    evidence_level: 'traditional_empirical',
    knowledge_type: 'traditional',
    precautions: '',
    contraindications: '',
    review_status: 'verified',
    version: 1,
    reference_ids: [],
    coordinates: [
      {
        id: sp.id,
        point_id: sp.point_id,
        reference_system_id: sp.reference_system_snapshot,
        svg_version: sp.svg_version_snapshot,
        laterality: sp.laterality,
        perspective: sp.perspective,
        x: sp.x_snapshot,
        y: sp.y_snapshot,
        depth_type: sp.svg_version_snapshot === SVG_VERSION ? ATLAS_LOCATIONS[sp.point_code_snapshot]?.depth ?? 'surface' : 'surface',
        is_verified: true,
      },
    ],
  }));

  const views = snapshotViews(session.points);
  // Nome e código vêm do registro. O lugar só é mostrado quando o registro usa o mapa atual.
  const rows = [...new Set(session.points.map((sp) => sp.point_id))].map((pointId) => {
    const same = session.points.filter((sp) => sp.point_id === pointId);
    const sp = same[0];
    const now = sp.svg_version_snapshot === SVG_VERSION ? catalog.find((p) => p.id === pointId && p.code === sp.point_code_snapshot) : undefined;
    const terms = session.protocol_snapshot.captured_points.find((cp) => cp.point_id === pointId)?.source_terms;
    return {
      ...placePoint({
        id: pointId, code: sp.point_code_snapshot, name_pt: sp.point_name_snapshot,
        location_description: now?.location_description ?? 'Registro feito em um mapa anterior. Veja a posição original no desenho.',
      }, terms),
      meta: `${SIDE_LABEL[new Set(same.map((p) => p.laterality)).size > 1 ? 'bilateral' : sp.laterality]} · ${sp.material_custom ?? getMaterialLabel(sp.material_type)}`,
    };
  });

  const handleExportPdf = async () => {
    const html = buildPdfHtml('session_report', { professional: profile, patient, session, points: catalog });
    const res = await generateAndSharePdf(html);
    showToast(res.message, res.ok ? 'success' : 'danger');
  };

  return (
    <Screen back="Voltar" scrollRef={scrollRef} onScroll={onScroll}>

        <View style={{ gap: 6 }}>
          <Badge label="Registro protegido" tone="neutral" icon={<Lock size={11} color={colors.heading} />} />
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>
            {session.protocol_snapshot.protocol_name}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {patient?.full_name ?? 'Paciente'} · {new Date(session.session_date).toLocaleString('pt-BR')} · v{session.protocol_snapshot.version_number}
          </Text>
        </View>

        <Button
          label="Exportar relatório em PDF"
          variant="forest"
          icon={<FileText size={16} />}
          onPress={handleExportPdf}
        />

        <Columns left={<View ref={anchorRef} collapsable={false} style={{ gap: 12 }}>{views.map(({ key, side, view, group, version }) => (
          <View key={key} style={{ gap: 6 }}>
            {version !== SVG_VERSION && <Notice quiet text="Mapa da época do atendimento. As posições podem ser diferentes das do atlas atual." />}
            <EarAtlasSvg side={side} perspective={view}
              points={snapshotPoints.filter(p => group.some(item => item.id === p.id))}
              selectedPointIds={group.map(p => p.id)} focusedId={group.find(p => p.point_id === activeId)?.id}
              onSelectPoint={(p) => { const hit = group.find(item => item.id === p.id)?.point_id ?? null; setActiveId(hit === activeId ? null : hit); }} height={340} interactiveControls={false}
              footer={group.some(p => p.point_id === activeId) ? pointCaption(rows, activeId) : undefined} />
          </View>
        ))}</View>} right={<>

        <Card style={{ gap: 4 }}>
          <SectionHeader title={rows.length === 1 ? '1 ponto usado' : `${rows.length} pontos usados`} subtitle="Toque num nome para ver onde ele fica." />
          <PointList points={rows} free={session.protocol_snapshot.free_terms} activeId={activeId} onSelect={(pid) => { setActiveId(pid === activeId ? null : pid); if (pid !== activeId) reveal(); }} />
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Resumo clínico" />
          <Text style={[typography.label, { color: colors.textMuted }]}>Queixa</Text>
          <Text style={[typography.body, { color: colors.text }]}>{session.current_complaint}</Text>
          <Text style={[typography.label, { color: colors.textMuted, marginTop: 4 }]}>Avaliação inicial</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{session.initial_assessment_summary}</Text>
          <Text style={[typography.label, { color: colors.textMuted, marginTop: 4 }]}>Avaliação final</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{session.final_assessment_summary}</Text>
          <Text style={[typography.label, { color: colors.textMuted, marginTop: 4 }]}>Orientações</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{session.guidance_given}</Text>
          <Text style={[typography.label, { color: colors.textMuted, marginTop: 4 }]}>Intercorrências</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{session.adverse_events}</Text>
        </Card>
        </>} />
    </Screen>
  );
}
