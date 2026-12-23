// =============================================================================
// Auriponto — Modelos de Domínio TypeScript Estritos (25 entidades + auxiliares)
// =============================================================================

export type UserRole = 'admin' | 'professional' | 'student' | 'clinical_reviewer';

export type ReviewStatus = 'verified' | 'pending_review' | 'rejected' | 'archived';

export type EvidenceLevel =
  | 'traditional_empirical'
  | 'preliminary_evidence'
  | 'moderate_systematic_review'
  | 'high_consensus';

export type KnowledgeType = 'traditional' | 'clinical_evidence' | 'mixed';

export type ReferenceSystemCode = 'chinese_gbt13734' | 'french_nogier';

export type AuricularRegionCode = 'HX' | 'AH' | 'TG' | 'AT' | 'CO' | 'LO' | 'TF' | 'SF' | 'PR' | 'R';

export type Laterality = 'left' | 'right' | 'bilateral';
export type EarSide = 'left' | 'right';
export type EarPerspective = 'anterior' | 'posterior';
export type DepthType = 'surface' | 'hidden' | 'covered';

export type PatientStatus = 'active' | 'monitoring' | 'discharged' | 'archived';

export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type MaterialType = 'seed' | 'sphere' | 'crystal' | 'needle' | 'custom';

export type ConsentType =
  | 'clinical_care'
  | 'sensitive_data_lgpd'
  | 'clinical_photography'
  | 'report_sharing';

export type PregnancyStatus = 'not_applicable' | 'no' | 'yes' | 'suspected' | 'unknown';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'pt-BR' | 'en-US';

export type LgpdRequestType =
  | 'access'
  | 'rectification'
  | 'portability'
  | 'deletion'
  | 'anonymization'
  | 'consent_revocation';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  professional_registry?: string | null;
  specialty?: string | null;
  phone?: string | null;
  avatar_path?: string | null;
  mfa_enabled: boolean;
  email_verified: boolean;
  clinic_id: string;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Clinic {
  id: string;
  name: string;
  cnpj_optional?: string | null;
  phone?: string | null;
  address?: string | null;
  owner_id: string;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClinicMember {
  id: string;
  clinic_id: string;
  profile_id: string;
  member_role: 'owner' | 'admin' | 'professional' | 'assistant';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  clinic_id: string;
  professional_id: string;
  full_name: string;
  birth_date?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  photo_path?: string | null;
  profession?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  notes?: string | null;
  status: PatientStatus;
  is_fictional_demo: boolean;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PatientConsent {
  id: string;
  patient_id: string;
  clinic_id: string;
  consent_type: ConsentType;
  terms_version: string;
  granted: boolean;
  granted_at?: string | null;
  revoked_at?: string | null;
  recorded_by: string;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Anamnesis {
  id: string;
  patient_id: string;
  clinic_id: string;
  professional_id: string;
  version: number;
  status: 'draft' | 'completed';
  previous_version_id?: string | null;
  chief_complaint: string;
  clinical_history: string;
  family_history: string;
  medications: string;
  allergies: string;
  preexisting_conditions: string;
  previous_surgeries: string;
  pregnancy_status: PregnancyStatus;
  sleep_quality: number;
  stress_level: number;
  diet_notes: string;
  physical_activity: string;
  pain_intensity: number;
  auricular_sensitivity: string;
  previous_auriculotherapy: string;
  treatment_goals: string;
  professional_notes: string;
  informed_consent_id?: string | null;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReferenceSystem {
  id: string;
  code: ReferenceSystemCode;
  name: string;
  description: string;
  origin_school: string;
  is_active: boolean;
}

export interface AuricularRegion {
  id: string;
  code: AuricularRegionCode;
  name_pt: string;
  name_en: string;
  perspective: 'anterior' | 'posterior' | 'both';
  color_hex: string;
  description: string;
  sort_order: number;
}

export interface AuricularPointCoordinate {
  id: string;
  point_id: string;
  reference_system_id: string;
  svg_version: string;
  laterality: EarSide;
  perspective: EarPerspective;
  x: number; // normalizado 0..1
  y: number; // normalizado 0..1
  depth_type: DepthType;
  is_verified: boolean;
}

export interface AuricularPoint {
  id: string;
  code: string;
  name_pt: string;
  name_en: string;
  alternative_names: string[];
  reference_system_id: string;
  reference_system_code: ReferenceSystemCode;
  region_id: string;
  region_code: AuricularRegionCode;
  body_system: string;
  location_description: string;
  description: string;
  literature_applications: string[];
  evidence_level: EvidenceLevel;
  knowledge_type: KnowledgeType;
  precautions: string;
  contraindications: string;
  review_status: ReviewStatus;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  clinical_notes_pending?: string | null;
  version: number;
  reference_ids: string[];
  coordinates: AuricularPointCoordinate[];
}

export interface ProtocolCategory {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string;
  icon: string;
  sort_order: number;
}

/** Nome usado pela fonte do protocolo e como ele foi ligado ao ponto do atlas. */
export interface SourceTerm {
  label: string;
  /** Nome atual, nome antigo registrado na norma, ou leitura aproximada. */
  basis: 'current' | 'former' | 'approximate';
  note?: string;
}

export interface ProtocolPoint {
  id: string;
  protocol_id: string;
  point_id: string;
  laterality: Laterality;
  material_suggestion: MaterialType;
  notes?: string | null;
  sort_order: number;
  source_terms?: SourceTerm[];
}

export interface ProtocolSnapshot {
  protocol_id?: string | null;
  protocol_name: string;
  version_number: number;
  reference_system_code: ReferenceSystemCode;
  therapeutic_objective: string;
  materials: string[];
  application_guidelines: string;
  precautions: string;
  contraindications: string;
  captured_at: string;
  /** Nomes da fonte que não têm posição fixa no mapa. */
  free_terms?: SourceTerm[];
  captured_points: {
    point_id: string;
    code: string;
    name_pt: string;
    source_terms?: SourceTerm[];
    region_code: AuricularRegionCode;
    laterality: Laterality;
    material_suggestion: MaterialType;
  }[];
}

export interface ProtocolVersion {
  id: string;
  protocol_id: string;
  version_number: number;
  snapshot: ProtocolSnapshot;
  change_summary: string;
  created_by?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}

export interface Protocol {
  id: string;
  clinic_id?: string | null;
  created_by?: string | null;
  category_id: string;
  reference_system_id: string;
  reference_system_code: ReferenceSystemCode;
  is_system: boolean;
  is_public_educational: boolean;
  current_version: number;
  name: string;
  description: string;
  therapeutic_objective: string;
  materials: string[];
  application_guidelines: string;
  precautions: string;
  contraindications: string;
  evidence_level: EvidenceLevel;
  review_status: ReviewStatus;
  reviewed_by?: string | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  points: ProtocolPoint[];
  /** Nomes da fonte sem posição fixa no atlas. Aparecem só como texto. */
  free_terms?: SourceTerm[];
  /** Condição que pede avaliação médica antes de qualquer aplicação. */
  medical_alert?: string | null;
  source_notes?: string[];
  /** Outros nomes pelos quais a pessoa pode procurar. */
  search_terms?: string;
  reference_ids: string[];
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  clinic_id: string;
  professional_id: string;
  patient_id?: string | null;
  title: string;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  status: AppointmentStatus;
  is_blocked: boolean;
  block_reason?: string | null;
  reminder_sent: boolean;
  notes?: string | null;
  cancelled_reason?: string | null;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SessionPointSnapshot {
  id: string;
  session_id: string;
  point_id: string;
  point_code_snapshot: string;
  point_name_snapshot: string;
  reference_system_snapshot: ReferenceSystemCode;
  region_snapshot: AuricularRegionCode;
  laterality: EarSide;
  perspective: EarPerspective;
  x_snapshot: number;
  y_snapshot: number;
  svg_version_snapshot: string;
  material_type: MaterialType;
  material_custom?: string | null;
  notes?: string | null;
  created_at: string;
}

export interface CustomSymptomScore {
  name: string;
  score: number; // 0..10
}

export interface ClinicalAssessment {
  id: string;
  session_id: string;
  patient_id: string;
  clinic_id: string;
  phase: 'initial' | 'final';
  pain_eva: number;
  stress_score: number;
  sleep_quality: number;
  wellbeing_score: number;
  custom_symptoms: CustomSymptomScore[];
  notes?: string | null;
  recorded_at: string;
}

export interface SessionMaterialItem {
  type: MaterialType;
  label: string;
  quantity?: number;
}

export interface Session {
  id: string;
  clinic_id: string;
  professional_id: string;
  patient_id: string;
  appointment_id?: string | null;
  anamnesis_id?: string | null;
  protocol_id?: string | null;
  protocol_version_id?: string | null;
  protocol_snapshot: ProtocolSnapshot;
  session_date: string;
  current_complaint: string;
  laterality: Laterality;
  materials_used: SessionMaterialItem[];
  initial_assessment_summary: string;
  final_assessment_summary: string;
  patient_reported_response: string;
  adverse_events: string;
  guidance_given: string;
  professional_notes: string;
  return_date?: string | null;
  status: 'draft' | 'completed';
  points: SessionPointSnapshot[];
  initial_assessment?: ClinicalAssessment;
  final_assessment?: ClinicalAssessment;
  photo_uris: string[];
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PatientEvolution {
  id: string;
  patient_id: string;
  session_id?: string | null;
  clinic_id: string;
  recorded_at: string;
  pain_eva: number;
  sleep_quality: number;
  stress_level: number;
  wellbeing_score: number;
  adverse_event_reported: boolean;
  adverse_event_details?: string | null;
  professional_notes?: string | null;
  created_at: string;
}

export interface Attachment {
  id: string;
  clinic_id: string;
  patient_id: string;
  session_id?: string | null;
  uploaded_by: string;
  bucket_name: 'patient-media' | 'clinical-documents';
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  category: 'ear_photo' | 'document' | 'consent_pdf' | 'report_pdf';
  is_sensitive_phi: boolean;
  local_preview_uri?: string | null;
  deleted_at?: string | null;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  target_type: 'point' | 'protocol';
  target_id: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  clinic_id?: string | null;
  type: 'appointment_reminder' | 'return_followup' | 'review_request' | 'sync_alert' | 'lgpd_notice' | 'system';
  title: string;
  body: string;
  scheduled_for?: string | null;
  read_at?: string | null;
  created_at: string;
}

export interface ScientificReference {
  id: string;
  title: string;
  authors: string;
  source_organization: string;
  /** 0 quando a fonte não informa o ano. */
  publication_year: number;
  journal_or_publisher: string;
  pmid?: string | null;
  doi?: string | null;
  url?: string | null;
  evidence_category: string;
  knowledge_classification: 'traditional' | 'clinical_evidence' | 'guideline' | 'nomenclature_standard';
  limitations_notes: string;
  license_info: string;
  review_status: ReviewStatus;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
}

export interface AuditLog {
  id: string;
  actor_id?: string | null;
  actor_role?: UserRole | null;
  clinic_id?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UserSettings {
  user_id: string;
  theme_mode: ThemeMode;
  language: AppLanguage;
  default_reference_system: ReferenceSystemCode;
  show_point_labels: boolean;
  offline_clinical_cache_enabled: boolean;
  notifications_enabled: boolean;
  data_retention_months: number;
  updated_at: string;
}

export interface LgpdRequest {
  id: string;
  clinic_id?: string | null;
  requested_by: string;
  patient_id?: string | null;
  request_type: LgpdRequestType;
  status: 'open' | 'in_review' | 'completed' | 'rejected';
  description: string;
  resolution_notes?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface SyncQueueItem {
  id: string;
  entity_type: 'patient' | 'anamnesis' | 'session' | 'appointment' | 'protocol' | 'consent' | 'favorite';
  entity_id: string;
  operation: 'create' | 'update' | 'delete';
  payload: unknown;
  created_at: string;
  attempts: number;
  status: 'pending' | 'syncing' | 'conflict' | 'failed' | 'synced';
  conflict_message?: string | null;
}
