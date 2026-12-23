import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { BadgeCheck, ChevronRight, Heart, X } from 'lucide-react-native';
import { ATLAS_LOCATIONS, locationSources } from '@/data/atlasLocations';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { motion } from '@/theme/motion';
import { radius, TOUCH, typography } from '@/theme/tokens';
import type { AuricularPoint } from '@/types/domain';
import { AtlasReveal } from './AtlasMotion';

interface PointSheetProps {
  point: AuricularPoint | null;
  favorite: boolean;
  onFavorite: (point: AuricularPoint) => void;
  onOpen: (point: AuricularPoint) => void;
  onClose: () => void;
}

/** Ficha curta do ponto tocado. Sobe uma vez e troca só o conteúdo. */
export function PointSheet({ point, favorite, onFavorite, onOpen, onClose }: PointSheetProps) {
  const { colors, shadows } = useTheme();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const demo = useAuthStore((s) => s.isDemoMode);
  const [shown, setShown] = useState(point);
  if (point && point !== shown) setShown(point);
  const open = useSharedValue(0);
  const visible = Boolean(point);

  useEffect(() => {
    const target = visible ? 1 : 0;
    if (reduced) {
      open.set(target);
      return;
    }
    open.set(withTiming(target, visible ? motion.reveal : motion.exit, done => {
      if (done && !visible) scheduleOnRN(setShown, null);
    }));
  }, [visible, open, reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: open.get(),
    transform: [{ translateY: (1 - open.get()) * 30 }],
  }));

  if (!shown || (reduced && !visible)) return null;
  const [source] = locationSources(shown.code);
  const surface = ATLAS_LOCATIONS[shown.code]?.depth === 'surface';
  return (
    <Animated.View pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.sheet, shadows.lg, { backgroundColor: colors.surfaceElevated, borderColor: colors.border, maxHeight: height * 0.62 }, style]}>
      <ScrollView bounces={false} contentContainerStyle={styles.body}>
      <AtlasReveal key={shown.id} distance={5}>
        <View style={styles.row}>
          <View style={[styles.code, { backgroundColor: colors.codeTile }]}><Text style={[styles.codeText, { color: colors.onCodeTile }]}>{shown.code}</Text></View>
          <Text accessibilityLiveRegion="polite" style={[typography.h2, { flex: 1, color: colors.text }]}>{shown.name_pt}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Favoritar ponto" accessibilityState={{ selected: favorite }}
            style={styles.icon} onPress={() => onFavorite(shown)}>
            <Heart size={21} color={favorite ? colors.favoritePoint : colors.textMuted} fill={favorite ? colors.favoritePoint : 'transparent'} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar ficha" style={styles.icon} onPress={onClose}>
            <X size={21} color={colors.textMuted} />
          </Pressable>
        </View>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 8 }]}>{shown.location_description}</Text>
        {!surface && <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>Fica sob uma dobra. O mapa mostra a projeção.</Text>}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <BadgeCheck size={17} color={colors.tint} />
          <View style={styles.source}>
            <Text style={[typography.label, { color: colors.text }]}>{source?.label}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>{source?.detail.split(' · ')[0]}</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => onOpen(shown)}
            style={({ pressed }) => [styles.open, { backgroundColor: colors.action, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Text style={[typography.label, { color: colors.onAction }]}>Ficha e fontes</Text>
            <ChevronRight size={16} color={colors.onAction} />
          </Pressable>
        </View>
        {shown.review_status !== 'verified' &&
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: 10 }]}>
            {demo ? 'Em revisão clínica. Na demonstração, dá para testar com dados fictícios.' : 'Em revisão clínica. Ainda não pode entrar em atendimentos.'}
          </Text>}
      </AtlasReveal>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { borderRadius: radius.xl, borderWidth: 1 },
  body: { padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  source: { flexGrow: 1, flexShrink: 1, flexBasis: 110 },
  code: { marginRight: 4, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
  codeText: { fontFamily: 'Nunito', fontSize: 14, fontWeight: '800' },
  icon: { width: TOUCH, height: TOUCH, marginVertical: -8, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 9, marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  open: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: TOUCH, paddingLeft: 15, paddingRight: 10, borderRadius: 14 },
});
