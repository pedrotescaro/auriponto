import React, { useCallback, useMemo, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronRight, Info, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { useQueryClient } from '@tanstack/react-query';
import { AtlasReveal, AtlasSwitch } from '@/components/atlas/AtlasMotion';
import { EarAtlasSvg } from '@/components/atlas/EarAtlasSvg';
import { PointSheet } from '@/components/atlas/PointSheet';
import { useDockSpace } from '@/components/navigation/AuriFloatingTabBar';
import { Badge, Button, Card, Chip, ChipRow, ChipWrap, Input, SectionHeader } from '@/components/ui';
import { AuriCurvedHeader } from '@/components/ui/AuriCurvedHeader';
import { Columns } from '@/components/ui/Screen';
import { AURICULAR_REGIONS } from '@/data/educationalSeed';
import { useFavorites, usePoints, useProtocols } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, TOUCH, typography } from '@/theme/tokens';
import {
  AuricularPoint,
  AuricularRegionCode,
  EarPerspective,
  EarSide,
  ReferenceSystemCode,
} from '@/types/domain';

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function AtlasScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, gap, isTablet, isDesktop, short, width, height, sideMenu } = useResponsive();
  const dockSpace = useDockSpace();
  // Mapa e detalhes lado a lado, cada coluna com a própria rolagem.
  const split = isTablet && !short;
  const column = isTablet ? (Math.min(width - sideMenu, 1248) - 48) * 0.54 : width;
  // A orelha é 2 × 3: cresce até onde a largura ou a altura deixarem.
  const mapHeight = Math.round(Math.max(short ? 250 : 320, Math.min(column * 1.5, short ? height - 110 : split ? height - (isDesktop ? 310 : 380) : height * 0.54, 720)));
  const profile = useAuthStore((s) => s.profile);
  const defaultRef = useUiStore((s) => s.defaultReferenceSystem);
  const showPointLabels = useUiStore((s) => s.showPointLabels);
  const setShowPointLabels = useUiStore((s) => s.setShowPointLabels);
  const showToast = useUiStore((s) => s.showToast);

  const [referenceSystem, setReferenceSystem] = useState<ReferenceSystemCode>(defaultRef);
  const [side, setSide] = useState<EarSide>('right');
  const [perspective, setPerspective] = useState<EarPerspective>('anterior');
  const [regionFilter, setRegionFilter] = useState<AuricularRegionCode | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [overlayProtocolId, setOverlayProtocolId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filters, setFilters] = useState(false);
  const [searching, setSearching] = useState(false);
  const [showLegend, setShowLegend] = useState(false);

  // No Android, o botão voltar fecha a ficha antes de sair do atlas.
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android' || !activeId) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveId(null);
      if (!multiSelect) setSelectedIds([]);
      return true;
    });
    return () => back.remove();
  }, [activeId, multiSelect]));

  const { data: points = [], isPending } = usePoints(referenceSystem);
  const { data: protocols = [] } = useProtocols();
  const { data: favorites = [] } = useFavorites();

  const favPointIds = useMemo(
    () => new Set(favorites.filter((f) => f.target_type === 'point').map((f) => f.target_id)),
    [favorites]
  );

  const compatibleProtocols = useMemo(
    () => protocols.filter((p) => p.reference_system_code === referenceSystem && p.review_status === 'verified'),
    [protocols, referenceSystem]
  );

  const overlayProtocol = compatibleProtocols.find((p) => p.id === overlayProtocolId) ?? null;

  const filteredPoints = useMemo(() => {
    const q = normalize(search.trim());
    const exact = points.find(p => normalize(p.code) === q);
    return points.filter((p) => {
      if (exact && p.id !== exact.id) return false;
      if (overlayProtocol) {
        if (!overlayProtocol.points.some((pp) => pp.point_id === p.id)) return false;
      }
      if (regionFilter && p.region_code !== regionFilter) return false;
      if (onlyFavorites && !favPointIds.has(p.id)) return false;
      if (q) {
        const hay = `${p.code} ${p.name_pt} ${p.name_en} ${p.alternative_names.join(' ')} ${p.body_system}`.toLowerCase();
        if (!normalize(hay).includes(q)) return false;
      }
      return true;
    });
  }, [points, overlayProtocol, regionFilter, onlyFavorites, favPointIds, search]);

  const visible = filteredPoints.filter(p => p.coordinates.some(c => c.laterality === side && c.perspective === perspective));
  const regions = AURICULAR_REGIONS.filter(r => r.perspective === perspective && points.some(p => p.region_code === r.code));
  const toggleRegion = (code: AuricularRegionCode | null) => {
    setRegionFilter(regionFilter === code ? null : code);
    setActiveId(null);
    if (!multiSelect) setSelectedIds([]);
  };
  const activePoint = visible.find(p => p.id === activeId) ?? null;
  const hasFilters = Boolean(onlyFavorites || overlayProtocol);
  const canClearFilters = hasFilters || Boolean(regionFilter) || search.length > 0;
  // A região já aparece marcada nos botões, então não precisa de outra linha.
  const showActiveFilters = hasFilters || multiSelect || search.length > 0;
  const switchView = (view: EarPerspective) => {
    if (!multiSelect) setSelectedIds([]);
    setPerspective(view);
    setRegionFilter(null);
    setActiveId(null);
  };
  const clearFilters = () => {
    setActiveId(null);
    if (!multiSelect) setSelectedIds([]);
    setSearch('');
    setRegionFilter(null);
    setOnlyFavorites(false);
    setOverlayProtocolId(null);
  };

  const handleSelectPoint = (pt: AuricularPoint) => {
    setActiveId(pt.id);
    if (multiSelect) {
      if (selectedIds.includes(pt.id)) setActiveId(null);
      setSelectedIds((prev) =>
        prev.includes(pt.id) ? prev.filter((id) => id !== pt.id) : [...prev, pt.id]
      );
    } else {
      setSelectedIds([pt.id]);
    }
  };

  const handleSwitchSystem = (next: ReferenceSystemCode) => {
    setReferenceSystem(next);
    setOverlayProtocolId(null);
    setRegionFilter(null);
    setSelectedIds([]);
    setActiveId(null);
    setPerspective('anterior');
    clearFilters();
  };

  const handleToggleFavorite = async (pt: AuricularPoint) => {
    if (!profile) return;
    const added = await auriRepository.toggleFavorite(profile.id, 'point', pt.id);
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
    showToast(added ? `${pt.name_pt} salvo nos favoritos.` : `${pt.name_pt} removido dos favoritos.`, 'info');
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setActiveId(null);
    if (!multiSelect) setSelectedIds([]);
    const q = normalize(value.trim());
    if (!q) return;
    const matches = points.filter(p => normalize([p.name_pt, p.name_en, p.code, ...p.alternative_names].join(' ')).includes(q));
    const match = points.find(p => normalize(p.code) === q) ?? (matches.length === 1 ? matches[0] : null);
    const face = match?.coordinates[0]?.perspective;
    if (face) switchView(face);
  };

  const closePoint = () => {
    setActiveId(null);
    if (!multiSelect) setSelectedIds([]);
  };
  const openPoint = (pt: AuricularPoint) => router.push({ pathname: '/points/[id]', params: { id: pt.id, side } });
  const chinese = referenceSystem === 'chinese_gbt13734';
  const sheet = (
    <PointSheet point={activePoint} favorite={activePoint ? favPointIds.has(activePoint.id) : false}
      onFavorite={handleToggleFavorite} onOpen={openPoint} onClose={closePoint} />
  );

  const header = (
    <AuriCurvedHeader
      title="Atlas auricular"
      subtitle={isPending ? 'Carregando pontos…' : points.length + ' pontos · ' + (chinese ? 'GB/T 13734-2008' : 'Nogier')}
      tabs={[{ key: 'chinese_gbt13734', label: 'Escola chinesa' }, { key: 'french_nogier', label: 'Escola francesa' }]}
      activeTab={referenceSystem} onTabChange={k => handleSwitchSystem(k as ReferenceSystemCode)}
      rightSlot={<View style={styles.row}>
        <HeaderButton label="Buscar ponto ou código" active={searching} onPress={() => {
          if (searching && search) handleSearch('');
          setSearching(!searching);
        }}><Search color={searching ? colors.lime : colors.onHeader} size={20} /></HeaderButton>
        <HeaderButton label="Filtros do atlas" active={filters || hasFilters} onPress={() => setFilters(!filters)}>
          <SlidersHorizontal color={filters || hasFilters ? colors.lime : colors.onHeader} size={20} />
        </HeaderButton>
      </View>}
    />
  );
  const legend = (
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: showLegend }} accessibilityLabel="Como ler o mapa: superfície e sob a dobra"
      onPress={() => setShowLegend(!showLegend)} style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, { backgroundColor: colors.text }]} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>Superfície</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, { borderWidth: 2, borderColor: colors.text }]} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>Sob a dobra</Text>
        <Info size={15} color={colors.textMuted} />
      </View>
    </Pressable>
  );
  const tools = (
    <>
      {searching && <AtlasReveal>
        <Input placeholder="Nome ou código, como CO10" accessibilityLabel="Buscar ponto ou código" value={search} autoFocus
          autoCapitalize="none" autoCorrect={false}
          leftIcon={<Search color={colors.textMuted} size={19} />} onChangeText={handleSearch} />
      </AtlasReveal>}
      {filters && <AtlasReveal><Card style={{ gap: 12 }}>
        <ChipWrap>
          <Chip label="Favoritos" active={onlyFavorites} onPress={() => setOnlyFavorites(!onlyFavorites)} />
          <Chip label="Selecionar vários" active={multiSelect} onPress={() => { setMultiSelect(!multiSelect); setSelectedIds([]); setActiveId(null); }} />
          <Chip label="Mostrar códigos" active={showPointLabels} onPress={() => setShowPointLabels(!showPointLabels)} />
        </ChipWrap>
        {compatibleProtocols.length > 0 && <ChipRow bleed={16} items={[
          { key: 'all', label: 'Todos os protocolos', active: !overlayProtocol, onPress: () => setOverlayProtocolId(null) },
          ...compatibleProtocols.map(p => ({ key: p.id, label: p.name, active: p.id === overlayProtocolId, onPress: () => setOverlayProtocolId(p.id) })),
        ]} />}
      </Card></AtlasReveal>}
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <AtlasSwitch labels={['Direita', 'Esquerda']} second={side === 'left'}
          onChange={left => setSide(left ? 'left' : 'right')} />
        <AtlasSwitch labels={['Anterior', 'Posterior']} second={perspective === 'posterior'}
          onChange={back => switchView(back ? 'posterior' : 'anterior')} />
      </View>
      {showActiveFilters && <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {overlayProtocol && <Badge label={overlayProtocol.name} />}
        {onlyFavorites && <Badge label="Favoritos" />}
        {regionFilter && <Badge label={AURICULAR_REGIONS.find(r => r.code === regionFilter)?.name_pt ?? regionFilter} />}
        {multiSelect && <Badge label={selectedIds.length + ' selecionados'} tone="forest" />}
        {canClearFilters && <Pressable accessibilityRole="button" onPress={clearFilters} style={[styles.row, styles.clear]}>
          <X size={16} color={colors.accent} /><Text style={[typography.label, { color: colors.accent }]}>Limpar</Text>
        </Pressable>}
      </View>}
    </>
  );
  const map = (
    <>
      {isPending ? <Text style={{ color: colors.textSecondary }}>Carregando mapa…</Text>
        : visible.length > 0 ? <AtlasReveal key={perspective + referenceSystem + side}>
          <EarAtlasSvg focusedId={activeId ?? undefined} side={side} perspective={perspective}
            points={visible} selectedPointIds={selectedIds} highlightedRegion={regionFilter} showLabels={showPointLabels}
            height={mapHeight} focusLift={isTablet ? 0 : 64} caption={false} footer={legend} onSelectPoint={handleSelectPoint} />
        </AtlasReveal>
        : <Card style={{ gap: 10 }}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Nenhum ponto nesta vista.</Text>
            {filteredPoints.length > 0 && <Button label="Ver outra face" onPress={() => switchView(perspective === 'posterior' ? 'anterior' : 'posterior')} />}
            {canClearFilters && <Button label="Limpar filtros" variant="outline" onPress={clearFilters} />}
          </Card>}
      {regions.length > 1 && <ChipRow key={perspective + referenceSystem} bleed={isTablet ? 0 : undefined} items={[
        { key: 'all', label: 'Orelha inteira', active: !regionFilter, onPress: () => toggleRegion(null) },
        ...regions.map(r => ({ key: r.code, label: r.name_pt, active: regionFilter === r.code, onPress: () => toggleRegion(r.code) })),
      ]} />}
      {showLegend && <AtlasReveal><Card style={{ gap: 8 }}>
        <Text style={[typography.h3, { color: colors.text }]}>Como ler o mapa</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          {chinese
            ? 'As linhas seguem as zonas da GB/T 13734-2008. O ponto marca o centro da área ou o lugar exato indicado pela norma. A área toda pertence ao ponto.'
            : 'A escola francesa descreve marcos anatômicos, sem zonas. As posições são relativas à mesma orelha.'}
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Toque em qualquer parte da orelha para ver o ponto. Escolha uma região para aproximar e ler os códigos.</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>Material de estudo. Orelhas reais variam, e a localização não comprova eficácia.</Text>
      </Card></AtlasReveal>}
    </>
  );
  const list = (
    <>
      {isTablet && sheet}
      <SectionHeader title={visible.length === 1 ? '1 ponto nesta vista' : visible.length + ' pontos nesta vista'} />
      {visible.length > 0 && <Card style={{ paddingVertical: 4, paddingHorizontal: 0 }}>
        {visible.map((pt, i) => {
          const on = selectedIds.includes(pt.id);
          return (
            <Pressable key={pt.id} accessibilityRole="button" accessibilityLabel={pt.code + ', ' + pt.name_pt} accessibilityState={{ selected: on }}
              onPress={() => multiSelect || split ? handleSelectPoint(pt) : openPoint(pt)}
              style={({ pressed }) => [styles.listItem, { borderTopColor: colors.border, borderTopWidth: i ? 1 : 0, backgroundColor: pressed ? colors.surfaceMuted : 'transparent' }]}>
              <View style={[styles.listCode, { backgroundColor: on ? colors.lime : colors.soft }]}>
                <Text style={[typography.label, { color: on ? colors.onLime : colors.heading }]}>{pt.code}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700' }]}>{pt.name_pt}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>{AURICULAR_REGIONS.find(r => r.code === pt.region_code)?.name_pt}</Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          );
        })}
      </Card>}
    </>
  );

  if (split) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          {header}
          <View style={[page, styles.split, { gap: 8 }]}>
            <ScrollView style={[pageScroll, { flex: 1.18 }]} contentContainerStyle={[styles.column, { gap, paddingBottom: dockSpace }]} keyboardShouldPersistTaps="handled">{tools}{map}</ScrollView>
            <ScrollView style={[pageScroll, { flex: 1 }]} contentContainerStyle={[styles.column, { gap, paddingBottom: dockSpace }]} keyboardShouldPersistTaps="handled">{list}</ScrollView>
          </View>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView style={[pageScroll, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: dockSpace }} keyboardShouldPersistTaps="handled">
        {header}
        <View style={[page, { paddingTop: 14, gap: 12 }]}>
          {tools}
          <Columns ratio={[1.28, 1]} left={map} right={list} />
        </View>
      </ScrollView>
      {!isTablet && <View pointerEvents="box-none" style={[styles.sheet, { bottom: dockSpace - 8 }]}>{sheet}</View>}
    </SafeAreaView>
  );
}

function HeaderButton({ label, active, onPress, children }: React.PropsWithChildren<{ label: string; active: boolean; onPress: () => void }>) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: active }} onPress={onPress}
      style={({ pressed }) => [styles.headerButton, { backgroundColor: colors.headerButton, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  split: { flex: 1, flexDirection: 'row' },
  column: { paddingTop: 14, paddingHorizontal: 4 },
  headerButton: { width: TOUCH, height: TOUCH, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  clear: { minHeight: TOUCH, paddingHorizontal: 6 },
  legend: { minHeight: TOUCH, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', columnGap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 14, paddingVertical: 9 },
  listCode: { minWidth: 62, alignItems: 'center', borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 5 },
  sheet: { position: 'absolute', left: 12, right: 12 },
});
