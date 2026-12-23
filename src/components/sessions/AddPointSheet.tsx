import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Plus, Search } from 'lucide-react-native';
import { Input, ModalSheet } from '@/components/ui';
import { plain, shortPlace } from '@/data/protocolSearch';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, typography } from '@/theme/tokens';
import type { AuricularPoint } from '@/types/domain';

/** Acrescenta um ponto pelo nome, para quem prefere escrever a procurar no mapa. */
export function AddPointSheet({ visible, points, chosen, onToggle, onClose }: {
  visible: boolean; points: AuricularPoint[]; chosen: string[]; onToggle: (point: AuricularPoint) => void; onClose: () => void;
}) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const q = plain(query);
  const found = points.filter((p) => !q || plain(`${p.code} ${p.name_pt} ${p.alternative_names.join(' ')}`).includes(q))
    .sort((a, b) => Number(plain(b.name_pt).startsWith(q)) - Number(plain(a.name_pt).startsWith(q)) || a.name_pt.localeCompare(b.name_pt, 'pt-BR'));
  return (
    <ModalSheet visible={visible} title="Adicionar ponto" onClose={onClose}>
      <Input placeholder="Nome ou código do ponto" accessibilityLabel="Nome ou código do ponto" value={query} onChangeText={setQuery} autoCorrect={false}
        leftIcon={<Search size={18} color={colors.textMuted} />} />
      <View>
        {found.length === 0 && <Text style={[typography.body, { color: colors.textSecondary }]}>Nenhum ponto com “{query.trim()}”.</Text>}
        {found.slice(0, 40).map((p, i) => {
          const on = chosen.includes(p.id);
          return (
            <Pressable key={p.id} accessibilityRole="checkbox" aria-checked={on} accessibilityLabel={`${p.name_pt}, ${p.code}`}
              onPress={() => onToggle(p)} style={({ pressed }) => [styles.row, { borderTopWidth: i ? 1 : 0, borderTopColor: colors.border, opacity: pressed ? 0.6 : 1 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>{p.name_pt} <Text style={{ color: colors.textMuted }}>{p.code}</Text></Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>{shortPlace(p.location_description)}</Text>
              </View>
              {on ? <Check size={20} color={colors.success} /> : <Plus size={20} color={colors.textMuted} />}
            </Pressable>
          );
        })}
        {found.length > 40 && <Text style={[typography.caption, { color: colors.textMuted, paddingTop: 10 }]}>Mais {found.length - 40} pontos. Escreva o nome para achar.</Text>}
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH, paddingVertical: 10 },
});
