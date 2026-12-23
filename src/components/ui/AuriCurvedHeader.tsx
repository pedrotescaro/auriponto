import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme/ThemeProvider';
import { HEADER_RADIUS, HEADER_SCALE, TOUCH, typography } from '@/theme/tokens';
import { SlidingUnderline, useTabSlots } from './SlidingUnderline';

export interface CurvedHeaderTab {
  key: string;
  label: string;
}

interface AuriCurvedHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  tabs?: CurvedHeaderTab[];
  activeTab?: string;
  onTabChange?: (key: string) => void;
  children?: React.ReactNode;
}

/**
 * Marca-d'água diagonal do cabeçalho: uma cápsula inclinada com pontos, no canto superior direito.
 */
export const HeaderDiagonalWatermark: React.FC = () => {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
  <View pointerEvents="none" style={styles.watermarkWrap}>
    <Svg width={190} height={150} viewBox="0 0 190 150">
      <G transform="translate(30, -53) rotate(34)">
        {/* Cápsula diagonal principal */}
        <Rect
          x={0}
          y={0}
          width={225}
          height={56}
          rx={28}
          fill={colors.watermark}
        />
        {/* Pontos e traço divisor estilizado interno */}
        <Circle cx={42} cy={28} r={11} fill={colors.watermarkDot} />
        <Circle cx={78} cy={28} r={11} fill={colors.watermarkDot} />
        <Circle cx={117} cy={28} r={11} fill={colors.watermarkDot} />
        <Circle cx={153} cy={28} r={11} fill={colors.watermarkDot} />
      </G>
      {/* Sob a barra de status o desenho some aos poucos, sem corte reto. */}
      {top > 0 && (
        <>
          <Defs>
            <LinearGradient id="header-fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.headerBg} stopOpacity={1} />
              <Stop offset="1" stopColor={colors.headerBg} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width={190} height={58} fill="url(#header-fade)" />
        </>
      )}
    </Svg>
  </View>
  );
};

/** Ação principal da tela, no canto do cabeçalho. */
export function HeaderAction({ label, accessibilityLabel, icon: Icon, onPress }: { label: string; accessibilityLabel: string; icon: typeof ChevronLeft; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.action, { backgroundColor: pressed ? colors.limePressed : colors.lime }]}>
      <Icon size={17} color={colors.onLime} />
      <Text maxFontSizeMultiplier={HEADER_SCALE} style={[typography.label, { color: colors.onLime }]}>{label}</Text>
    </Pressable>
  );
}

export const AuriCurvedHeader: React.FC<AuriCurvedHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightSlot,
  tabs,
  activeTab,
  onTabChange,
  children,
}) => {
  const { colors } = useTheme();
  const { gutters, contentMaxWidth, short } = useResponsive();
  const { slots, onSlot } = useTabSlots();
  const hasFlushTabs = Boolean(tabs && tabs.length > 0);

  return (
    <View
      style={[
        styles.hero,
        {
          backgroundColor: colors.headerBg,
          paddingTop: short ? 10 : 22,
          paddingBottom: hasFlushTabs ? 0 : short ? 14 : 27,
          ...gutters,
        },
      ]}
    >
      <HeaderDiagonalWatermark />

      <View style={[styles.inner, { maxWidth: contentMaxWidth }]}>
        <View style={styles.topRow}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              style={({ pressed }) => [
                styles.circleBackBtn,
                { borderColor: colors.headerControlBorder, backgroundColor: pressed ? colors.headerPressed : colors.headerControl },
              ]}
            >
              <ChevronLeft size={20} color={colors.onHeader} />
            </Pressable>
          ) : null}

          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={HEADER_SCALE} style={[styles.title, { color: colors.onHeader }]}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.onHeaderMuted }]}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          {rightSlot}
        </View>

        {children}

        {hasFlushTabs && tabs ? (
          <View style={styles.tabsRow} accessibilityRole="tablist">
            {tabs.map((tab) => {
              const active = tab.key === activeTab;
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => onTabChange?.(tab.key)}
                  onLayout={onSlot(tab.key)}
                  style={[styles.tabBtn, tabs.length > 3 && styles.tabFluid]}
                >
                  <Text
                    maxFontSizeMultiplier={tabs.length > 2 ? HEADER_SCALE : undefined}
                    style={[
                      typography.label,
                      styles.tabLabel,
                      { color: active ? colors.onHeader : colors.onHeaderMuted },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
            <SlidingUnderline slot={activeTab ? slots[activeTab] : undefined} color={colors.lime} height={5} inset={0.14} maxWidth={145} />
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: {
    borderBottomLeftRadius: HEADER_RADIUS,
    borderBottomRightRadius: HEADER_RADIUS,
    overflow: 'hidden',
    position: 'relative',
  },
  watermarkWrap: {
    position: 'absolute',
    top: -6,
    right: -14,
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  circleBackBtn: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as object) : {}),
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: TOUCH, paddingHorizontal: 15, borderRadius: 999 },
  title: {
    ...typography.h1,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 18,
    paddingHorizontal: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: TOUCH,
    paddingTop: 11,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as object) : {}),
  },
  // Com quatro abas, cada uma ocupa o que o texto pede e o resto é dividido.
  tabFluid: { flex: undefined, flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: 3 },
  tabLabel: {
    fontSize: 13.5,
    textAlign: 'center',
    paddingBottom: 18,
  },
});
