// =============================================================================
// Auriponto — Matriz de Permissões e Controle de Acesso Baseado em Papel (RBAC)
// =============================================================================

import { AuricularPoint, UserRole } from '@/types/domain';

export type PermissionAction =
  | 'view_educational_atlas'
  | 'view_educational_protocols'
  | 'view_scientific_references'
  | 'use_assistant_educational'
  | 'access_real_patients'
  | 'create_patient'
  | 'edit_patient'
  | 'archive_patient'
  | 'manage_anamnesis'
  | 'conduct_session'
  | 'manage_agenda'
  | 'export_patient_reports'
  | 'create_custom_protocol'
  | 'review_clinical_content'
  | 'manage_platform'
  | 'view_audit_logs';

const ROLE_MATRIX: Record<UserRole, ReadonlySet<PermissionAction>> = {
  // Administrador: gerencia plataforma e conteúdo, SEM acesso indiscriminado a prontuários
  admin: new Set<PermissionAction>([
    'view_educational_atlas',
    'view_educational_protocols',
    'view_scientific_references',
    'use_assistant_educational',
    'manage_platform',
    'view_audit_logs',
  ]),
  // Profissional: gerencia seus pacientes, anamneses, atendimentos, agenda e protocolos próprios
  professional: new Set<PermissionAction>([
    'view_educational_atlas',
    'view_educational_protocols',
    'view_scientific_references',
    'use_assistant_educational',
    'access_real_patients',
    'create_patient',
    'edit_patient',
    'archive_patient',
    'manage_anamnesis',
    'conduct_session',
    'manage_agenda',
    'export_patient_reports',
    'create_custom_protocol',
  ]),
  // Estudante: conteúdo educacional, atlas e ambiente demonstrativo (sem prontuários reais)
  student: new Set<PermissionAction>([
    'view_educational_atlas',
    'view_educational_protocols',
    'view_scientific_references',
    'use_assistant_educational',
  ]),
  // Revisor clínico: valida pontos, protocolos e referências (sem acesso a prontuários reais)
  clinical_reviewer: new Set<PermissionAction>([
    'view_educational_atlas',
    'view_educational_protocols',
    'view_scientific_references',
    'use_assistant_educational',
    'review_clinical_content',
    'create_custom_protocol',
  ]),
};

export function canAccess(role: UserRole | null | undefined, action: PermissionAction): boolean {
  if (!role) return false;
  return ROLE_MATRIX[role]?.has(action) ?? false;
}

export function canAccessRealPatients(role: UserRole | null | undefined): boolean {
  return canAccess(role, 'access_real_patients');
}

export function canReviewClinicalContent(role: UserRole | null | undefined): boolean {
  return canAccess(role, 'review_clinical_content');
}

export function canManagePlatform(role: UserRole | null | undefined): boolean {
  return canAccess(role, 'manage_platform');
}

type Reviewed = Pick<AuricularPoint, 'review_status'>;

export function canUsePointInSession(point: Reviewed): boolean {
  return point.review_status === 'verified';
}

/**
 * O modo demonstração roda sem servidor e só com dados fictícios. Nele dá para testar pontos
 * e protocolos ainda em revisão. Fora dele vale a regra de cima, sem exceção.
 */
export function canTryInSession(item: Reviewed, demo: boolean): boolean {
  return canUsePointInSession(item) || (demo && item.review_status === 'pending_review');
}

/** Conta de demonstração ou conta criada neste aparelho, sem servidor. */
export function isDemoActor(actorId: string): boolean {
  return actorId === '80000000-0000-0000-0000-000000000001' || /^local-\d+$/.test(actorId);
}

export function getRoleDescription(role: UserRole): string {
  switch (role) {
    case 'professional':
      return 'Acesso completo a prontuários autorizados, atendimentos, agenda, relatórios e protocolos.';
    case 'student':
      return 'Acesso educacional ao atlas, protocolos, referências e assistente — sem acesso a prontuários reais.';
    case 'clinical_reviewer':
      return 'Validação técnica de pontos auriculares, protocolos e referências científicas — sem acesso a prontuários de pacientes.';
    case 'admin':
      return 'Gestão da plataforma, auditoria e governança LGPD — sem acesso indiscriminado a prontuários clínicos.';
  }
}
