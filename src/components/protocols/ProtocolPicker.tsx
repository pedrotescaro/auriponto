import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { Button, Card, ChipRow, Input } from '@/components/ui';
import { PROTOCOL_CATEGORIES } from '@/data/educationalSeed';
import { findProtocols, pointNames } from '@/data/protocolSearch';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';
import type { AuricularPoint, Protocol } from '@/types/domain';
import { ProtocolRow } from './ProtocolRow';

const PAGE = 20;

/** Escolha de protocolo pela condição, por outro nome dela ou por um ponto. */
export function ProtocolPicker({ protocols, catalog, onPick, onSearch, renderAction }: {
  protocols: Protocol[]; catalog: Map<string, AuricularPoint>; onPick: (protocol: Protocol) => void;
  /** Chamado quando a busca recebe o foco. */
  onSearch?: () => void;
  renderAction?: (protocol: Protocol) => React.ReactNode;
}) {
  const { colors } = useTheme();
  const { isTablet } = useResponsive();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [limit, setLimit] = useState(PAGE);
  const found = useMemo(
    () => findProtocols(protocols.filter((p) => category === 'all' || p.category_id === category), catalog, query),
    [protocols, catalog, query, category]
  );
  const used = useMemo(() => PROTOCOL_CATEGORIES.filter((c) => protocols.some((p) => p.category_id === c.id)), [protocols]);
  const shown = found.slice(0, limit);
  const columns = isTablet && shown.length > 4 ? 2 : 1;
  const choose = (key: string) => { setCategory(key); setLimit(PAGE); };
  return (
    <View style={{ gap: 12 }}>
      <Input placeholder="Condição ou ponto" accessibilityLabel="Buscar condição ou ponto" value={query} onFocus={onSearch} autoCorrect={false}
        onChangeText={(text) => { setQuery(text); setLimit(PAGE); }} leftIcon={<Search size={18} color={colors.textMuted} />} />
      <ChipRow items={[
        { key: 'all', label: 'Todas', active: category === 'all', onPress: () => choose('all') },
        ...used.map((c) => ({ key: c.id, label: c.name_pt, active: category === c.id, onPress: () => choose(c.id) })),
      ]} />
      <Card style={{ paddingVertical: 6 }}>
        {found.length === 0
          ? <Text style={[typography.body, { color: colors.textSecondary, paddingVertical: 14 }]}>
              {query.trim() ? `Nada com “${query.trim()}”. Tente outro nome da condição ou o nome de um ponto, como rim.` : 'Nada nesta categoria.'}
            </Text>
          : <View style={{ flexDirection: 'row', gap: 32 }}>
              {Array.from({ length: columns }, (_, c) => (
                <View key={c} style={{ flex: 1, minWidth: 0 }}>
                  {shown.filter((_, i) => i % columns === c).map((p, i) => (
                    <ProtocolRow key={p.id} protocol={p} first={i === 0} names={pointNames(p, catalog)} onPress={() => onPick(p)} action={renderAction?.(p)} />
                  ))}
                </View>
              ))}
            </View>}
      </Card>
      {found.length > shown.length && (
        <Button label={`Mostrar mais (${found.length - shown.length})`} variant="outline" onPress={() => setLimit(limit + PAGE * 2)} />
      )}
    </View>
  );
}
