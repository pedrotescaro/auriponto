import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Download, RefreshCw, Shield, Trash2 } from 'lucide-react-native';
import { Columns, Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { Badge, Button, Card, Input, ModalSheet, SectionHeader, ToggleRow } from '@/components/ui';
import { useAuditLogs } from '@/hooks/useAuriData';
import { auriRepository } from '@/services/repositories/auriRepository';
import { clearEncryptedClinicalCache } from '@/services/security/encryptedStorage';
import { useAuthStore } from '@/store/authStore';
import { useSyncStore } from '@/store/syncStore';
import { useUiStore } from '@/store/uiStore';
import { auditLabel } from '@/data/auditLabels';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, typography } from '@/theme/tokens';

export default function SettingsScreen() {
  const { colors, isDark } = useTheme();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const toggleMfaEnabled = useAuthStore((s) => s.toggleMfaEnabled);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const offlineClinicalCache = useUiStore((s) => s.offlineClinicalCacheEnabled);
  const setOfflineClinicalCache = useUiStore((s) => s.setOfflineClinicalCacheEnabled);
  const notificationsEnabled = useUiStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useUiStore((s) => s.setNotificationsEnabled);
  const showToast = useUiStore((s) => s.showToast);
  const queue = useSyncStore((s) => s.queue);

  const { data: auditLogs = [] } = useAuditLogs();
  const [lgpdModal, setLgpdModal] = useState<'privacy' | 'terms' | 'request' | null>(null);
  const [requestDesc, setRequestDesc] = useState('');
  const [exportedPreview, setExportedPreview] = useState<string | null>(null);

  const handleSync = async () => {
    const count = await auriRepository.flushSyncQueue();
    showToast(count > 0 ? `${count} ${count === 1 ? 'alteração enviada' : 'alterações enviadas'}.` : 'Tudo em dia.', 'success');
  };

  const handleExportJson = async () => {
    if (!profile) return;
    const json = await auriRepository.exportUserDataJson(profile.id, profile.role);
    setExportedPreview(json.slice(0, 800) + (json.length > 800 ? '\n...' : ''));
    showToast('Arquivo com os dados pronto.', 'success');
  };

  const handleClearCache = async () => {
    await clearEncryptedClinicalCache();
    showToast('Dados offline apagados deste aparelho.', 'info');
  };

  const handleSubmitLgpdRequest = async () => {
    if (!profile || requestDesc.trim().length < 5) return;
    await auriRepository.createLgpdRequest('access', requestDesc.trim(), profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
    setRequestDesc('');
    setLgpdModal(null);
    showToast('Pedido registrado.', 'success');
  };

  return (
    <Screen back="Perfil">

        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Segurança, LGPD e Ajustes</Text>

        <Columns left={<>
        <Card style={{ gap: 14 }}>
          <SectionHeader title="Segurança da conta" />
          <ToggleRow label="Autenticação Multifator (MFA)" hint="Proteção TOTP adicional no acesso" value={Boolean(profile?.mfa_enabled)} onValueChange={toggleMfaEnabled} />
          <ToggleRow label="Modo escuro" hint="Alternância de alto contraste" value={isDark} onValueChange={toggleTheme} />
          <ToggleRow label="Notificações de retorno" hint="Lembretes de sessões agendadas" value={notificationsEnabled} onValueChange={setNotificationsEnabled} />
        </Card>

        <Card style={{ gap: 12 }}>
          <SectionHeader title="Experiência offline & sincronização" subtitle={`${queue.filter((q) => q.status === 'pending').length} operação(ões) pendente(s)`} />
          <ToggleRow label="Cache clínico criptografado" hint="Somente ativar em dispositivos protegidos por biometria/PIN" value={offlineClinicalCache} onValueChange={setOfflineClinicalCache} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button label="Sincronizar agora" variant="forest" size="sm" icon={<RefreshCw size={14} />} onPress={handleSync} />
            <Button label="Limpar cache" variant="outline" size="sm" icon={<Trash2 size={14} color={colors.danger} />} onPress={handleClearCache} />
          </View>
        </Card>

        </>} right={<>
        <Card style={{ gap: 10 }}>
          <SectionHeader title="Central de Privacidade e LGPD" subtitle="Lei nº 13.709/2018 · Retenção padrão: 60 meses" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button label="Política de Privacidade" variant="outline" size="sm" onPress={() => setLgpdModal('privacy')} />
            <Button label="Termos de Uso" variant="outline" size="sm" onPress={() => setLgpdModal('terms')} />
            <Button label="Solicitação do Titular" variant="secondary" size="sm" icon={<Shield size={14} color={colors.heading} />} onPress={() => setLgpdModal('request')} />
            <Button label="Exportar meus dados" variant="forest" size="sm" icon={<Download size={14} />} onPress={handleExportJson} />
          </View>
          {exportedPreview ? (
            <View style={[styles.codeBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
              <Text style={{ fontSize: 11, color: colors.textSecondary, fontFamily: 'monospace' }}>
                {exportedPreview}
              </Text>
            </View>
          ) : null}
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionHeader title="Histórico de ações" subtitle="Não pode ser alterado nem apagado" />
          {auditLogs.slice(0, 8).map((log) => (
            <View key={log.id} style={styles.auditRow}>
              <Badge label={auditLabel(log.action)} tone="neutral" />
              <Text style={[typography.micro, { color: colors.textMuted, flex: 1 }]}>
                {new Date(log.created_at).toLocaleString('pt-BR')}
              </Text>
            </View>
          ))}
        </Card>
        </>} />

      <ModalSheet
        visible={lgpdModal === 'privacy'}
        title="Política de Privacidade (LGPD)"
        onClose={() => setLgpdModal(null)}
      >
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          O Auriponto trata dados pessoais sensíveis de saúde sob estrito controle de acesso baseado em papel (RBAC), Row Level Security (RLS), criptografia em trânsito (TLS), armazenamento privado de fotografias com URLs assinadas temporárias e trilha de auditoria imutável. Chaves administrativas privilegiadas do servidor nunca são incluídas no aplicativo.
        </Text>
      </ModalSheet>

      <ModalSheet
        visible={lgpdModal === 'terms'}
        title="Termos de Uso"
        onClose={() => setLgpdModal(null)}
      >
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          O Auriponto é uma plataforma de apoio educacional e gestão clínica complementar. Pontos pendentes de revisão permanecem bloqueados para uso clínico. Nenhum protocolo substitui a avaliação e responsabilidade legal do profissional habilitado.
        </Text>
      </ModalSheet>

      <ModalSheet
        visible={lgpdModal === 'request'}
        title="Registrar solicitação LGPD do titular"
        onClose={() => setLgpdModal(null)}
      >
        <Input
          label="Descrição da solicitação (acesso, retificação, portabilidade, exclusão)"
          value={requestDesc}
          onChangeText={setRequestDesc}
          multiline
        />
        <Button label="Registrar solicitação" variant="forest" onPress={handleSubmitLgpdRequest} />
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  codeBox: { borderWidth: 1, borderRadius: 10, padding: 10 },
  auditRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
});
