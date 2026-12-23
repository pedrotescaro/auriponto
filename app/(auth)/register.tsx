import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckSquare, Square } from 'lucide-react-native';
import { CenteredScreen } from '@/components/ui/Screen';
import { Button, Card, Chip, ChipWrap, Input } from '@/components/ui';
import { registerSchema } from '@/services/validation/schemas';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, typography } from '@/theme/tokens';
import { z } from 'zod';

type FormValues = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const registerWithEmail = useAuthStore((s) => s.registerWithEmail);
  const isLoading = useAuthStore((s) => s.isLoading);
  const showToast = useUiStore((s) => s.showToast);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      role: 'professional',
      professionalRegistry: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setErrorMsg(null);
    const res = await registerWithEmail(
      values.fullName,
      values.email,
      values.password,
      values.role,
      values.professionalRegistry
    );
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Erro ao criar conta.');
      return;
    }
    showToast('Conta criada. Confira seu e-mail.', 'success');
    router.replace('/(auth)/verify-email');
  };

  return (
    <CenteredScreen back="Voltar ao login">
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Criar conta no Auriponto</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Selecione o perfil adequado. Estudantes e revisores não acessam prontuários reais.
          </Text>

          <Card style={{ gap: 14 }}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input label="Nome completo *" value={value} onChangeText={onChange} error={errors.fullName?.message} />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="E-mail *"
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="role"
              render={({ field: { onChange, value } }) => (
                <View style={{ gap: 6 }}>
                  <Text style={[typography.label, { color: colors.textSecondary }]}>Perfil de acesso *</Text>
                  <ChipWrap>
                    <Chip label="Profissional" active={value === 'professional'} onPress={() => onChange('professional')} />
                    <Chip label="Estudante" active={value === 'student'} onPress={() => onChange('student')} />
                    <Chip label="Revisor Clínico" active={value === 'clinical_reviewer'} onPress={() => onChange('clinical_reviewer')} />
                  </ChipWrap>
                </View>
              )}
            />
            <Controller
              control={control}
              name="professionalRegistry"
              render={({ field: { onChange, value } }) => (
                <Input label="Registro profissional (opcional)" value={value ?? ''} onChangeText={onChange} placeholder="Ex.: CRM, COREN, CREFITO, CRT" />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input label="Senha *" value={value} onChangeText={onChange} secureTextEntry error={errors.password?.message} />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input label="Confirmar senha *" value={value} onChangeText={onChange} secureTextEntry error={errors.confirmPassword?.message} />
              )}
            />
            <Controller
              control={control}
              name="acceptedTerms"
              render={({ field: { onChange, value } }) => (
                <View style={{ gap: 4 }}>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(value) }} onPress={() => onChange(!value)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: TOUCH }}>
                    {value ? <CheckSquare size={20} color={colors.controlOn} /> : <Square size={20} color={colors.textMuted} />}
                    <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                      Li e concordo com os Termos de Uso, Política de Privacidade e diretrizes LGPD.
                    </Text>
                  </Pressable>
                  {errors.acceptedTerms ? (
                    <Text style={[typography.caption, { color: colors.danger }]}>{errors.acceptedTerms.message}</Text>
                  ) : null}
                </View>
              )}
            />
            {errorMsg ? <Text style={[typography.caption, { color: colors.danger }]}>{errorMsg}</Text> : null}
            <Button label="Criar conta" variant="forest" size="lg" fullWidth loading={isLoading} onPress={handleSubmit(onSubmit)} />
          </Card>
    </CenteredScreen>
  );
}
