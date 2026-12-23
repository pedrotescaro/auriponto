import React, { useMemo, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { BookOpen, ExternalLink } from 'lucide-react-native';
import { CardGrid, Screen } from '@/components/ui/Screen';
import { Badge, Card, ChipRow, Notice } from '@/components/ui';
import { useReferences } from '@/hooks/useAuriData';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, typography } from '@/theme/tokens';
import { ScientificReference } from '@/types/domain';

type FilterKey = 'all' | ScientificReference['knowledge_classification'];

const CLASS_LABEL: Record<ScientificReference['knowledge_classification'], string> = {
  nomenclature_standard: 'Nomenclatura / Padrão',
  guideline: 'Diretriz Institucional',
  clinical_evidence: 'Evidência Clínica / Revisão',
  traditional: 'Conhecimento Tradicional',
};

export default function ReferencesScreen() {
  const { colors } = useTheme();
  const { data: references = [] } = useReferences();
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return references;
    return references.filter((r) => r.knowledge_classification === filter);
  }, [references, filter]);

  return (
    <Screen root back="Voltar">

        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Referências científicas</Text>
        <Notice
          text="Cada fonte diz se traz uso tradicional ou estudo clínico, e quais são os limites dela."
        />

        <ChipRow items={([['all', 'Todas'], ['clinical_evidence', 'Evidência Clínica'], ['nomenclature_standard', 'Nomenclatura'], ['guideline', 'Diretrizes']] as [FilterKey, string][])
          .map(([key, label]) => ({ key, label, active: filter === key, onPress: () => setFilter(key) }))} />

        <CardGrid>
          {filtered.map((r) => (
            <Card key={r.id} style={{ flexGrow: 1, gap: 8 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Badge
                  label={CLASS_LABEL[r.knowledge_classification]}
                  tone={r.knowledge_classification === 'clinical_evidence' ? 'success' : 'sage'}
                />
                <Badge label={r.publication_year ? `${r.publication_year}` : 'Sem data'} tone="neutral" />
                {r.pmid ? <Badge label={`PMID ${r.pmid}`} tone="info" /> : null}
              </View>
              <Text style={[typography.h3, { color: colors.text }]}>{r.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {r.authors} — {r.journal_or_publisher}
              </Text>
              {r.doi ? <Text style={[typography.micro, { color: colors.tint }]}>DOI: {r.doi}</Text> : null}
              <Text style={[typography.caption, { color: colors.warning }]}>
                Limitações: {r.limitations_notes}
              </Text>
              <Text style={[typography.micro, { color: colors.textMuted }]}>
                Licença / Uso: {r.license_info}
              </Text>
              {r.url ? (
                <Pressable
                  onPress={() => Linking.openURL(r.url!).catch(() => undefined)}
                  accessibilityRole="link"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: TOUCH }}
                >
                  <BookOpen size={14} color={colors.accent} />
                  <Text style={[typography.label, { color: colors.accent }]}>Consultar fonte</Text>
                  <ExternalLink size={13} color={colors.accent} />
                </Pressable>
              ) : null}
            </Card>
          ))}
        </CardGrid>
    </Screen>
  );
}
