import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { ProtocolEar } from '@/components/atlas/EarAtlasSvg';
import { Badge, Button, Card, Chip, ChipRow, ChipWrap, Input, SectionHeader } from '@/components/ui';
import { PROTOCOL_CATEGORIES } from '@/data/educationalSeed';
import { usePoints } from '@/hooks/useAuriData';
import { canTryInSession } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { protocolSchema } from '@/services/validation/schemas';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, typography } from '@/theme/tokens';
import { AuricularPoint, MaterialType, ReferenceSystemCode } from '@/types/domain';
import { z } from 'zod';

type FormValues = z.infer<typeof protocolSchema>;

export default function NewProtocolScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const showToast = useUiStore((s) => s.showToast);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [material, setMaterial] = useState<MaterialType>('seed');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(protocolSchema),
    defaultValues: {
      name: '',
      description: '',
      therapeutic_objective: '',
      category_id: '30000000-0000-0000-0000-000000000010',
      reference_system_code: 'chinese_gbt13734',
      materialsText: 'Sementes de vaccaria',
      application_guidelines: '',
      precautions: 'Avaliação individual pelo profissional habilitado.',
      contraindications: 'Lesão ou infecção auricular local.',
      change_summary: 'Versão inicial do protocolo personalizado.',
    },
  });

  const refCode = useWatch({ control, name: 'reference_system_code' }) as ReferenceSystemCode;
  const { data: points = [] } = usePoints(refCode);

  const handleTogglePoint = (pt: AuricularPoint) => {
    if (!canTryInSession(pt, isDemo)) {
      showToast('Este ponto ainda está em revisão clínica.', 'warning');
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(pt.id) ? prev.filter((id) => id !== pt.id) : [...prev, pt.id]
    );
  };

  const onSubmit = async (values: FormValues) => {
    if (!profile) return;
    if (selectedIds.length === 0) {
      showToast('Escolha pelo menos um ponto.', 'warning');
      return;
    }
    const created = await auriRepository.saveProtocol(
      {
        name: values.name,
        description: values.description,
        therapeutic_objective: values.therapeutic_objective,
        category_id: values.category_id,
        reference_system_code: values.reference_system_code,
        materials: values.materialsText.split(',').map((s) => s.trim()).filter(Boolean),
        application_guidelines: values.application_guidelines ?? '',
        precautions: values.precautions ?? '',
        contraindications: values.contraindications ?? '',
        change_summary: values.change_summary,
        points: selectedIds.map((pid, idx) => ({
          point_id: pid,
          laterality: 'bilateral',
          material_suggestion: material,
          sort_order: idx + 1,
        })),
      },
      profile.id,
      profile.role
    );
    queryClient.invalidateQueries({ queryKey: ['protocols'] });
    showToast('Protocolo salvo.', 'success');
    router.replace(`/protocols/${created.id}`);
  };

  return (
    <Screen back="Protocolos" reading>

        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Novo protocolo</Text>

        <Card style={{ gap: 12 }}>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <Input label="Nome do protocolo *" value={value} onChangeText={onChange} error={errors.name?.message} />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <Input label="Descrição *" value={value} onChangeText={onChange} multiline error={errors.description?.message} />
            )}
          />
          <Controller
            control={control}
            name="therapeutic_objective"
            render={({ field: { onChange, value } }) => (
              <Input label="Objetivo terapêutico *" value={value} onChangeText={onChange} error={errors.therapeutic_objective?.message} />
            )}
          />
          <Controller
            control={control}
            name="reference_system_code"
            render={({ field: { onChange, value } }) => (
              <View style={{ gap: 6 }}>
                <Text style={[typography.label, { color: colors.textSecondary }]}>Sistema de referência</Text>
                <ChipWrap>
                  <Chip
                    label="Chinesa (GB/T 13734)"
                    active={value === 'chinese_gbt13734'}
                    onPress={() => {
                      onChange('chinese_gbt13734');
                      setSelectedIds([]);
                    }}
                  />
                  <Chip
                    label="Francesa (Nogier)"
                    active={value === 'french_nogier'}
                    onPress={() => {
                      onChange('french_nogier');
                      setSelectedIds([]);
                    }}
                  />
                </ChipWrap>
              </View>
            )}
          />
          <Controller
            control={control}
            name="category_id"
            render={({ field: { onChange, value } }) => (
              <View style={{ gap: 6 }}>
                <Text style={[typography.label, { color: colors.textSecondary }]}>Categoria</Text>
                <ChipRow bleed={16} items={PROTOCOL_CATEGORIES.map((c) => ({ key: c.id, label: c.name_pt, active: value === c.id, onPress: () => onChange(c.id) }))} />
              </View>
            )}
          />
        </Card>

        {/* Seleção visual no Atlas */}
        <Card style={{ gap: 10 }}>
          <SectionHeader
            title="Selecionar pontos no Atlas"
            subtitle={`${selectedIds.length} ponto(s) selecionado(s)`}
          />
          <ChipWrap>
            {(['seed', 'sphere', 'crystal', 'needle'] as MaterialType[]).map((m) => (
              <Chip
                key={m}
                label={m === 'seed' ? 'Sementes' : m === 'sphere' ? 'Esferas' : m === 'crystal' ? 'Cristais' : 'Agulhas'}
                active={material === m}
                onPress={() => setMaterial(m)}
              />
            ))}
          </ChipWrap>
          <ProtocolEar
            side="right"
            points={points}
            selectedPointIds={selectedIds}
            clinicalMarkingMode
            height={360}
            onSelectPoint={handleTogglePoint}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {selectedIds.map((pid) => {
              const pt = points.find((item) => item.id === pid);
              return pt ? <Badge key={pid} label={`${pt.code} · ${pt.name_pt}`} tone="forest" /> : null;
            })}
          </View>
        </Card>

        <Card style={{ gap: 12 }}>
          <Controller
            control={control}
            name="materialsText"
            render={({ field: { onChange, value } }) => (
              <Input label="Materiais (separados por vírgula) *" value={value} onChangeText={onChange} error={errors.materialsText?.message} />
            )}
          />
          <Controller
            control={control}
            name="application_guidelines"
            render={({ field: { onChange, value } }) => (
              <Input label="Orientações de aplicação" value={value ?? ''} onChangeText={onChange} multiline />
            )}
          />
          <Controller
            control={control}
            name="precautions"
            render={({ field: { onChange, value } }) => (
              <Input label="Precauções" value={value ?? ''} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="contraindications"
            render={({ field: { onChange, value } }) => (
              <Input label="Contraindicações" value={value ?? ''} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="change_summary"
            render={({ field: { onChange, value } }) => (
              <Input label="Resumo da versão *" value={value} onChangeText={onChange} error={errors.change_summary?.message} />
            )}
          />
          <Button
            label="Salvar protocolo"
            variant="forest"
            size="lg"
            loading={isSubmitting}
            icon={<Save size={16} />}
            onPress={handleSubmit(onSubmit, (found) => showToast(Object.values(found)[0]?.message ?? 'Confira os campos.', 'warning'))}
          />
        </Card>
    </Screen>
  );
}
