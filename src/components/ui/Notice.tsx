import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { AlertTriangle, Check, CloudOff, Info, RefreshCw, X } from 'lucide-react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { useSyncStore } from '@/store/syncStore';
import { useUiStore } from '@/store/uiStore';
import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';
const ICONS = { info: Info, success: Check, warning: AlertTriangle, danger: AlertTriangle };

function useTone(tone: NoticeTone) {
  const { colors } = useTheme();
  return {
    info: { fg: colors.info, soft: colors.infoSoft },
    success: { fg: colors.success, soft: colors.successSoft },
    warning: { fg: colors.warning, soft: colors.warningSoft },
    danger: { fg: colors.danger, soft: colors.dangerSoft },
  }[tone];
}

/**
 * Aviso fixo na tela. A cor fica só no ícone: o texto continua fácil de ler
 * e o aviso não disputa atenção com o conteúdo. `quiet` tira a caixa, para notas de rodapé.
 */
export function Notice({ text, title, tone = 'info', quiet }: { text: string; title?: string; tone?: NoticeTone; quiet?: boolean }) {
  const { colors } = useTheme();
  const { fg, soft } = useTone(tone);
  const Icon = ICONS[tone];
  if (quiet) {
    return (
      <View style={styles.quiet}>
        <Icon size={15} color={tone === 'info' ? colors.textMuted : fg} style={{ marginTop: 2 }} />
        <Text style={[typography.caption, { flex: 1, color: colors.textMuted }]}>{text}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.notice, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.tile, { backgroundColor: soft }]}><Icon size={17} color={fg} /></View>
      <View style={styles.body}>
        {title && <Text style={[typography.bodyMedium, { color: colors.text }]}>{title}</Text>}
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{text}</Text>
      </View>
    </View>
  );
}

/** Faixa de conexão. Só aparece quando há algo a dizer, e nesse caso já ocupa a área segura do topo. */
export function ConnectivityBanner({ children }: React.PropsWithChildren) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { top, left, right } = insets;
  const isOnline = useSyncStore((s) => s.isOnline);
  const pending = useSyncStore((s) => s.queue.filter((q) => q.status === 'pending').length);
  const waiting = pending === 1 ? '1 alteração espera a conexão' : `${pending} alterações esperam a conexão`;
  const shown = !isOnline || pending > 0;
  return <>
    {shown && <View accessibilityRole="alert" style={[styles.banner, {
      backgroundColor: colors.surface, borderBottomColor: colors.border, paddingTop: top + 8, paddingLeft: left + 16, paddingRight: right + 16,
    }]}>
      {isOnline ? <RefreshCw size={15} color={colors.info} /> : <CloudOff size={15} color={colors.warning} />}
      <Text style={[typography.caption, { flex: 1, color: colors.textSecondary }]}>
        {isOnline ? `${waiting}.` : `Sem conexão. O atlas e os protocolos continuam aqui${pending ? `, e ${waiting}` : ''}.`}
      </Text>
    </View>}
    <SafeAreaInsetsContext.Provider value={shown ? { ...insets, top: 0 } : insets}>{children}</SafeAreaInsetsContext.Provider>
  </>;
}

/**
 * Aviso que aparece e some. A borda na cor do estado o separa de qualquer fundo:
 * o verde do cabeçalho, o branco das telas e o grafite do modo escuro.
 * No celular desce do topo, ao centro; no computador fica no canto, fora do caminho.
 */
export function ToastOverlay() {
  const { colors, shadows } = useTheme();
  const { top } = useSafeAreaInsets();
  const { isDesktop } = useResponsive();
  const reduced = useReducedMotion();
  const toast = useUiStore((s) => s.toastMessage);
  const clear = useUiStore((s) => s.clearToast);
  const [shown, setShown] = useState(toast);
  if (toast && toast !== shown) setShown(toast);
  const open = useSharedValue(0);
  const visible = Boolean(toast);
  const tone = shown?.tone ?? 'info';
  const { fg, soft } = useTone(tone);

  useEffect(() => {
    if (!toast) return;
    // Erro fica mais tempo: a pessoa precisa ler o que fazer.
    const wait = (toast.tone === 'danger' || toast.tone === 'warning' ? 4200 : 2600) + toast.text.length * 25;
    const timer = setTimeout(clear, wait);
    return () => clearTimeout(timer);
  }, [toast, clear]);

  useEffect(() => {
    if (reduced) {
      open.set(visible ? 1 : 0);
      return;
    }
    open.set(withTiming(visible ? 1 : 0, visible ? motion.reveal : motion.exit, (done) => {
      if (done && !visible) scheduleOnRN(setShown, null);
    }));
  }, [visible, open, reduced]);
  const style = useAnimatedStyle(() => ({
    opacity: open.get(),
    transform: [{ translateY: (open.get() - 1) * 18 }],
  }));

  if (!shown || (reduced && !visible)) return null;
  const Icon = ICONS[tone];
  return (
    <View pointerEvents="box-none" style={[styles.toastWrap, isDesktop && styles.toastCorner, { top: top + (isDesktop ? 24 : 10) }]}>
      <Animated.View accessibilityRole="alert" accessibilityLiveRegion="polite" pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.toast, shadows.lg, { backgroundColor: colors.surfaceElevated, borderColor: fg }, style]}>
        <View style={[styles.tile, { backgroundColor: soft }]}><Icon size={17} color={fg} strokeWidth={2.4} /></View>
        <Text style={[typography.bodyMedium, styles.toastText, { color: colors.text }]}>{shown.text}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" onPress={clear} style={styles.close}>
          <X size={17} color={colors.textMuted} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1 },
  quiet: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 2 },
  body: { flex: 1, gap: 2, minHeight: 32, justifyContent: 'center' },
  tile: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 8, borderBottomWidth: 1 },
  // Em linha para o cartão encolher com o texto: em coluna, um texto longo passava da tela.
  toastWrap: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', zIndex: 50 },
  toastCorner: { left: undefined, right: 24, justifyContent: 'flex-end' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 12, paddingVertical: 4, borderRadius: radius.lg, borderWidth: 1.5, maxWidth: 460, flexShrink: 1 },
  toastText: { flexShrink: 1, fontSize: 14, lineHeight: 19, paddingVertical: 8 },
  close: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
