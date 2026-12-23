import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown, MapPin } from 'lucide-react-native';
import { shortPlace, type PlacedPoint } from '@/data/protocolSearch';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';
import type { SourceTerm } from '@/types/domain';

export interface PointRow extends PlacedPoint {
  /** Lado, material ou outra anotação curta. */
  meta?: string;
}

interface PointListProps {
  points: PointRow[];
  /** Nomes da fonte que não têm posição fixa: aparecem no fim, só como texto. */
  free?: SourceTerm[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  /** Ações do ponto aberto. */
  renderActions?: (point: PointRow) => React.ReactNode;
}

const BASIS = { former: 'nome antigo', approximate: 'leitura aproximada' } as const;

function Caption({ point }: { point: PointRow }) {
  const { colors } = useTheme();
  return (
    <View style={styles.caption}>
      <Text style={[typography.label, { color: colors.text }]}>{point.title} <Text style={{ color: colors.textMuted }}>{point.code}</Text></Text>
      <Text style={[typography.caption, { color: colors.textSecondary }]}>{shortPlace(point.place)}</Text>
    </View>
  );
}

/** Rodapé do mapa: nome e lugar do ponto aberto, para ler sem tirar o olho da orelha. */
export function pointCaption(points: PointRow[], activeId: string | null) {
  const point = points.find((p) => p.id === activeId);
  return point && <Caption point={point} />;
}

/** Cada ponto por escrito: nome, código e onde fica na orelha. Tocar acende o ponto no mapa. */
export function PointList({ points, free = [], activeId, onSelect, renderActions }: PointListProps) {
  const { colors } = useTheme();
  return (
    <View>
      {points.map((point, i) => {
        const active = point.id === activeId;
        const tag = point.terms.find((t) => t.basis !== 'current');
        const notes = [...new Set(point.terms.flatMap((t) => t.note ? [t.note] : []))];
        const content = <>
          <View style={[styles.code, { backgroundColor: active ? colors.lime : colors.codeTile }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.codeText, { color: active ? colors.onLime : colors.onCodeTile }]}>{point.code}</Text>
          </View>
          <View style={styles.text}>
            <Text style={[typography.bodyMedium, styles.name, { color: colors.text }]}>{point.title}</Text>
            {(point.atlasName || point.meta) && <Text style={[typography.caption, { color: colors.textMuted }]}>
              {[point.atlasName && `No atlas: ${point.atlasName}`, tag && tag.basis !== 'current' && BASIS[tag.basis], point.meta].filter(Boolean).join(' · ')}
            </Text>}
            <Text style={[typography.caption, styles.place, { color: colors.textSecondary }]}>
              {active ? point.place : shortPlace(point.place)}
            </Text>
          </View>
          {onSelect && (active ? <MapPin size={18} color={colors.text} /> : <ChevronDown size={18} color={colors.textMuted} />)}
        </>;
        const line = i > 0 && { borderTopWidth: 1, borderTopColor: colors.border };
        return (
          <View key={point.id} style={[line, active && [styles.active, { backgroundColor: colors.soft }]]}>
            {onSelect
              ? <Pressable accessibilityRole="button" aria-expanded={active} onPress={() => onSelect(point.id)}
                  accessibilityLabel={`${point.title}, ${point.code}. ${point.place}`} accessibilityHint="Mostra o ponto na orelha"
                  style={({ pressed }) => [styles.row, { opacity: pressed ? 0.65 : 1 }]}>{content}</Pressable>
              : <View style={styles.row}>{content}</View>}
            {active && (notes.length > 0 || renderActions) && <View style={styles.more}>
              {notes.map((note) => <Text key={note} style={[typography.caption, { color: colors.textSecondary }]}>{note}</Text>)}
              {renderActions?.(point)}
            </View>}
          </View>
        );
      })}
      {free.map((term, i) => (
        <View key={term.label} style={[styles.row, (i > 0 || points.length > 0) && { borderTopWidth: 1, borderTopColor: colors.border }]}>
          <View style={[styles.code, styles.free, { borderColor: colors.borderStrong }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.codeText, { color: colors.textMuted }]}>—</Text>
          </View>
          <View style={styles.text}>
            <Text style={[typography.bodyMedium, styles.name, { color: colors.text }]}>{term.label}</Text>
            <Text style={[typography.caption, styles.place, { color: colors.textSecondary }]}>{term.note}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, minHeight: TOUCH },
  active: { marginHorizontal: -10, paddingHorizontal: 10, borderRadius: radius.md, borderTopWidth: 0 },
  code: { width: 58, minHeight: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  free: { borderWidth: 1, borderStyle: 'dashed' },
  codeText: { fontFamily: 'Nunito', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  text: { flex: 1, minWidth: 0 },
  name: { fontWeight: '700' },
  place: { marginTop: 2 },
  caption: { paddingVertical: 10 },
  more: { paddingLeft: 70, paddingBottom: 12, gap: 8 },
});
