import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MailCheck } from 'lucide-react-native';
import { CenteredScreen } from '@/components/ui/Screen';
import { Button, Card } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

export default function VerifyEmailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const email = useAuthStore((s) => s.pendingEmailVerification);

  return (
    <CenteredScreen>
        <Card style={{ gap: 14, alignItems: 'center' }}>
          <MailCheck size={42} color={colors.tint} />
          <Text style={[typography.h2, { color: colors.heading, textAlign: 'center' }]}>
            Verifique seu e-mail
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            Enviamos um link de confirmação para {email ?? 'seu e-mail cadastrado'}. Em ambiente demonstrativo local você já pode prosseguir.
          </Text>
          <Button label="Acessar o Auriponto" variant="forest" fullWidth onPress={() => router.replace('/(tabs)')} />
        </Card>
    </CenteredScreen>
  );
}
