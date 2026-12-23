import React, { useMemo, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Plus, RotateCcw, Trash2 } from 'lucide-react-native';
import { EarAtlasSvg } from '@/components/atlas/EarAtlasSvg';
import { pointCaption, PointList } from '@/components/atlas/PointList';
import { ProtocolPicker } from '@/components/protocols/ProtocolPicker';
import { Button, Card, Chip, ChipWrap, Notice, SectionHeader, Segmented } from '@/components/ui';
import { Columns } from '@/components/ui/Screen';
import { placePoint } from '@/data/protocolSearch';
import { useResponsive } from '@/hooks/useResponsive';
import { canTryInSession } from '@/services/permissions/rbac';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';
import type { AuricularPoint, Laterality, Protocol } from '@/types/domain';
import { AddPointSheet } from './AddPointSheet';
import type { SessionPoints } from './useSessionPoints';

export const SIDE_LABEL: Record<Laterality, string> = { right: 'Direita', left: 'Esquerda', bilateral: 'As duas' };

/** Linhas da lista: um ponto por linha, com os nomes da fonte e os lados em que ele entra. */
export function sessionRows(session: SessionPoints) {
  return session.ids.flatMap((id) => {
    const point = session.byId.get(id);
    if (!point) return [];
    const sides = session.selected.filter((p) => p.point_id === id);
    const terms = session.protocol?.points.find((pp) => pp.point_id === id)?.source_terms;
    return [{ ...placePoint(point, terms), meta: SIDE_LABEL[sides.length > 1 ? 'bilateral' : sides[0].laterality] }];
  });
}

export function PointsStage({ session, protocols, isDemo, anchorRef, reveal, toTop }: {
  session: SessionPoints; protocols: Protocol[]; isDemo: boolean;
  /** A busca ou o mapa, conforme a etapa: é para onde a tela rola. */
  anchorRef: React.RefObject<React.ComponentRef<typeof View> | null>; reveal: (always?: boolean) => void; toTop: () => void;
}) {
  const { colors } = useTheme();
  const { isTablet } = useResponsive();
  const { height } = useWindowDimensions();
  const showToast = useUiStore((s) => s.showToast);
  const [adding, setAdding] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const { protocol, manual, selected, laterality, side, perspective, activeId, ids } = session;

  const usable = useMemo(() => protocols.filter((p) => canTryInSession(p, isDemo)), [protocols, isDemo]);
  const system = useMemo(() => [...session.byId.values()].filter((p) => p.reference_system_code === session.system), [session.byId, session.system]);
  const everything = manual || showAll;
  const onMap = everything ? system : system.filter((p) => ids.includes(p.id));
  const hasBack = everything ? system.some((p) => p.coordinates[0]?.perspective === 'posterior') : selected.some((p) => p.perspective === 'posterior');

  const mayUse = (point: AuricularPoint) => {
    const placed = isDemo || point.coordinates.some((c) => c.laterality === side && c.is_verified);
    if (canTryInSession(point, isDemo) && placed) return true;
    showToast('Este ponto ainda está em revisão clínica e não pode entrar em atendimentos.', 'warning');
    return false;
  };
  const toggle = (point: AuricularPoint) => { if (ids.includes(point.id) || mayUse(point)) session.toggle(point.id); };

  // Tocar num nome pergunta "onde fica?": se o mapa saiu da tela, ela volta até ele.
  const show = (id: string) => {
    const next = id === activeId ? null : id;
    session.open(next);
    if (next) reveal();
  };
  const pick = (next: Protocol) => {
    Keyboard.dismiss();
    session.pick(next);
    toTop();
  };

  if (!session.started) {
    return (
      <View style={{ gap: 12 }}>
        <View style={styles.pickHead}>
          <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 230 }}>
            <SectionHeader title="Escolha a condição" subtitle="Os pontos já vêm marcados, com o nome e o lugar de cada um." />
          </View>
          <Button label="Escolher ponto por ponto" variant="outline" size="sm" onPress={session.startManual} />
        </View>
        <View ref={anchorRef} collapsable={false} style={{ minHeight: height }}>
          <ProtocolPicker protocols={usable} catalog={session.byId} onPick={pick} onSearch={isTablet ? undefined : () => reveal(true)} />
        </View>
      </View>
    );
  }

  const rows = sessionRows(session);
  const removed = protocol ? protocol.points.filter((pp) => !ids.includes(pp.point_id)).length : 0;

  return <>
    <Card style={{ gap: 10 }}>
      <View style={styles.pickHead}>
        <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 150 }}>
          <Text accessibilityRole="header" style={[typography.h2, { color: colors.text }]}>{protocol?.name ?? 'Pontos escolhidos por você'}</Text>
          {rows.length > 0 && <Text style={[typography.body, { color: colors.textSecondary }]}>
            {[...rows.map((r) => r.title), ...(protocol?.free_terms ?? []).map((t) => t.label)].join(' · ')}
          </Text>}
        </View>
        <Button label={protocol ? 'Trocar' : 'Ver protocolos'} size="sm" variant="secondary" onPress={() => { setShowAll(false); session.startOver(); }} />
      </View>
      {protocol && protocol.review_status !== 'verified' &&
        <Notice quiet text="Em revisão clínica: ninguém conferiu esta combinação ainda. Use só com dados fictícios." />}
      {(protocol?.source_notes ?? []).map((note) => <Notice key={note} quiet text={note} />)}
    </Card>
    {protocol?.medical_alert && <Notice tone="warning" title="Antes de aplicar" text={protocol.medical_alert} />}
    <Columns ratio={[1, 1]} left={<>
      <View style={styles.controls}>
        <Segmented label="Em qual orelha aplicar" basis={260} value={laterality} onChange={session.setLaterality}
          options={(['right', 'left', 'bilateral'] as Laterality[]).map((key) => ({ key, label: SIDE_LABEL[key] }))} />
        {laterality === 'bilateral' && <Segmented label="Orelha mostrada no mapa" value={side} onChange={session.setViewed}
          options={[{ key: 'right', label: 'Ver direita' }, { key: 'left', label: 'Ver esquerda' }]} />}
        {hasBack && <Segmented label="Face da orelha" value={perspective} onChange={session.setPerspective}
          options={[{ key: 'anterior', label: 'Frente' }, { key: 'posterior', label: 'Verso' }]} />}
        {manual && <Segmented label="Escola" value={session.system} onChange={session.setSystem}
          options={[{ key: 'chinese_gbt13734', label: 'Chinesa' }, { key: 'french_nogier', label: 'Francesa' }]} />}
      </View>
      <View ref={anchorRef} collapsable={false}>
        <EarAtlasSvg key={side + perspective + session.system + everything} side={side} perspective={perspective} points={onMap}
          selectedPointIds={selected.filter((p) => p.laterality === side && p.perspective === perspective).map((p) => p.point_id)}
          focusedId={activeId ?? undefined} footer={pointCaption(rows, activeId)} clinicalMarkingMode height={isTablet ? 460 : 320}
          onSelectPoint={(point) => everything ? toggle(point) : session.open(point.id === activeId ? null : point.id)} />
      </View>
      {protocol && <ChipWrap>
        <Chip label="Mostrar todos os pontos" active={showAll} onPress={() => setShowAll(!showAll)} />
      </ChipWrap>}
      <Notice quiet text={everything ? 'Toque no mapa para marcar ou tirar um ponto.' : 'Toque num nome da lista para ver onde ele fica.'} />
    </>} right={<>
      <Card style={{ gap: 4 }}>
        <SectionHeader title={rows.length === 1 ? '1 ponto' : `${rows.length} pontos`} subtitle={rows.length ? 'Nome e lugar na orelha' : 'Nenhum ponto marcado ainda.'} />
        <PointList points={rows} free={protocol?.free_terms} activeId={activeId} onSelect={show} renderActions={(row) => {
          const on = selected.filter((p) => p.point_id === row.id).map((p) => p.laterality);
          return (
            <View style={styles.actions}>
              <Chip label="Direita" active={on.includes('right')} onPress={() => session.toggleSide(row.id, 'right')} />
              <Chip label="Esquerda" active={on.includes('left')} onPress={() => session.toggleSide(row.id, 'left')} />
              <Button label="Tirar" size="sm" variant="ghost" icon={<Trash2 size={15} color={colors.textMuted} />} onPress={() => session.toggle(row.id)} />
            </View>
          );
        }} />
        <View style={styles.actions}>
          <Button label="Adicionar ponto" variant="outline" size="sm" icon={<Plus size={16} />} onPress={() => setAdding(true)} />
          {removed > 0 && <Button label="Voltar à lista original" variant="ghost" size="sm" icon={<RotateCcw size={15} />} onPress={() => protocol && session.pick(protocol)} />}
        </View>
      </Card>
    </>} />
    <AddPointSheet visible={adding} points={system} chosen={ids} onToggle={toggle} onClose={() => setAdding(false)} />
  </>;
}

const styles = StyleSheet.create({
  pickHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
});
