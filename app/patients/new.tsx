import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react-native';
import { SafeAreaView } from '@/components/ui/SafeAreaView';
import { Screen } from '@/components/ui/Screen';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Card, Chip, ChipWrap, Notice, Input } from '@/components/ui';
import { canAccessRealPatients } from '@/services/permissions/rbac';
import { auriRepository } from '@/services/repositories/auriRepository';
import { patientSchema } from '@/services/validation/schemas';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, spacing, typography } from '@/theme/tokens';
import { goBack } from '@/utils/goBack';
import { z } from 'zod';

type FormValues = z.infer<typeof patientSchema>;

export default function NewPatientScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const isDemo = useAuthStore((s) => s.isDemoMode);
  const showToast = useUiStore((s) => s.showToast);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      full_name: '',
      birth_date: '',
      phone: '',
      email: '',
      address: '',
      profession: '',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      notes: '',
      status: 'active',
    },
  });

  if (!canAccessRealPatients(profile?.role)) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg }}>
        <Notice tone="warning" title="Sem permissão" text="Seu perfil não pode cadastrar pacientes." />
        <Button label="Voltar" onPress={() => goBack('/patients')} style={{ marginTop: 12 }} />
      </SafeAreaView>
    );
  }

  const onSubmit = async (values: FormValues) => {
    if (!profile) return;
    const saved = await auriRepository.savePatient(values, profile.id, profile.role);
    queryClient.invalidateQueries({ queryKey: ['patients'] });
    showToast('Paciente cadastrado.', 'success');
    router.replace(`/patients/${saved.id}`);
  };

  return (
    <Screen back="Pacientes" reading>

        <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, { color: colors.heading }]}>Novo paciente</Text>
        {isDemo && <Notice
          title="Versão de demonstração"
          text="Use só dados fictícios. Nada aqui vai para um servidor."
        />}

        <Card style={{ gap: 12 }}>
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onChange, value } }) => (
              <Input label="Nome completo *" value={value} onChangeText={onChange} error={errors.full_name?.message} />
            )}
          />
          <Controller
            control={control}
            name="birth_date"
            render={({ field: { onChange, value } }) => (
              <Input label="Data de nascimento" value={value ?? ''} onChangeText={onChange} placeholder="AAAA-MM-DD" />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <Input label="Telefone" value={value ?? ''} onChangeText={onChange} keyboardType="phone-pad" placeholder="(11) 90000-0000" />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input label="E-mail" value={value ?? ''} onChangeText={onChange} keyboardType="email-address" autoCapitalize="none" error={errors.email?.message} />
            )}
          />
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, value } }) => (
              <Input label="Endereço (opcional)" value={value ?? ''} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="profession"
            render={({ field: { onChange, value } }) => (
              <Input label="Profissão" value={value ?? ''} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="emergency_contact_name"
            render={({ field: { onChange, value } }) => (
              <Input label="Contato de emergência — Nome" value={value ?? ''} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="emergency_contact_phone"
            render={({ field: { onChange, value } }) => (
              <Input label="Contato de emergência — Telefone" value={value ?? ''} onChangeText={onChange} keyboardType="phone-pad" />
            )}
          />
          <Controller
            control={control}
            name="status"
            render={({ field: { onChange, value } }) => (
              <View style={{ gap: 6 }}>
                <Text style={[typography.label, { color: colors.textSecondary }]}>Status do acompanhamento</Text>
                <ChipWrap>
                  <Chip label="Ativo" active={value === 'active'} onPress={() => onChange('active')} />
                  <Chip label="Em acompanhamento" active={value === 'monitoring'} onPress={() => onChange('monitoring')} />
                  <Chip label="Alta" active={value === 'discharged'} onPress={() => onChange('discharged')} />
                </ChipWrap>
              </View>
            )}
          />
          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, value } }) => (
              <Input label="Observações" value={value ?? ''} onChangeText={onChange} multiline />
            )}
          />

          <Button
            label="Salvar paciente"
            variant="forest"
            size="lg"
            loading={isSubmitting}
            icon={<Save size={16} />}
            onPress={handleSubmit(onSubmit, (found) => showToast(Object.values(found)[0]?.message ?? 'Confira os campos.', 'warning'))}
          />
        </Card>
    </Screen>
  );
}
