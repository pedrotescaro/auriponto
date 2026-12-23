import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { peekGap } from '@/theme/layout';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing, TITLE_SCALE, TOUCH, typography } from '@/theme/tokens';

export { ConnectivityBanner, Notice, ToastOverlay } from './Notice';
export { Segmented } from './Segmented';

// -----------------------------------------------------------------------------
// Button
// -----------------------------------------------------------------------------
export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'forest' | 'selected' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

/** O ícone segue a cor do texto do botão, a menos que traga a própria. */
function tinted(icon: React.ReactNode, color: string) {
  if (!React.isValidElement<{ color?: string }>(icon)) return icon;
  return React.cloneElement(icon, { color: icon.props.color ?? color });
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
}) => {
  const { colors, isDark } = useTheme();
  const isDisabled = disabled || loading;
  // No escuro o botão desligado perde a cor em vez de ficar translúcido.
  const off = isDark && disabled && !loading;

  const look = {
    primary: { bg: colors.accent, fg: colors.onAccent },
    forest: { bg: colors.action, fg: colors.onAction },
    selected: { bg: colors.neutralFill, fg: colors.onNeutralFill },
    secondary: { bg: colors.soft, fg: colors.heading },
    danger: { bg: colors.dangerAction, fg: colors.onDangerAction },
    outline: { bg: colors.controlQuiet, fg: colors.text },
    ghost: { bg: 'transparent', fg: colors.text },
  }[variant];
  const bg = off && variant !== 'ghost' ? colors.control : look.bg;
  const fg = off ? colors.disabled : look.fg;

  const padY = size === 'sm' ? 8 : size === 'lg' ? 14 : 11;
  const padX = size === 'sm' ? 12 : size === 'lg' ? 20 : 16;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed, hovered }: WebPress) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'outline' ? colors.controlBorder : variant === 'selected' ? colors.rowSelectedBorder : 'transparent',
          borderWidth: variant === 'outline' ? 1 : 0,
          paddingVertical: padY,
          paddingHorizontal: padX,
          opacity: off ? 1 : isDisabled ? 0.55 : pressed ? 0.85 : hovered ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {tinted(icon, fg)}
          <Text
            style={[
              styles.buttonLabel,
              {
                color: fg,
                fontSize: size === 'sm' ? 13 : size === 'lg' ? 16 : 14,
              },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
};

// -----------------------------------------------------------------------------
// Card
// -----------------------------------------------------------------------------
/** No computador, o cartão reage ao ponteiro antes do clique. */
type WebPress = { pressed: boolean; hovered?: boolean };

export const Card: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  elevated?: boolean;
}> = ({ children, style, onPress, elevated = true }) => {
  const { colors, shadows } = useTheme();
  const baseStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: elevated ? 0 : 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...(elevated ? shadows.sm : {}),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed, hovered }: WebPress) => [baseStyle, style, hovered && shadows.md, pressed && { opacity: 0.92, transform: [{ scale: 0.992 }] }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[baseStyle, style]}>{children}</View>;
};

// -----------------------------------------------------------------------------
// Badge
// -----------------------------------------------------------------------------
export const Badge: React.FC<{
  label: string;
  tone?: 'sage' | 'forest' | 'champagne' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  icon?: React.ReactNode;
  style?: ViewStyle;
}> = ({ label, tone = 'sage', icon, style }) => {
  const { colors } = useTheme();
  const map = {
    sage: { bg: colors.soft, fg: colors.heading },
    forest: { bg: colors.neutralFill, fg: colors.onNeutralFill },
    champagne: { bg: colors.protectedSoft, fg: colors.onProtectedSoft },
    success: { bg: colors.successSoft, fg: colors.success },
    warning: { bg: colors.warningSoft, fg: colors.warning },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    info: { bg: colors.infoSoft, fg: colors.info },
    neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
  } as const;
  const theme = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: theme.bg }, style]}>
      {icon}
      <Text style={[styles.badgeText, { color: theme.fg }]}>
        {label}
      </Text>
    </View>
  );
};

// -----------------------------------------------------------------------------
// Input
// -----------------------------------------------------------------------------
export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helper?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, helper, leftIcon, style, ...rest }) => {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  // No celular a caixa já cresce com o texto. No navegador é preciso medir.
  const [tall, setTall] = useState(0);
  const grows = rest.multiline && Platform.OS === 'web';
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={[typography.label, { color: colors.textSecondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.control,
            borderColor: error ? colors.danger : focused ? colors.focusRing : colors.fieldBorder,
          },
          rest.multiline ? { alignItems: 'flex-start', paddingVertical: 10, minHeight: 84 } : null,
        ]}
      >
        {leftIcon}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            Platform.OS === 'web' && ({ outline: 'none' } as object),
            { color: colors.text },
            rest.multiline ? { textAlignVertical: 'top' } : null,
            grows && { minHeight: 64, height: Math.max(64, tall) },
            style,
          ]}
          onContentSizeChange={grows ? (e) => setTall(e.nativeEvent.contentSize.height) : undefined}
          {...rest}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
        />
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text>
      ) : helper ? (
        <Text style={[typography.caption, { color: colors.textMuted }]}>{helper}</Text>
      ) : null}
    </View>
  );
};

// -----------------------------------------------------------------------------
// Chip / Segmented Tabs
// -----------------------------------------------------------------------------
interface ChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
  icon?: React.ReactNode;
}

/** A cápsula tem 40 de altura. A área de toque em volta completa os 48. */
export const Chip: React.FC<ChipProps> = ({ label, active, onPress, icon }) => {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={styles.chipHit}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.chip,
            {
              transform: [{ scale: pressed ? 0.97 : 1 }],
              backgroundColor: active ? colors.action : colors.control,
              borderColor: active ? colors.action : colors.border,
            },
          ]}
        >
          {icon}
          <Text style={[typography.label, { flexShrink: 1, color: active ? colors.onAction : colors.textSecondary }]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

/** Chips que quebram de linha. */
export const ChipWrap: React.FC<React.PropsWithChildren> = ({ children }) => (
  <View style={styles.chipWrap}>{children}</View>
);

/**
 * Fileira de chips com rolagem lateral. Vai até a borda e sempre deixa um chip
 * cortado quando há mais para ver.
 */
export const ChipRow: React.FC<{ items: (ChipProps & { key: string })[]; bleed?: number }> = ({ items, bleed }) => {
  const { gutter } = useResponsive();
  const pad = bleed ?? gutter;
  const [viewport, setViewport] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const gap = peekGap(items.map((item) => widths[item.key] ?? 0), viewport, pad);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -pad, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: pad, gap }}
      onLayout={(e) => setViewport(Math.round(e.nativeEvent.layout.width))}
    >
      {items.map(({ key, ...chip }) => (
        <View key={key} onLayout={(e) => {
          const width = Math.round(e.nativeEvent.layout.width);
          setWidths((old) => (old[key] === width ? old : { ...old, [key]: width }));
        }}>
          <Chip {...chip} />
        </View>
      ))}
    </ScrollView>
  );
};

// -----------------------------------------------------------------------------
// ToggleRow: a linha inteira liga e desliga
// -----------------------------------------------------------------------------
export const ToggleRow: React.FC<{
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  color?: string;
}> = ({ value, onValueChange, label, hint, icon, color }) => {
  const { colors } = useTheme();
  const thumb = value ? colors.onControlOn : colors.onSwitchOff;
  // No navegador, o botão ligado tem uma cor própria fora da paleta.
  const web = Platform.OS === 'web' ? { activeThumbColor: colors.onControlOn } : null;
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [styles.toggleRow, { opacity: pressed ? 0.7 : 1 }]}
    >
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>{label}</Text>
        {hint ? <Text style={[typography.micro, { color: colors.textMuted }]}>{hint}</Text> : null}
      </View>
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
        <Switch value={value} focusable={false} thumbColor={thumb}
          trackColor={{ false: colors.controlOff, true: color ?? colors.controlOn }} {...web} />
      </View>
    </Pressable>
  );
};

// -----------------------------------------------------------------------------
// Avatar
// -----------------------------------------------------------------------------
export const Avatar: React.FC<{ name: string; size?: number; tone?: 'sage' | 'forest' | 'champagne' }> = ({
  name,
  size = 44,
  tone = 'sage',
}) => {
  const { colors, isDark } = useTheme();
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  // No escuro o avatar fica neutro: o limão é só para ação e seleção.
  const bright = tone === 'champagne' && !isDark;
  const bg = tone === 'forest' || isDark ? colors.neutralFill : bright ? colors.lime : colors.soft;
  const fg = tone === 'forest' || isDark ? colors.onNeutralFill : bright ? colors.onLime : colors.heading;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityLabel={`Avatar de ${name}`}
    >
      <Text maxFontSizeMultiplier={1.2} style={{ color: fg, fontWeight: '700', fontSize: Math.max(12, size * 0.34) }}>
        {initials || 'A'}
      </Text>
    </View>
  );
};

// -----------------------------------------------------------------------------
// SectionHeader
// -----------------------------------------------------------------------------
export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitle}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h3, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>{subtitle}</Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" style={styles.sectionAction}>
          <Text style={[typography.label, { color: colors.accent, textAlign: 'right' }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

// -----------------------------------------------------------------------------
// Skeleton & EmptyState
// -----------------------------------------------------------------------------
export const Skeleton: React.FC<{ height?: number; width?: number | `${number}%`; radiusVal?: number; color?: string }> = ({
  height = 18,
  width = '100%',
  radiusVal = 10,
  color,
}) => {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const breath = useSharedValue(0.9);
  useEffect(() => {
    if (!reduced) breath.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true));
  }, [breath, reduced]);
  const pulse = useAnimatedStyle(() => ({ opacity: breath.get() }));
  return (
    <Animated.View
      accessibilityLabel="Carregando"
      style={[{ height, width, borderRadius: radiusVal, backgroundColor: color ?? colors.surfaceMuted }, pulse]}
    />
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.soft }]}>{icon}</View>
      <Text style={[typography.h3, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center', maxWidth: 320 }]}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={{ marginTop: 8 }} />
      ) : null}
    </View>
  );
};

// -----------------------------------------------------------------------------
// ModalSheet
// -----------------------------------------------------------------------------
export const ModalSheet: React.FC<{
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ visible, title, onClose, children }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={[styles.modalBackdrop, {
        backgroundColor: colors.backdrop,
        paddingTop: insets.top + 18, paddingBottom: insets.bottom + 18, paddingLeft: insets.left + 18, paddingRight: insets.right + 18,
      }]}>
        <View accessibilityViewIsModal style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[typography.h3, { color: colors.text, flex: 1 }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" style={styles.modalClose}>
              <X size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

/** Ações que não cabem na linha, cada uma com ícone e texto. */
export const ActionMenu: React.FC<{
  visible: boolean;
  title: string;
  onClose: () => void;
  items: { key: string; label: string; icon: React.ReactNode; danger?: boolean; onPress: () => void }[];
}> = ({ visible, title, onClose, items }) => {
  const { colors } = useTheme();
  return (
    <ModalSheet visible={visible} title={title} onClose={onClose}>
      <View style={{ marginVertical: -8 }}>
        {items.map((item, i) => (
          <Pressable
            key={item.key}
            accessibilityRole="menuitem"
            onPress={() => { onClose(); item.onPress(); }}
            style={({ pressed }) => [styles.menuItem, {
              borderTopWidth: i ? 1 : 0, borderTopColor: colors.border, opacity: pressed ? 0.6 : 1,
            }]}
          >
            {tinted(item.icon, item.danger ? colors.danger : colors.text)}
            <Text style={[typography.bodyMedium, { flex: 1, color: item.danger ? colors.danger : colors.text }]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </ModalSheet>
  );
};

// -----------------------------------------------------------------------------
// ScaleSelector (0..10 EVA Dor, Sono, Estresse, Bem-estar)
// -----------------------------------------------------------------------------
export const ScaleSelector: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  lowLabel?: string;
  highLabel?: string;
}> = ({ label, value, onChange, lowLabel = '0', highLabel = '10' }) => {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  // Onze notas com 48 de toque: uma, duas ou três linhas conforme a largura.
  const columns = [11, 6, 4].find((n) => width >= n * TOUCH + (n - 1) * SCALE_GAP) ?? 3;
  const cell = width ? (width - (columns - 1) * SCALE_GAP) / columns - 0.01 : TOUCH;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>{label}</Text>
        <Badge label={`${value}/10`} tone={value >= 7 ? 'champagne' : 'sage'} style={{ alignSelf: 'center' }} />
      </View>
      <View accessibilityRole="radiogroup" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SCALE_GAP }}>
        {Array.from({ length: 11 }, (_, n) => {
          const active = n === value;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(n)}
              accessibilityRole="radio"
              accessibilityLabel={`${label}: ${n}`}
              accessibilityState={{ checked: active }}
              style={[
                styles.scaleBtn,
                {
                  width: cell,
                  backgroundColor: active ? colors.action : colors.control,
                  borderColor: active ? colors.action : colors.border,
                },
              ]}
            >
              <Text style={[typography.label, { color: active ? colors.onAction : colors.text }]}>
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[typography.micro, { color: colors.textMuted }]}>{lowLabel}</Text>
        <Text style={[typography.micro, { color: colors.textMuted }]}>{highLabel}</Text>
      </View>
    </View>
  );
};

const SCALE_GAP = 6;

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    maxWidth: '100%',
    borderRadius: radius.md,
  },
  buttonLabel: {
    fontFamily: 'Nunito',
    flexShrink: 1,
    fontWeight: '800',
    textAlign: 'center',
  },
  badge: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: 'Nunito',
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: TOUCH,
  },
  input: {
    fontFamily: 'Nunito',
    minWidth: 0,
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  chipHit: { minHeight: TOUCH, minWidth: TOUCH, maxWidth: '100%', justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  sectionAction: { minHeight: TOUCH, minWidth: TOUCH, justifyContent: 'center', flexShrink: 1 },
  sectionTitle: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  emptyState: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 10,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxHeight: '100%',
    maxWidth: 520,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
    paddingRight: 6,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  modalClose: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 10 },
  scaleBtn: {
    minHeight: TOUCH,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
