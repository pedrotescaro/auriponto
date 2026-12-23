import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, Calendar, Layers } from 'lucide-react-native';
import { EvolutionLineChart } from '@/components/charts/Charts';
import { Badge, Card, Chip, Notice, EmptyState, SectionHeader } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';
import { PatientEvolution, Session } from '@/types/domain';

interface Props {
  evolutions: PatientEvolution[];
  sessions: Session[];
}

export const PatientEvolutionPanel: React.FC<Props> = ({ evolutions, sessions }) => {
  const { colors } = useTheme();
  const [period, setPeriod] = useState<'30d' | '90d' | 'all'>('all');

  const [asOf] = useState(() => Date.now());
  const filtered = useMemo(() => {
    if (period === 'all') return evolutions;
    const days = period === '30d' ? 30 : 90;
    const cutoff = asOf - days * 86400000;
    return evolutions.filter((e) => new Date(e.recorded_at).getTime() >= cutoff);
  }, [evolutions, period, asOf]);

  const fmt = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  const pointFrequency = useMemo(() => {
    const map = new Map<string, { code: string; name: string; count: number }>();
    sessions.forEach((s) =>
      s.points.forEach((p) => {
        const key = p.point_code_snapshot;
        const prev = map.get(key);
        map.set(key, { code: p.point_code_snapshot, name: p.point_name_snapshot, count: (prev?.count ?? 0) + 1 });
      })
    );
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [sessions]);

  const adverseList = evolutions.filter((e) => e.adverse_event_reported);
  const compareA = sessions[1];
  const compareB = sessions[0];

  if (evolutions.length === 0 && sessions.length === 0) {
    return (
      <EmptyState
        icon={<Calendar size={24} color={colors.tint} />}
        title="Sem registros de evolução ainda"
        description="Finalize um atendimento para acompanhar graficamente a EVA de dor, sono, estresse e bem-estar."
      />
    );
  }

  return (
    <View style={{ gap: 14 }}>
      <Notice
        quiet
        text="Os gráficos mostram as notas registradas. Uma melhora não prova que veio da auriculoterapia."
      />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="30 dias" active={period === '30d'} onPress={() => setPeriod('30d')} />
        <Chip label="90 dias" active={period === '90d'} onPress={() => setPeriod('90d')} />
        <Chip label="Todo período" active={period === 'all'} onPress={() => setPeriod('all')} />
      </View>

      <EvolutionLineChart
        title="Dor (EVA 0–10)"
        subtitle="0 = ausência de dor · 10 = dor máxima relatada"
        data={filtered.map((e) => ({ label: fmt(e.recorded_at), value: e.pain_eva }))}
        strokeColor={colors.danger}
      />

      <EvolutionLineChart
        title="Qualidade do Sono (0–10)"
        subtitle="Percepção relatada pelo paciente"
        data={filtered.map((e) => ({ label: fmt(e.recorded_at), value: e.sleep_quality }))}
        strokeColor={colors.info}
      />

      <EvolutionLineChart
        title="Bem-estar Geral (0–10)"
        subtitle="Escala descritiva registrada pelo profissional"
        data={filtered.map((e) => ({ label: fmt(e.recorded_at), value: e.wellbeing_score }))}
        strokeColor={colors.accent}
      />

      {compareA && compareB ? (
        <Card>
          <SectionHeader title="Comparação entre sessões" subtitle="Snapshot descritivo lado a lado" />
          <View style={styles.compareRow}>
            <View style={[styles.compareCol, { backgroundColor: colors.surfaceMuted }]}>
              <Text style={[typography.micro, { color: colors.textMuted }]}>Anterior · {fmt(compareA.session_date)}</Text>
              <Text style={[typography.label, { color: colors.text, marginTop: 4 }]}>{compareA.protocol_snapshot.protocol_name}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
                EVA final: {compareA.final_assessment?.pain_eva ?? '—'}/10
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Sono: {compareA.final_assessment?.sleep_quality ?? '—'}/10
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Orelha: {compareA.laterality === 'right' ? 'Direita' : compareA.laterality === 'left' ? 'Esquerda' : 'Bilateral'}
              </Text>
            </View>
            <View style={[styles.compareCol, { backgroundColor: colors.soft }]}>
              <Text style={[typography.micro, { color: colors.heading }]}>Mais recente · {fmt(compareB.session_date)}</Text>
              <Text style={[typography.label, { color: colors.heading, marginTop: 4 }]}>{compareB.protocol_snapshot.protocol_name}</Text>
              <Text style={[typography.caption, { color: colors.heading, marginTop: 4 }]}>
                EVA final: {compareB.final_assessment?.pain_eva ?? '—'}/10
              </Text>
              <Text style={[typography.caption, { color: colors.heading }]}>
                Sono: {compareB.final_assessment?.sleep_quality ?? '—'}/10
              </Text>
              <Text style={[typography.caption, { color: colors.heading }]}>
                Orelha: {compareB.laterality === 'right' ? 'Direita' : compareB.laterality === 'left' ? 'Esquerda' : 'Bilateral'}
              </Text>
            </View>
          </View>
        </Card>
      ) : null}

      <Card>
        <SectionHeader title="Histórico de pontos aplicados" subtitle="Frequência nos atendimentos registrados" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {pointFrequency.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textMuted }]}>Nenhum ponto registrado.</Text>
          ) : (
            pointFrequency.map((item) => (
              <Badge
                key={item.code}
                tone="sage"
                icon={<Layers size={11} color={colors.heading} />}
                label={`${item.code} ${item.name} (${item.count}x)`}
              />
            ))
          )}
        </View>
      </Card>

      <Card>
        <SectionHeader title="Eventos adversos e intercorrências" />
        {adverseList.length === 0 ? (
          <Text style={[typography.caption, { color: colors.success, marginTop: 6 }]}>
            Nenhum evento adverso registrado neste período.
          </Text>
        ) : (
          <View style={{ gap: 8, marginTop: 8 }}>
            {adverseList.map((a) => (
              <View key={a.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <AlertTriangle size={16} color={colors.warning} />
                <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                  {fmt(a.recorded_at)}: {a.adverse_event_details}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  compareRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  compareCol: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
  },
});
