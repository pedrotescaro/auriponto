import fs from 'fs';
import path from 'path';
import {
  canAccess,
  canAccessRealPatients,
  canManagePlatform,
  canReviewClinicalContent,
} from '@/services/permissions/rbac';

const ROOT = path.resolve(__dirname, '..');

function walkFiles(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

describe('RBAC e Segurança da Informação', () => {
  test('apenas profissional acessa prontuários reais', () => {
    expect(canAccessRealPatients('professional')).toBe(true);
    expect(canAccessRealPatients('student')).toBe(false);
    expect(canAccessRealPatients('clinical_reviewer')).toBe(false);
    expect(canAccessRealPatients('admin')).toBe(false);
    expect(canAccessRealPatients(null)).toBe(false);
  });

  test('revisor clínico valida conteúdo sem acessar pacientes', () => {
    expect(canReviewClinicalContent('clinical_reviewer')).toBe(true);
    expect(canReviewClinicalContent('student')).toBe(false);
    expect(canReviewClinicalContent('professional')).toBe(false);
    expect(canAccess('clinical_reviewer', 'access_real_patients')).toBe(false);
  });

  test('administrador gerencia plataforma sem acesso indiscriminado a prontuários', () => {
    expect(canManagePlatform('admin')).toBe(true);
    expect(canAccess('admin', 'view_audit_logs')).toBe(true);
    expect(canAccess('admin', 'access_real_patients')).toBe(false);
    expect(canAccess('admin', 'conduct_session')).toBe(false);
  });

  test('nenhum arquivo de app/ ou src/ expõe chave service_role real', () => {
    const files = [
      ...walkFiles(path.join(ROOT, 'src'), ['.ts', '.tsx']),
      ...walkFiles(path.join(ROOT, 'app'), ['.ts', '.tsx']),
    ];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      // Permite apenas a checagem defensiva !supabaseAnonKey.includes('service_role') em client.ts
      if (file.endsWith(path.join('supabase', 'client.ts'))) continue;
      expect(content).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY/);
      expect(content).not.toMatch(/service_role/i);
    }
  });

  test('todas as 25+ entidades principais possuem ENABLE ROW LEVEL SECURITY na migration', () => {
    const rlsSql = fs.readFileSync(
      path.join(ROOT, 'supabase/migrations/202612210002_rls_and_audit.sql'),
      'utf8'
    );
    const requiredTables = [
      'profiles',
      'clinics',
      'clinic_members',
      'patients',
      'patient_consents',
      'anamneses',
      'auricular_regions',
      'auricular_points',
      'auricular_point_coordinates',
      'reference_systems',
      'protocols',
      'protocol_versions',
      'protocol_categories',
      'protocol_points',
      'appointments',
      'sessions',
      'session_points',
      'clinical_assessments',
      'patient_evolutions',
      'attachments',
      'favorites',
      'notifications',
      'scientific_references',
      'audit_logs',
      'user_settings',
    ];
    for (const table of requiredTables) {
      expect(rlsSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });
});
