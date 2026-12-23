import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Heart, Plus } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { useQueryClient } from '@tanstack/react-query';
import { EmptyState, Notice } from '@/components/ui';
import { AuriCurvedHeader, HeaderAction } from '@/components/ui/AuriCurvedHeader';
import { ProtocolPicker } from '@/components/protocols/ProtocolPicker';
import { useDockSpace } from '@/components/navigation/AuriFloatingTabBar';
import { CreateClinicalItemModal } from '@/components/modals/CreateClinicalItemModal';
import { useFavorites, usePoints, useProtocols } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { canAccess } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH } from '@/theme/tokens';

export default function ProtocolsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page } = useResponsive();
  const dockSpace = useDockSpace();
  const profile = useAuthStore((s) => s.profile);
  const canCreate = canAccess(profile?.role, 'create_custom_protocol');
  const showToast = useUiStore((s) => s.showToast);

  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const { data: protocols = [] } = useProtocols();
  const { data: points = [] } = usePoints();
  const { data: favorites = [] } = useFavorites();

  const favIds = useMemo(
    () => new Set(favorites.filter((f) => f.target_type === 'protocol').map((f) => f.target_id)),
    [favorites]
  );

  const catalog = useMemo(() => new Map(points.map((p) => [p.id, p])), [points]);
  const listed = onlyFavorites ? protocols.filter((p) => favIds.has(p.id)) : protocols;

  const handleToggleFav = async (protocolId: string, name: string) => {
    if (!profile) return;
    const added = await auriRepository.toggleFavorite(profile.id, 'protocol', protocolId);
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
    showToast(added ? `"${name}" favoritado.` : `"${name}" removido dos favoritos.`, 'info');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView
        style={[pageScroll, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: dockSpace }}
      >
        <AuriCurvedHeader
          title="Protocolos"
          tabs={[
            { key: 'all', label: 'Biblioteca' },
            { key: 'favorites', label: 'Favoritos' },
          ]}
          activeTab={onlyFavorites ? 'favorites' : 'all'}
          onTabChange={(k) => setOnlyFavorites(k === 'favorites')}
          rightSlot={canCreate ? <HeaderAction label="Novo" accessibilityLabel="Novo protocolo" icon={Plus} onPress={() => router.push('/protocols/new')} /> : undefined}
        />

        <View style={[page, { paddingTop: 12, gap: 12 }]}>
        {onlyFavorites && listed.length === 0 ? (
          <EmptyState
            icon={<Heart size={24} color={colors.tint} />}
            title="Nenhum favorito ainda"
            description="Toque no coração de um protocolo para guardar ele aqui."
          />
        ) : (
          <ProtocolPicker key={String(onlyFavorites)} protocols={listed} catalog={catalog} onPick={(p) => router.push(`/protocols/${p.id}`)}
            renderAction={(p) => {
              const isFav = favIds.has(p.id);
              return (
                <Pressable accessibilityRole="button" accessibilityLabel={`Favoritar ${p.name}`} accessibilityState={{ selected: isFav }}
                  onPress={() => handleToggleFav(p.id, p.name)} style={styles.heart}>
                  <Heart size={20} color={isFav ? colors.favorite : colors.textMuted} fill={isFav ? colors.favorite : 'transparent'} />
                </Pressable>
              );
            }} />
        )}
        {canCreate ? <CreateClinicalItemModal triggerLabel="Criar protocolo rápido" /> : null}
        <Notice quiet text="Material de estudo. A escolha dos pontos depende da sua avaliação." />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heart: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
