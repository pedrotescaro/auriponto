import React, { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MailCheck } from 'lucide-react-native';
import { CenteredScreen } from '@/components/ui/Screen';
import { Button, Card, Input } from '@/components/ui';
import { isSupabaseConfigured, supabase } from '@/services/supabase/client';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email.includes('@')) return;
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.resetPasswordForEmail(email).catch(() => undefined);
    }
    setSent(true);
  };

  return (
    <CenteredScreen back="Voltar">
        <Card style={{ gap: 14 }}>
          {sent ? (
            <>
              <MailCheck size={34} color={colors.success} />
              <Text style={[typography.h2, { color: colors.text }]}>Instruções enviadas</Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                Caso exista uma conta vinculada a {email}, enviaremos o link de redefinição de senha.
              </Text>
              <Button label="Voltar ao login" variant="forest" onPress={() => router.replace('/(auth)/login')} />
            </>
          ) : (
            <>
              <Text style={[typography.h2, { color: colors.heading }]}>Recuperar senha</Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                Informe seu e-mail cadastrado para receber o link seguro de recuperação.
              </Text>
              <Input
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="voce@clinica.com.br"
              />
              <Button label="Enviar link" variant="forest" fullWidth onPress={handleSend} />
            </>
          )}
        </Card>
    </CenteredScreen>
  );
}
