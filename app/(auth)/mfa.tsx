import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { CenteredScreen } from '@/components/ui/Screen';
import { Button, Card, Input } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

export default function MfaScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const verifyMfaCode = useAuthStore((s) => s.verifyMfaCode);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleVerify = () => {
    if (verifyMfaCode(code)) {
      router.replace('/(tabs)');
    } else {
      setError('Informe um código TOTP válido com 6 dígitos.');
    }
  };

  return (
    <CenteredScreen>
        <Card style={{ gap: 14, alignItems: 'center' }}>
          <ShieldCheck size={42} color={colors.tint} />
          <Text style={[typography.h2, { color: colors.heading, textAlign: 'center' }]}>
            Autenticação Multifator (MFA)
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            Digite o código de 6 dígitos do seu aplicativo autenticador para acessar prontuários protegidos.
          </Text>
          <View style={{ width: '100%' }}>
            <Input
              label="Código de 6 dígitos"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="123456"
              error={error}
            />
          </View>
          <Button label="Validar e entrar" variant="forest" fullWidth onPress={handleVerify} />
        </Card>
    </CenteredScreen>
  );
}
