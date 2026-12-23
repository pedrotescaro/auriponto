import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { locationSources } from '@/data/atlasLocations';
import { normReference } from '@/data/gbNorm';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2, ExternalLink, Heart, ShieldAlert, XCircle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { useQueryClient } from '@tanstack/react-query';
import { AuriCurvedHeader } from '@/components/ui/AuriCurvedHeader';
import { Columns } from '@/components/ui/Screen';
import { EarAtlasSvg } from '@/components/atlas/EarAtlasSvg';
import { Badge, Button, Card, Notice, SectionHeader } from '@/components/ui';
import { getEvidenceLabel, getReferenceSystemName } from '@/data/educationalSeed';
import { useFavorites, usePoint, useProtocols, useReferences } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { canReviewClinicalContent } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing, TOUCH, typography } from '@/theme/tokens';
import { EarSide } from '@/types/domain';
import { goBack } from '@/utils/goBack';

export default function PointDetailScreen() {
  const { id, side: requestedSide } = useLocalSearchParams<{ id: string; side?: EarSide }>();
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, isTablet, short, width, height, sideMenu } = useResponsive();
  const { bottom } = useSafeAreaInsets();
  const mapHeight = Math.round(!isTablet ? 310 : Math.max(240, Math.min((Math.min(width - sideMenu, 1264) - 64) * 0.45 * 1.3, short ? height - 90 : height - 240, 600)));
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const showToast = useUiStore((s) => s.showToast);

  const [side, setSide] = useState<EarSide>(requestedSide === 'left' ? 'left' : 'right');

  const { data: point } = usePoint(id);
  const { data: references = [] } = useReferences();
  const { data: protocols = [] } = useProtocols();
  const { data: favorites = [] } = useFavorites();

  if (!point) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
        <Button label="Voltar" onPress={() => goBack('/atlas')} />
      </SafeAreaView>
    );
  }

  const sources = locationSources(point.code);
  const norm = point.reference_system_code === 'chinese_gbt13734' ? normReference(point.code) : null;
  const isFav = favorites.some((f) => f.target_type === 'point' && f.target_id === point.id);
  const relatedRefs = references.filter((r) => point.reference_ids.includes(r.id));
  const relatedProtocols = protocols.filter((pr) => pr.points.some((pp) => pp.point_id === point.id));
  const perspective = point.coordinates[0]?.perspective ?? 'anterior';
  const canReview = canReviewClinicalContent(profile?.role);

  const handleFavorite = async () => {
    if (!profile) return;
    const added = await auriRepository.toggleFavorite(profile.id, 'point', point.id);
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
    showToast(added ? 'Ponto adicionado aos favoritos.' : 'Ponto removido dos favoritos.', 'info');
  };

  const handleReview = async (status: 'verified' | 'rejected') => {
    if (!profile) return;
    await auriRepository.reviewPoint(point.id, status, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['point', point.id] });
    queryClient.invalidateQueries({ queryKey: ['points'] });
    showToast(
      status === 'verified' ? 'Ponto aprovado e liberado para uso clínico.' : 'Ponto marcado como rejeitado.',
      status === 'verified' ? 'success' : 'warning'
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView style={[pageScroll, { backgroundColor: colors.background }]}>
        <AuriCurvedHeader title={point.name_pt} subtitle={point.code + ' · ' + getReferenceSystemName(point.reference_system_code)}
          onBack={() => goBack('/atlas')} rightSlot={
            <Pressable accessibilityRole="button" accessibilityLabel="Favoritar ponto" accessibilityState={{ selected: isFav }} onPress={handleFavorite} style={styles.heart}>
              <Heart size={23} color={isFav ? colors.favoriteOnHeader : colors.onHeader} fill={isFav ? colors.favoriteOnHeader : 'transparent'} />
            </Pressable>
          } />
        <View style={[page, { paddingTop: spacing.lg, paddingBottom: bottom + 40 }]}>
        <Columns ratio={[1, 1.15]} left={<>
        <View style={{ gap: 6 }}>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {point.name_en}
            {point.alternative_names.length > 0 ? ` · ${point.alternative_names.join(', ')}` : ''}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            <Badge
              label={point.review_status === 'verified' ? 'Catálogo educacional' : 'Em revisão'}
              tone={point.review_status === 'verified' ? 'success' : 'warning'}
              icon={point.review_status !== 'verified' ? <ShieldAlert size={11} color={colors.warning} /> : undefined}
            />
            <Badge label={`Região: ${point.region_code}`} tone="sage" />
          </View>
        </View>

        {point.review_status !== 'verified' ? (
          <Notice
            tone="warning"
            title="Em revisão clínica"
            text={`${point.clinical_notes_pending ?? 'Falta a conferência de um profissional.'} ${isDemo ? 'Na demonstração, dá para testar com dados fictícios.' : 'Ainda não pode entrar em atendimentos.'}`}
          />
        ) : null}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            label="Direita"
            size="sm"
            variant={side === 'right' ? 'selected' : 'outline'}
            onPress={() => setSide('right')}
          />
          <Button
            label="Esquerda"
            size="sm"
            variant={side === 'left' ? 'selected' : 'outline'}
            onPress={() => setSide('left')}
          />
        </View>

        <EarAtlasSvg
          side={side}
          perspective={perspective}
          points={[point]}
          selectedPointIds={[point.id]}
          highlightedRegion={point.region_code}
          height={mapHeight}
          interactiveControls={false}
        />
        </>} right={<>

        <Card style={{ gap: 10 }}>
          <SectionHeader title="Localização anatômica" />
          <Text style={[typography.body, { color: colors.text }]}>{point.location_description}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {point.reference_system_code === 'french_nogier' ? 'Os códigos FR são identificadores internos. ' : ''}
            A fonte descreve a região anatômica. A posição ilustrada é aproximada e não comprova eficácia ou validação clínica.
          </Text>
        </Card>

        {sources.length > 0 && (
          <Card style={{ gap: 4 }}>
            <SectionHeader title="Fontes da localização" />
            {norm && (
              <View style={[styles.norm, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[typography.h2, { color: colors.heading }]}>{norm.han}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>{norm.pinyin}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Nome original na norma, seção {norm.section}</Text>
                </View>
              </View>
            )}
            {sources.map((item) => (
              <Link key={item.url} href={item.url} target="_blank" asChild>
                <Pressable accessibilityRole="link" accessibilityLabel={`${item.label}, ${item.detail}`}
                  style={styles.source}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{item.label}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{item.detail}</Text>
                  </View>
                  <ExternalLink size={17} color={colors.tint} />
                </Pressable>
              </Link>
            ))}
            {norm && norm.rules.length > 0 && (
              <View style={{ gap: 4, marginTop: 6 }}>
                <Text style={[typography.label, { color: colors.text }]}>Como a norma delimita a zona</Text>
                {norm.rules.map((rule) => (
                  <Text key={rule} style={[typography.caption, { color: colors.textSecondary }]}>{rule}</Text>
                ))}
              </View>
            )}
          </Card>
        )}

        <Card style={{ gap: 10 }}>
          <SectionHeader title="Descrição" />
          {point.literature_applications.length > 0 && <Badge label={getEvidenceLabel(point.evidence_level)} tone="info" />}
          <Text style={[typography.body, { color: colors.textSecondary }]}>{point.description}</Text>
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Aplicações descritas na literatura" />
          {point.literature_applications.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Indicações omitidas até conclusão da revisão científica.
            </Text>
          ) : (
            point.literature_applications.map((app, i) => (
              <Text key={i} style={[typography.body, { color: colors.textSecondary }]}>
                • {app}
              </Text>
            ))
          )}
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Precauções e contraindicações" />
          <Text style={[typography.label, { color: colors.warning }]}>Precauções</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{point.precautions}</Text>
          <Text style={[typography.label, { color: colors.danger, marginTop: 6 }]}>Contraindicações</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{point.contraindications}</Text>
        </Card>

        {relatedRefs.length > 0 ? (
          <Card style={{ gap: 8 }}>
            <SectionHeader title="Referências bibliográficas" />
            {relatedRefs.map((r) => (
              <View key={r.id} style={{ gap: 2 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>{r.title}</Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>
                  {r.authors} ({r.publication_year || 'sem data'}){r.pmid ? ` · PMID ${r.pmid}` : ''}{r.doi ? ` · DOI ${r.doi}` : ''}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        {relatedProtocols.length > 0 ? (
          <Card style={{ gap: 8 }}>
            <SectionHeader title="Protocolos relacionados" />
            {relatedProtocols.map((pr) => (
              <Button
                key={pr.id}
                label={pr.name}
                variant="secondary"
                onPress={() => router.push(`/protocols/${pr.id}`)}
              />
            ))}
          </Card>
        ) : null}

        {canReview ? (
          <Card style={{ gap: 10, borderColor: colors.tint }}>
            <SectionHeader title="Painel do Revisor Clínico" subtitle="Valide conteúdo e coordenadas antes da liberação clínica" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Button
                label="Aprovar ponto"
                variant="forest"
                icon={<CheckCircle2 size={16} />}
                style={{ flexGrow: 1 }}
                onPress={() => handleReview('verified')}
              />
              <Button
                label="Rejeitar"
                variant="danger"
                icon={<XCircle size={16} />}
                style={{ flexGrow: 1 }}
                onPress={() => handleReview('rejected')}
              />
            </View>
          </Card>
        ) : null}
        </>} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heart: { width: TOUCH, height: TOUCH, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  norm: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginTop: 6 },
  source: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 6 },
});
