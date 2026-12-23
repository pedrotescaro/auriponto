import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookMarked, BookOpen, CalendarDays, ClipboardList, Ear, FileText, Home, MessageCircle, Plus, User, Users,
} from 'lucide-react-native';
import { BrandName } from '@/components/brand/AuriLogo';
import { Avatar } from '@/components/ui';
import { useResponsive } from '@/hooks/useResponsive';
import { useTranslation } from '@/i18n';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';

interface Entry { href: string; label: string; icon: typeof Home; tab?: boolean; match: RegExp }

/** Formulários ocupam a tela toda: um toque no menu perderia o que já foi preenchido. */
const FOCUSED = /^\/(sessions\/new|patients\/new|protocols\/new|protocols\/[^/]+\/edit|anamnesis\/|quick-modal)/;

/** O menu lateral aparece no computador, em todas as telas menos entrada e formulários. */
export function useSideNav() {
  const { isDesktop } = useResponsive();
  const path = usePathname();
  const segments: string[] = useSegments();
  const signedIn = useAuthStore((s) => Boolean(s.profile) && s.mfaVerified);
  return isDesktop && signedIn && segments[0] !== '(auth)' && !FOCUSED.test(path);
}

export function SideNav() {
  const { colors } = useTheme();
  const { t, language } = useTranslation();
  const { sideMenu, isWide } = useResponsive();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const path = usePathname();
  const segments: string[] = useSegments();
  const profile = useAuthStore((s) => s.profile);
  const patients = canAccessRealPatients(profile?.role);
  const en = language === 'en-US';

  const main: Entry[] = [
    { href: '/', label: t.tabs.home, icon: Home, tab: true, match: /^\/$/ },
    { href: '/atlas', label: t.tabs.atlas, icon: Ear, tab: true, match: /^\/(atlas|points)/ },
    { href: '/patients', label: t.tabs.patients, icon: Users, tab: true, match: /^\/patients/ },
    { href: '/protocols', label: t.tabs.protocols, icon: BookMarked, tab: true, match: /^\/protocols/ },
  ];
  const work: Entry[] = [
    ...(patients ? [
      { href: '/agenda', label: en ? 'Schedule' : 'Agenda', icon: CalendarDays, match: /^\/agenda/ },
      { href: '/sessions', label: en ? 'Sessions' : 'Atendimentos', icon: ClipboardList, match: /^\/sessions/ },
    ] : []),
    { href: '/reports', label: en ? 'Reports' : 'Relatórios', icon: FileText, match: /^\/reports/ },
    { href: '/references', label: en ? 'References' : 'Referências', icon: BookOpen, match: /^\/references/ },
    { href: '/assistant', label: en ? 'Assistant' : 'Assistente', icon: MessageCircle, match: /^\/assistant/ },
  ];

  const go = ({ href, tab, match }: Entry) => {
    if (match.test(path) && path === href) return;
    const inTabs = segments[0] === '(tabs)';
    // Fecha o que está por cima das abas antes de trocar, para não empilhar outra cópia delas.
    // Por isso o voltar do navegador leva à última aba, sem repetir cada ferramenta aberta.
    if (!tab) router.push(href);
    else {
      if (!inTabs && router.canDismiss()) router.dismissAll();
      router.navigate(href);
    }
  };

  const row = (entry: Entry) => {
    const on = entry.match.test(path);
    const Icon = entry.icon;
    return (
      <Pressable key={entry.href} accessibilityRole="link" aria-current={on ? 'page' : undefined} accessibilityLabel={entry.label} onPress={() => go(entry)}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [isWide ? styles.row : styles.cell, {
          backgroundColor: on ? colors.rowSelected : pressed || hovered ? colors.surfaceMuted : 'transparent',
        }]}>
        <Icon size={20} color={on ? colors.heading : colors.textSecondary} strokeWidth={on ? 2.3 : 2} style={styles.icon} />
        <Text numberOfLines={isWide ? 2 : 1} maxFontSizeMultiplier={1.3} style={[isWide ? styles.label : styles.small, { color: on ? colors.heading : colors.textSecondary, fontWeight: on ? '800' : '600' }]}>{entry.label}</Text>
      </Pressable>
    );
  };

  return (
    <View role="navigation" aria-label={en ? 'Main menu' : 'Menu principal'} style={[styles.side, {
      width: sideMenu + insets.left, paddingLeft: insets.left, paddingTop: insets.top,
      backgroundColor: colors.surface, borderRightColor: colors.border,
    }]}>
      {isWide && <View style={styles.brand}><BrandName size={24} color={colors.heading} /></View>}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.list, !isWide && { paddingTop: 16 }]}>
        {patients && <Pressable accessibilityRole="button" accessibilityLabel={en ? 'New session' : 'Novo atendimento'} onPress={() => router.push('/sessions/new')}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.create, !isWide && styles.createSmall, { backgroundColor: pressed || hovered ? colors.limePressed : colors.lime }]}>
          <Plus size={19} color={colors.onLime} strokeWidth={2.4} style={styles.icon} />
          {isWide && <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color: colors.onLime, fontWeight: '800' }]}>{en ? 'New session' : 'Novo atendimento'}</Text>}
        </Pressable>}
        {main.map(row)}
        <View style={[styles.line, { backgroundColor: colors.border }]} />
        {work.map(row)}
      </ScrollView>
      <View style={[styles.foot, { borderTopColor: colors.border, paddingBottom: insets.bottom + 10 }]}>
        {isWide && profile
          ? <Pressable accessibilityRole="link" accessibilityLabel={`${t.tabs.profile}: ${profile.full_name}`} aria-current={/^\/(profile|settings)/.test(path) ? 'page' : undefined}
              onPress={() => go({ href: '/profile', label: '', icon: User, tab: true, match: /^\/profile/ })}
              style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.user, {
                backgroundColor: /^\/(profile|settings)/.test(path) ? colors.rowSelected : pressed || hovered ? colors.surfaceMuted : 'transparent',
              }]}>
              <Avatar name={profile.full_name} size={38} tone="forest" />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={2} style={[typography.label, { color: colors.text }]}>{profile.full_name}</Text>
                <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary, letterSpacing: 0 }]}>{t.roles[profile.role]}</Text>
              </View>
            </Pressable>
          : row({ href: '/profile', label: t.tabs.profile, icon: User, tab: true, match: /^\/(profile|settings)/ })}
      </View>
    </View>
  );
}

const pointer = Platform.OS === 'web' ? ({ cursor: 'pointer' } as object) : {};
const styles = StyleSheet.create({
  side: { borderRightWidth: 1 },
  brand: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 14 },
  list: { paddingHorizontal: 12, paddingBottom: 12, gap: 4 },
  create: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH, paddingHorizontal: 14, borderRadius: radius.md, marginBottom: 12, ...pointer },
  createSmall: { justifyContent: 'center', paddingHorizontal: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: TOUCH, paddingHorizontal: 14, borderRadius: radius.md, ...pointer },
  cell: { alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 58, borderRadius: radius.md, ...pointer },
  label: { ...typography.label, fontSize: 14.5, lineHeight: 20, letterSpacing: 0, flexShrink: 1 },
  small: { ...typography.micro, fontSize: 11, lineHeight: 14, letterSpacing: 0 },
  icon: { flexShrink: 0 },
  line: { height: 1, marginVertical: 10, marginHorizontal: 14 },
  foot: { borderTopWidth: 1, paddingTop: 10, paddingHorizontal: 12 },
  user: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: radius.md, minHeight: TOUCH, ...pointer },
});
