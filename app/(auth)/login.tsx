import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BookOpen,
  ClipboardCheck,
  Lock,
  Mail,
  Shield,
  Stethoscope,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { HeaderDiagonalWatermark } from '@/components/ui/AuriCurvedHeader';
import { AuriLogo, BrandName } from '@/components/brand/AuriLogo';
import { IntroPart, IntroRise, useIntroPart } from '@/components/brand/introStage';
import { Button, Card, Input } from '@/components/ui';
import { useResponsive } from '@/hooks/useResponsive';
import { useTranslation } from '@/i18n';
import { loginSchema } from '@/services/validation/schemas';
import { isGoogleOAuthEnabled, isSupabaseConfigured } from '@/services/supabase/client';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { HEADER_RADIUS, radius, TOUCH, typography } from '@/theme/tokens';
import { UserRole } from '@/types/domain';
import { z } from 'zod';

type FormValues = z.infer<typeof loginSchema>;

const DEMO_CARDS: { role: UserRole; label: string; desc: string; icon: typeof Stethoscope }[] = [
  { role: 'professional', label: 'Profissional', desc: 'Prontuários fictícios, atlas, protocolos e agenda', icon: Stethoscope },
  { role: 'student', label: 'Estudante', desc: 'Atlas e protocolos, sem prontuários', icon: BookOpen },
  { role: 'clinical_reviewer', label: 'Revisor Clínico', desc: 'Validação de pontos e protocolos pendentes', icon: ClipboardCheck },
  { role: 'admin', label: 'Administrador', desc: 'Governança, auditoria e LGPD', icon: Shield },
];

export default function LoginScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const signInWithEmail = useAuthStore((s) => s.signInWithEmail);
  const signInDemo = useAuthStore((s) => s.signInDemo);
  const isLoading = useAuthStore((s) => s.isLoading);
  const showToast = useUiStore((s) => s.showToast);
  const headerPart = useIntroPart('header');
  const { gutters, isTablet, compact, short, gap } = useResponsive();
  const { bottom } = useSafeAreaInsets();
  // Tela larga e baixa: as duas partes cabem lado a lado.
  const wide = isTablet;
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: isSupabaseConfigured ? '' : 'camila.duarte@auriponto.demo', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setAuthError(null);
    const res = await signInWithEmail(values.email, values.password);
    if (!res.ok) {
      setAuthError(res.error ?? 'Falha ao entrar.');
      return;
    }
    showToast('Que bom ter você aqui.', 'success');
    router.replace('/(tabs)');
  };

  const handleDemo = async (role: UserRole) => {
    await signInDemo(role);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.headerBg }]} edges={['top']}>
      <ScrollView style={[pageScroll, { backgroundColor: colors.background }]} keyboardShouldPersistTaps="handled">
        <View ref={headerPart} collapsable={false} style={[styles.brandBlock, gutters, short && { paddingTop: 14, paddingBottom: 18 }, { backgroundColor: colors.headerBg }]}>
          <HeaderDiagonalWatermark />
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <IntroPart part="mark"><AuriLogo size={62} /></IntroPart>
            <IntroPart part="name"><BrandName size={compact ? 34 : 38} color={colors.onHeader} /></IntroPart>
          </View>
          <IntroPart part="tagline"><Text style={[typography.bodyMedium, { color: colors.onHeaderMuted, textAlign: 'center' }]}>{t.tagline}</Text></IntroPart>
        </View>
        <View style={[styles.inner, gutters, { gap, paddingBottom: bottom + 40 }, wide && styles.wide]}>
          <View style={wide && styles.half}><IntroRise index={0}><Card style={{ gap: 14 }}>
            <Text style={[typography.h2, { color: colors.text }]}>{t.auth.signIn}</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label={t.auth.email}
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="profissional@clinica.com.br"
                  leftIcon={<Mail size={18} color={colors.textMuted} />}
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input
                  label={t.auth.password}
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry
                  placeholder="••••••"
                  leftIcon={<Lock size={18} color={colors.textMuted} />}
                  error={errors.password?.message}
                />
              )}
            />

            {authError ? (
              <Text style={[typography.caption, { color: colors.danger }]}>{authError}</Text>
            ) : null}

            <Button
              label={t.auth.signIn}
              variant="forest"
              size="lg"
              fullWidth
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
            />

            {isGoogleOAuthEnabled ? (
              <Button
                label={t.auth.googleSignIn}
                variant="outline"
                fullWidth
                onPress={() =>
                  showToast('Configure o redirect URI do Google OAuth no Supabase Dashboard.', 'info')
                }
              />
            ) : null}

            <View style={styles.linksRow}>
              <Link href="/(auth)/forgot-password" asChild>
                <Pressable accessibilityRole="link" style={styles.link}>
                  <Text style={[typography.label, { color: colors.accent }]}>
                    {t.auth.forgotPassword}
                  </Text>
                </Pressable>
              </Link>
              <Link href="/(auth)/register" asChild>
                <Pressable accessibilityRole="link" style={styles.link}>
                  <Text style={[typography.label, { color: colors.heading }]}>
                    {t.auth.register}
                  </Text>
                </Pressable>
              </Link>
            </View>
          </Card></IntroRise></View>

          <View style={wide && styles.half}><IntroRise index={1}><Card style={{ gap: 10 }}>
            <Text style={[typography.h3, { color: colors.text }]}>{t.auth.demoProfilesTitle}</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {t.auth.demoProfilesSubtitle}
            </Text>
            <View style={styles.demoGrid}>
              {DEMO_CARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.role}
                    onPress={() => handleDemo(item.role)}
                    style={({ pressed }) => [
                      styles.demoCard,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <View style={[styles.demoIcon, { backgroundColor: colors.iconTile }]}>
                      <Icon size={18} color={colors.onIconTile} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.label, { color: colors.heading }]}>{item.label}</Text>
                      <Text style={[typography.micro, { color: colors.textSecondary, marginTop: 2 }]}>
                        {item.desc}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card></IntroRise></View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: { width: '100%', paddingTop: 16, maxWidth: 560, alignSelf: 'center' },
  wide: { maxWidth: 1000, flexDirection: 'row', alignItems: 'flex-start', paddingTop: 24 },
  half: { flex: 1, minWidth: 0 },
  link: { minHeight: TOUCH, justifyContent: 'center', flexShrink: 1 },
  brandBlock: { alignItems: 'center', gap: 9, paddingTop: 34, paddingBottom: 36, borderBottomLeftRadius: HEADER_RADIUS, borderBottomRightRadius: HEADER_RADIUS, overflow: 'hidden' },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 16 },
  demoGrid: { gap: 8, marginTop: 4 },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 0,
  },
  demoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
