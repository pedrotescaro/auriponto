import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Save } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { ProtocolEar } from '@/components/atlas/EarAtlasSvg';
import { Badge, Button, Card, Input, SectionHeader } from '@/components/ui';
import { usePoints, useProtocol } from '@/hooks/useAuriData';
import { canTryInSession } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, spacing, typography } from '@/theme/tokens';
import { AuricularPoint, Protocol } from '@/types/domain';
import { goBack } from '@/utils/goBack';

export default function EditProtocolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: protocol } = useProtocol(id);
  if (!protocol) return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
    <Button label="Voltar" onPress={() => goBack('/protocols')} />
  </SafeAreaView>;
  return <EditForm key={id} protocol={protocol} />;
}

function EditForm({ protocol }: { protocol: Protocol }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const showToast = useUiStore((s) => s.showToast);
  const { data: points = [] } = usePoints(protocol?.reference_system_code);

  const [name, setName] = useState(protocol.name);
  const [description, setDescription] = useState(protocol.description);
  const [objective, setObjective] = useState(protocol.therapeutic_objective);
  const [changeSummary, setChangeSummary] = useState('Atualização de pontos e orientações.');
  const [selectedIds, setSelectedIds] = useState(() => protocol.points.map(p => p.point_id));

  const togglePoint = (pt: AuricularPoint) => {
    if (!canTryInSession(pt, isDemo)) {
      showToast('Este ponto ainda está em revisão clínica.', 'warning');
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(pt.id) ? prev.filter((item) => item !== pt.id) : [...prev, pt.id]
    );
  };

  const handleSave = async () => {
    if (!profile) return;
    if (selectedIds.length === 0) {
      showToast('Escolha pelo menos um ponto.', 'warning');
      return;
    }
    await auriRepository.saveProtocol(
      {
        id: protocol.id,
        name: name.trim(),
        description: description.trim(),
        therapeutic_objective: objective.trim(),
        category_id: protocol.category_id,
        reference_system_code: protocol.reference_system_code,
        materials: protocol.materials,
        application_guidelines: protocol.application_guidelines,
        precautions: protocol.precautions,
        contraindications: protocol.contraindications,
        change_summary: changeSummary.trim() || `Nova versão v${protocol.current_version + 1}`,
        points: selectedIds.map((pid, idx) => ({
          point_id: pid,
          laterality: 'bilateral',
          material_suggestion: 'seed',
          sort_order: idx + 1,
          source_terms: protocol.points.find((p) => p.point_id === pid)?.source_terms,
        })),
      },
      profile.id,
      profile.role
    );
    queryClient.invalidateQueries({ queryKey: ['protocols'] });
    queryClient.invalidateQueries({ queryKey: ['protocol', protocol.id] });
    queryClient.invalidateQueries({ queryKey: ['protocol-versions', protocol.id] });
    showToast(`Protocolo atualizado (versão ${protocol.current_version + 1}).`, 'success');
    goBack('/protocols');
  };

  return (
    <Screen back="Voltar" reading>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Editar protocolo (v{protocol.current_version + 1})</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Sessões anteriores preservam seu snapshot imutável original.
        </Text>

        <Card style={{ gap: 12 }}>
          <Input label="Nome" value={name} onChangeText={setName} />
          <Input label="Descrição" value={description} onChangeText={setDescription} multiline />
          <Input label="Objetivo terapêutico" value={objective} onChangeText={setObjective} />
          <Input label="Resumo da alteração (versionamento)" value={changeSummary} onChangeText={setChangeSummary} />
        </Card>

        <Card style={{ gap: 10 }}>
          <SectionHeader title="Pontos no Atlas" subtitle={`${selectedIds.length} selecionado(s)`} />
          <ProtocolEar
            side="right"
            points={points}
            selectedPointIds={selectedIds}
            clinicalMarkingMode
            height={360}
            onSelectPoint={togglePoint}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {selectedIds.map((pid) => {
              const pt = points.find((item) => item.id === pid);
              return pt ? <Badge key={pid} label={pt.code} tone="forest" /> : null;
            })}
          </View>
        </Card>

        <Button label="Salvar nova versão" variant="forest" size="lg" icon={<Save size={16} />} onPress={handleSave} />
    </Screen>
  );
}
