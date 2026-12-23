import React from 'react';
import { View } from 'react-native';
import { EarMap } from '@/components/atlas/EarMap';
import { pointCaption } from '@/components/atlas/PointList';
import { placePoint } from '@/data/protocolSearch';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import type { AuricularPoint } from '@/types/domain';

/** A orelha da resposta. Mostra a face onde está o ponto aberto ou, sem ponto aberto, o primeiro. */
export function AssistantEar({ points, activeId, height }: { points: AuricularPoint[]; activeId: string | null; height: number }) {
  const { colors } = useTheme();
  const lead = points.find((p) => p.id === activeId) ?? points[0];
  const face = lead?.coordinates[0]?.perspective ?? 'anterior';
  const shown = points.filter((p) => p.coordinates[0]?.perspective === face && p.reference_system_code === lead?.reference_system_code);
  return (
    <View style={{ borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
      <EarMap side="right" perspective={face} points={shown} selectedPointIds={shown.map((p) => p.id)} focusedId={activeId ?? undefined}
        height={height} interactiveControls={false} footer={pointCaption(points.map((p) => placePoint(p)), activeId) ?? undefined} />
    </View>
  );
}
