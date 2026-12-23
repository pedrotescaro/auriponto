import React, { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '@/hooks/useResponsive';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, typography } from '@/theme/tokens';
import { goBack } from '@/utils/goBack';
import { SafeAreaView } from './SafeAreaView';

export type ScrollHandle = React.ComponentRef<typeof ScrollView>;

interface ScreenProps {
  /** Nome da tela anterior, ao lado da seta. */
  back: string;
  onBack?: () => void;
  /** Tela que está no menu lateral: no computador ela dispensa o voltar. */
  root?: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** Ação no canto, na linha do voltar. */
  right?: React.ReactNode;
  /** Formulários e textos ficam numa coluna mais estreita. */
  reading?: boolean;
  /** Barra presa embaixo, sempre à mão. */
  footer?: React.ReactNode;
  /** Quando muda, a tela volta ao topo. */
  scrollKey?: string | number;
  scrollRef?: React.RefObject<ScrollHandle | null>;
  onScroll?: (y: number) => void;
}

/** Base das telas internas: margens da faixa de largura, área segura e voltar. */
export function Screen({ back, onBack, root, eyebrow, title, subtitle, right, reading, footer, scrollKey, scrollRef, onScroll, children }: React.PropsWithChildren<ScreenProps>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { page, reading: narrow, gap, isDesktop } = useResponsive();
  const hideBack = root && isDesktop;
  const own = useRef<ScrollHandle>(null);
  const scroll = scrollRef ?? own;
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [scrollKey, scroll]);
  const leave = onBack ?? (() => goBack());
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scroll} style={pageScroll} scrollEventThrottle={32} onScroll={onScroll && ((e) => onScroll(e.nativeEvent.contentOffset.y))} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[reading ? narrow : page, { paddingTop: hideBack ? 28 : 8, paddingBottom: (footer ? 0 : insets.bottom) + 40, gap }]}>
        {(!hideBack || right) && <View style={styles.bar}>
          {hideBack ? <View /> : <BackLink label={back} onPress={leave} />}
          {right}
        </View>}
        {(title || eyebrow) && <View style={{ gap: 4 }}>
          {eyebrow && <Text style={[typography.label, { color: colors.tint }]}>{eyebrow}</Text>}
          {title && <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>{title}</Text>}
          {subtitle && <Text style={[typography.caption, { color: colors.textMuted }]}>{subtitle}</Text>}
        </View>}
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View style={[reading ? narrow : page, styles.footerInner]}>{footer}</View>
      </View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Cartão único no meio da tela. Rola quando a tela é baixa ou a fonte é grande. */
export function CenteredScreen({ back, children }: React.PropsWithChildren<{ back?: string }>) {
  const { colors } = useTheme();
  const { gutters, gap } = useResponsive();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={pageScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.centered, gutters]}>
        <View style={[styles.card, { gap }]}>
          {back && <BackLink label={back} onPress={() => goBack()} />}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label.startsWith('Voltar') ? label : `Voltar: ${label}`} onPress={onPress}
      style={({ pressed }) => [styles.back, { opacity: pressed ? 0.6 : 1 }]}>
      <ArrowLeft size={20} color={colors.text} />
      <Text style={[typography.label, { color: colors.text, flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}

/** Duas colunas a partir de 600 de largura. Abaixo disso, uma embaixo da outra. */
export function Columns({ left, right, ratio = [1, 1], from = 'tablet' }: {
  left: React.ReactNode; right: React.ReactNode; ratio?: [number, number]; from?: 'tablet' | 'desktop';
}) {
  const { isTablet, isDesktop, gap } = useResponsive();
  const side = from === 'desktop' ? isDesktop : isTablet;
  const column = (flex: number) => side ? { flex, minWidth: 0, gap } : { gap };
  return (
    <View style={{ flexDirection: side ? 'row' : 'column', alignItems: side ? 'flex-start' : 'stretch', gap }}>
      <View style={column(ratio[0])}>{left}</View>
      <View style={column(ratio[1])}>{right}</View>
    </View>
  );
}

/** Grade de cartões iguais, com o número de colunas da faixa atual. */
export function CardGrid({ children, columns }: React.PropsWithChildren<{ columns?: number }>) {
  const { isTablet, gap } = useResponsive();
  const count = columns ?? (isTablet ? 2 : 1);
  const items = React.Children.toArray(children);
  if (count === 1) return <View style={{ gap }}>{items}</View>;
  const rows = Array.from({ length: Math.ceil(items.length / count) }, (_, i) => items.slice(i * count, i * count + count));
  return (
    <View style={{ gap }}>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: count }, (_, k) => <View key={k} style={styles.cell}>{row[k]}</View>)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  footer: { borderTopWidth: 1, paddingTop: 10 },
  footerInner: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: TOUCH, minWidth: TOUCH, flexShrink: 1 },
  cell: { flex: 1, minWidth: 0 },
  centered: { flexGrow: 1, justifyContent: 'center', paddingVertical: 16 },
  card: { width: '100%', maxWidth: 480, alignSelf: 'center' },
});
