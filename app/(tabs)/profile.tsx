import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  LogOut,
  Moon,
  Settings,
  Shield,
  Sparkles,
  WifiOff,
} from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Avatar, Badge, Button, Card, SectionHeader, Segmented, ToggleRow } from '@/components/ui';
import { Flag } from '@/components/ui/Flag';
import { AuriCurvedHeader } from '@/components/ui/AuriCurvedHeader';
import { Columns } from '@/components/ui/Screen';
import { useDockSpace } from '@/components/navigation/AuriFloatingTabBar';
import { useResponsive } from '@/hooks/useResponsive';
import { useTranslation } from '@/i18n';
import { getRoleDescription } from '@/services/permissions/rbac';
import { isTesterBuild, useAuthStore } from '@/store/authStore';
import { useSyncStore } from '@/store/syncStore';
import { useUiStore } from '@/store/uiStore';
import { pageScroll } from '@/theme/webScroll';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const { t, language, setLanguage } = useTranslation();
  const router = useRouter();
  const { page } = useResponsive();
  const dockSpace = useDockSpace();
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const simulatedOffline = useUiStore((s) => s.simulatedOffline);
  const setSimulatedOffline = useUiStore((s) => s.setSimulatedOffline);
  const showToast = useUiStore((s) => s.showToast);
  const pendingCount = useSyncStore((s) => s.queue.filter((q) => q.status === 'pending').length);

  const handleLogout = async () => {
    await signOut();
    showToast('Sessão encerrada com segurança.', 'success');
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }} edges={['top']}>
      <ScrollView
        style={[pageScroll, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: dockSpace }}
      >
        <AuriCurvedHeader
          title="Perfil"
        />

        <View style={[page, { paddingTop: 12 }]}>
        <Columns left={<>

        {/* Identificação do profissional */}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={profile?.full_name ?? 'Auriponto'} size={58} tone="forest" />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[typography.h3, { color: colors.text }]}>{profile?.full_name}</Text>
            {profile?.email ? <Text style={[typography.caption, { color: colors.textMuted }]}>{profile.email}</Text> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              <Badge label={t.roles[profile?.role ?? 'student']} tone="sage" />
              {profile?.mfa_enabled ? <Badge label="MFA Ativo" tone="success" /> : null}
            </View>
          </View>
        </Card>

        {profile ? (
          <Card style={{ gap: 6, backgroundColor: colors.soft }}>
            <Text style={[typography.label, { color: colors.heading }]}>
              {profile.professional_registry ?? 'Registro não informado'}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {getRoleDescription(profile.role)}
            </Text>
          </Card>
        ) : null}

        {/* Módulos integrados */}
        <SectionHeader title="Módulos e ferramentas" />
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <MenuItem
            icon={<Calendar size={18} color={colors.tint} />}
            label="Agenda de atendimentos"
            subtitle="Visão diária, semanal e mensal"
            onPress={() => router.push('/agenda')}
          />
          <MenuItem
            icon={<Clock size={18} color={colors.tint} />}
            label="Histórico de atendimentos"
            subtitle="Todos os registros salvos"
            onPress={() => router.push('/sessions')}
          />
          <MenuItem
            icon={<FileText size={18} color={colors.tint} />}
            label="Relatórios e documentos PDF"
            subtitle="9 modelos, com o mapa da orelha"
            onPress={() => router.push('/reports')}
          />
          <MenuItem
            icon={<BookOpen size={18} color={colors.tint} />}
            label="Referências científicas"
            subtitle="OMS, MS/UFSC, GB/T 13734, PubMed"
            onPress={() => router.push('/references')}
          />
          <MenuItem
            icon={<Sparkles size={18} color={colors.tint} />}
            label="Assistente"
            subtitle="Perguntas sobre pontos e protocolos"
            onPress={() => router.push('/assistant')}
          />
          <MenuItem
            icon={<Shield size={18} color={colors.tint} />}
            label="Segurança, Privacidade e LGPD"
            subtitle="MFA, consentimentos, exportação e auditoria"
            onPress={() => router.push('/settings')}
            last
          />
        </Card>

        </>} right={<>
        {/* Preferências rápidas */}
        <SectionHeader title="Preferências rápidas" />
        <Card style={{ gap: 14 }}>
          <ToggleRow icon={<Moon size={18} color={colors.tint} />} label="Modo escuro" hint="Aparência do aplicativo" value={isDark} onValueChange={toggleTheme} />

          <View style={styles.language}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Globe size={18} color={colors.tint} />
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{language === 'pt-BR' ? 'Idioma' : 'Language'}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Segmented inset label="Idioma" value={language} onChange={setLanguage} options={[
                { key: 'pt-BR', label: 'Português', icon: <Flag country="BR" size={16} /> },
                { key: 'en-US', label: 'English', icon: <Flag country="US" size={16} /> },
              ]} />
            </View>
          </View>

          <ToggleRow icon={<WifiOff size={18} color={colors.warning} />} label="Simular modo offline" color={colors.warning}
            hint={pendingCount > 0 ? `${pendingCount} pendência(s) na fila` : 'Teste cache local e fila'} value={simulatedOffline} onValueChange={setSimulatedOffline} />

          <Button
            label="Configurações avançadas"
            variant="outline"
            icon={<Settings size={16} color={colors.text} />}
            onPress={() => router.push('/settings')}
          />
        </Card>

        {!isTesterBuild && <Button
          label={t.auth.logout}
          variant="danger"
          icon={<LogOut size={16} />}
          onPress={handleLogout}
        />}

        <Text style={[typography.micro, { color: colors.textMuted, textAlign: 'center' }]}>
          Auriponto v1.0.0 · Sujeito à validação clínica e regulatória pré-produção
        </Text>
        </>} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MenuItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  subtitle: string;
  onPress: () => void;
  last?: boolean;
}> = ({ icon, label, subtitle, onPress, last }) => {
  const { colors } = useTheme();
  return (
    <Card
      onPress={onPress}
      elevated={false}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 0,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.border,
        borderRadius: 0,
        paddingVertical: 14,
        paddingHorizontal: 16,
      }}
    >
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>{label}</Text>
        <Text style={[typography.micro, { color: colors.textMuted }]}>{subtitle}</Text>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </Card>
  );
};

const styles = StyleSheet.create({
  language: { gap: 10 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
