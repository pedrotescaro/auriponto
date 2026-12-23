import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Informe seu nome completo.'),
    email: z.string().trim().email('Informe um e-mail válido.'),
    role: z.enum(['professional', 'student', 'clinical_reviewer']),
    professionalRegistry: z.string().trim().optional(),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
    confirmPassword: z.string().min(6, 'Confirme sua senha.'),
    acceptedTerms: z.boolean().refine((v) => v === true, {
      message: 'Você deve aceitar os termos de uso e política de privacidade.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const patientSchema = z.object({
  full_name: z.string().trim().min(3, 'Nome completo obrigatório (mín. 3 caracteres).'),
  birth_date: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .refine((v) => !v || z.string().email().safeParse(v).success, 'E-mail inválido.')
    .optional(),
  address: z.string().trim().optional(),
  profession: z.string().trim().optional(),
  emergency_contact_name: z.string().trim().optional(),
  emergency_contact_phone: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  status: z.enum(['active', 'monitoring', 'discharged', 'archived']),
});

export const anamnesisSchema = z.object({
  chief_complaint: z.string().trim().min(3, 'Descreva a queixa principal.'),
  clinical_history: z.string().trim().optional(),
  family_history: z.string().trim().optional(),
  medications: z.string().trim().optional(),
  allergies: z.string().trim().optional(),
  preexisting_conditions: z.string().trim().optional(),
  previous_surgeries: z.string().trim().optional(),
  pregnancy_status: z.enum(['not_applicable', 'no', 'yes', 'suspected', 'unknown']),
  sleep_quality: z.number().min(0).max(10),
  stress_level: z.number().min(0).max(10),
  diet_notes: z.string().trim().optional(),
  physical_activity: z.string().trim().optional(),
  pain_intensity: z.number().min(0).max(10),
  auricular_sensitivity: z.string().trim().optional(),
  previous_auriculotherapy: z.string().trim().optional(),
  treatment_goals: z.string().trim().optional(),
  professional_notes: z.string().trim().optional(),
});

export const protocolSchema = z.object({
  name: z.string().trim().min(3, 'Informe o nome do protocolo.'),
  description: z.string().trim().min(5, 'Adicione uma descrição.'),
  therapeutic_objective: z.string().trim().min(5, 'Informe o objetivo terapêutico.'),
  category_id: z.string().min(1, 'Selecione uma categoria.'),
  reference_system_code: z.enum(['chinese_gbt13734', 'french_nogier']),
  materialsText: z.string().trim().min(2, 'Informe ao menos um material.'),
  application_guidelines: z.string().trim().optional(),
  precautions: z.string().trim().optional(),
  contraindications: z.string().trim().optional(),
  change_summary: z.string().trim().min(3, 'Descreva o resumo desta versão.'),
});

export const appointmentSchema = z.object({
  patient_id: z.string().optional(),
  title: z.string().trim().min(3, 'Informe um título.'),
  starts_at: z.string().min(1, 'Informe data e horário.'),
  duration_minutes: z.number().min(15).max(240),
  is_blocked: z.boolean(),
  block_reason: z.string().optional(),
  notes: z.string().optional(),
});
