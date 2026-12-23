-- =============================================================================
-- Auri — Aplicativo Profissional de Auriculoterapia
-- Migration 0001: Schema inicial completo (25 entidades principais + auxiliares)
-- PostgreSQL 17 / Supabase
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- Função utilitária de atualização automática de timestamps
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'professional'
    CHECK (role IN ('admin', 'professional', 'student', 'clinical_reviewer')),
  professional_registry TEXT,
  specialty TEXT,
  phone TEXT,
  avatar_path TEXT,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. clinics
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clinics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj_optional TEXT,
  phone TEXT,
  address TEXT,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clinics_owner_id ON public.clinics(owner_id);
CREATE TRIGGER trg_clinics_updated_at BEFORE UPDATE ON public.clinics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. clinic_members
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clinic_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'professional'
    CHECK (member_role IN ('owner', 'admin', 'professional', 'assistant')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (clinic_id, profile_id)
);

CREATE INDEX IF NOT EXISTS idx_clinic_members_clinic ON public.clinic_members(clinic_id);
CREATE INDEX IF NOT EXISTS idx_clinic_members_profile ON public.clinic_members(profile_id);
CREATE TRIGGER trg_clinic_members_updated_at BEFORE UPDATE ON public.clinic_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. patients
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  birth_date DATE,
  phone TEXT,
  email TEXT,
  address TEXT,
  photo_path TEXT,
  profession TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'monitoring', 'discharged', 'archived')),
  is_fictional_demo BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patients_clinic ON public.patients(clinic_id);
CREATE INDEX IF NOT EXISTS idx_patients_professional ON public.patients(professional_id);
CREATE INDEX IF NOT EXISTS idx_patients_status ON public.patients(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_patients_full_name ON public.patients USING gin (to_tsvector('portuguese', full_name));
CREATE TRIGGER trg_patients_updated_at BEFORE UPDATE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. patient_consents
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.patient_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL
    CHECK (consent_type IN ('clinical_care', 'sensitive_data_lgpd', 'clinical_photography', 'report_sharing')),
  terms_version TEXT NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  recorded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_consents_patient ON public.patient_consents(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_consents_clinic ON public.patient_consents(clinic_id);
CREATE TRIGGER trg_patient_consents_updated_at BEFORE UPDATE ON public.patient_consents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. anamneses
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.anamneses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed')),
  previous_version_id UUID REFERENCES public.anamneses(id) ON DELETE SET NULL,
  chief_complaint TEXT,
  clinical_history TEXT,
  family_history TEXT,
  medications TEXT,
  allergies TEXT,
  preexisting_conditions TEXT,
  previous_surgeries TEXT,
  pregnancy_status TEXT NOT NULL DEFAULT 'not_applicable'
    CHECK (pregnancy_status IN ('not_applicable', 'no', 'yes', 'suspected', 'unknown')),
  sleep_quality SMALLINT CHECK (sleep_quality BETWEEN 0 AND 10),
  stress_level SMALLINT CHECK (stress_level BETWEEN 0 AND 10),
  diet_notes TEXT,
  physical_activity TEXT,
  pain_intensity SMALLINT CHECK (pain_intensity BETWEEN 0 AND 10),
  auricular_sensitivity TEXT,
  previous_auriculotherapy TEXT,
  treatment_goals TEXT,
  professional_notes TEXT,
  informed_consent_id UUID REFERENCES public.patient_consents(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anamneses_patient ON public.anamneses(patient_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_anamneses_clinic ON public.anamneses(clinic_id);
CREATE TRIGGER trg_anamneses_updated_at BEFORE UPDATE ON public.anamneses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. reference_systems
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reference_systems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN ('chinese_gbt13734', 'french_nogier')),
  name TEXT NOT NULL,
  description TEXT,
  origin_school TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_reference_systems_updated_at BEFORE UPDATE ON public.reference_systems
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. auricular_regions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auricular_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN ('HX', 'AH', 'TG', 'AT', 'CO', 'LO', 'TF', 'SF', 'PR')),
  name_pt TEXT NOT NULL,
  name_en TEXT NOT NULL,
  perspective TEXT NOT NULL CHECK (perspective IN ('anterior', 'posterior', 'both')),
  color_hex TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_auricular_regions_updated_at BEFORE UPDATE ON public.auricular_regions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. auricular_points
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auricular_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL,
  name_pt TEXT NOT NULL,
  name_en TEXT NOT NULL,
  alternative_names TEXT[] NOT NULL DEFAULT '{}',
  reference_system_id UUID NOT NULL REFERENCES public.reference_systems(id) ON DELETE RESTRICT,
  region_id UUID NOT NULL REFERENCES public.auricular_regions(id) ON DELETE RESTRICT,
  body_system TEXT NOT NULL,
  location_description TEXT NOT NULL,
  description TEXT NOT NULL,
  literature_applications TEXT[] NOT NULL DEFAULT '{}',
  evidence_level TEXT NOT NULL DEFAULT 'traditional_empirical'
    CHECK (evidence_level IN ('traditional_empirical', 'preliminary_evidence', 'moderate_systematic_review', 'high_consensus')),
  knowledge_type TEXT NOT NULL DEFAULT 'traditional'
    CHECK (knowledge_type IN ('traditional', 'clinical_evidence', 'mixed')),
  precautions TEXT,
  contraindications TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (review_status IN ('verified', 'pending_review', 'rejected', 'archived')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  clinical_notes_pending TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (code, reference_system_id)
);

CREATE INDEX IF NOT EXISTS idx_auricular_points_system ON public.auricular_points(reference_system_id);
CREATE INDEX IF NOT EXISTS idx_auricular_points_region ON public.auricular_points(region_id);
CREATE INDEX IF NOT EXISTS idx_auricular_points_status ON public.auricular_points(review_status) WHERE deleted_at IS NULL;
CREATE TRIGGER trg_auricular_points_updated_at BEFORE UPDATE ON public.auricular_points
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. auricular_point_coordinates
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auricular_point_coordinates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  point_id UUID NOT NULL REFERENCES public.auricular_points(id) ON DELETE CASCADE,
  reference_system_id UUID NOT NULL REFERENCES public.reference_systems(id) ON DELETE RESTRICT,
  svg_version TEXT NOT NULL DEFAULT 'auri-ear-v1.0.0',
  laterality TEXT NOT NULL CHECK (laterality IN ('left', 'right')),
  perspective TEXT NOT NULL CHECK (perspective IN ('anterior', 'posterior')),
  x NUMERIC(6,5) NOT NULL CHECK (x >= 0 AND x <= 1),
  y NUMERIC(6,5) NOT NULL CHECK (y >= 0 AND y <= 1),
  depth_type TEXT NOT NULL DEFAULT 'surface' CHECK (depth_type IN ('surface', 'hidden', 'covered')),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (point_id, reference_system_id, svg_version, laterality, perspective)
);

CREATE INDEX IF NOT EXISTS idx_point_coords_point ON public.auricular_point_coordinates(point_id);
CREATE INDEX IF NOT EXISTS idx_point_coords_lookup ON public.auricular_point_coordinates(reference_system_id, svg_version, laterality, perspective);
CREATE TRIGGER trg_point_coords_updated_at BEFORE UPDATE ON public.auricular_point_coordinates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. protocol_categories
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.protocol_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_pt TEXT NOT NULL,
  name_en TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Sparkles',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_protocol_categories_updated_at BEFORE UPDATE ON public.protocol_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 12. protocols
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.protocols (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID REFERENCES public.clinics(id) ON DELETE CASCADE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category_id UUID NOT NULL REFERENCES public.protocol_categories(id) ON DELETE RESTRICT,
  reference_system_id UUID NOT NULL REFERENCES public.reference_systems(id) ON DELETE RESTRICT,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  is_public_educational BOOLEAN NOT NULL DEFAULT FALSE,
  current_version INTEGER NOT NULL DEFAULT 1 CHECK (current_version >= 1),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  therapeutic_objective TEXT NOT NULL,
  materials TEXT[] NOT NULL DEFAULT '{}',
  application_guidelines TEXT,
  precautions TEXT,
  contraindications TEXT,
  evidence_level TEXT NOT NULL DEFAULT 'traditional_empirical'
    CHECK (evidence_level IN ('traditional_empirical', 'preliminary_evidence', 'moderate_systematic_review', 'high_consensus')),
  review_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (review_status IN ('verified', 'pending_review', 'rejected', 'archived')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_protocols_category ON public.protocols(category_id);
CREATE INDEX IF NOT EXISTS idx_protocols_clinic ON public.protocols(clinic_id);
CREATE INDEX IF NOT EXISTS idx_protocols_system ON public.protocols(reference_system_id);
CREATE INDEX IF NOT EXISTS idx_protocols_status ON public.protocols(review_status) WHERE deleted_at IS NULL;
CREATE TRIGGER trg_protocols_updated_at BEFORE UPDATE ON public.protocols
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. protocol_versions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.protocol_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID NOT NULL REFERENCES public.protocols(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK (version_number >= 1),
  snapshot JSONB NOT NULL,
  change_summary TEXT NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (protocol_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_protocol_versions_protocol ON public.protocol_versions(protocol_id, version_number DESC);

-- -----------------------------------------------------------------------------
-- 14. protocol_points
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.protocol_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID NOT NULL REFERENCES public.protocols(id) ON DELETE CASCADE,
  protocol_version_id UUID REFERENCES public.protocol_versions(id) ON DELETE CASCADE,
  point_id UUID NOT NULL REFERENCES public.auricular_points(id) ON DELETE RESTRICT,
  laterality TEXT NOT NULL DEFAULT 'bilateral' CHECK (laterality IN ('left', 'right', 'bilateral')),
  material_suggestion TEXT DEFAULT 'seed',
  notes TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_protocol_points_protocol ON public.protocol_points(protocol_id);
CREATE INDEX IF NOT EXISTS idx_protocol_points_point ON public.protocol_points(point_id);

-- -----------------------------------------------------------------------------
-- 15. appointments
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0 AND duration_minutes <= 480),
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')),
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  block_reason TEXT,
  reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  cancelled_reason TEXT,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at),
  CHECK ((is_blocked = TRUE) OR (patient_id IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS idx_appointments_clinic_date ON public.appointments(clinic_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_appointments_professional ON public.appointments(professional_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE TRIGGER trg_appointments_updated_at BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 16. sessions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE RESTRICT,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  anamnesis_id UUID REFERENCES public.anamneses(id) ON DELETE SET NULL,
  protocol_id UUID REFERENCES public.protocols(id) ON DELETE SET NULL,
  protocol_version_id UUID REFERENCES public.protocol_versions(id) ON DELETE SET NULL,
  protocol_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  session_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_complaint TEXT,
  laterality TEXT NOT NULL DEFAULT 'bilateral' CHECK (laterality IN ('left', 'right', 'bilateral')),
  materials_used JSONB NOT NULL DEFAULT '[]'::jsonb,
  initial_assessment_summary TEXT,
  final_assessment_summary TEXT,
  patient_reported_response TEXT,
  adverse_events TEXT,
  guidance_given TEXT,
  professional_notes TEXT,
  return_date TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_clinic_date ON public.sessions(clinic_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_patient ON public.sessions(patient_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_professional ON public.sessions(professional_id);
CREATE TRIGGER trg_sessions_updated_at BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 17. session_points (snapshot imutável do ponto utilizado na sessão)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.session_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  point_id UUID NOT NULL REFERENCES public.auricular_points(id) ON DELETE RESTRICT,
  point_code_snapshot TEXT NOT NULL,
  point_name_snapshot TEXT NOT NULL,
  reference_system_snapshot TEXT NOT NULL,
  region_snapshot TEXT NOT NULL,
  laterality TEXT NOT NULL CHECK (laterality IN ('left', 'right')),
  perspective TEXT NOT NULL CHECK (perspective IN ('anterior', 'posterior')),
  x_snapshot NUMERIC(6,5) NOT NULL CHECK (x_snapshot >= 0 AND x_snapshot <= 1),
  y_snapshot NUMERIC(6,5) NOT NULL CHECK (y_snapshot >= 0 AND y_snapshot <= 1),
  svg_version_snapshot TEXT NOT NULL DEFAULT 'auri-ear-v1.0.0',
  material_type TEXT NOT NULL DEFAULT 'seed'
    CHECK (material_type IN ('seed', 'sphere', 'crystal', 'needle', 'custom')),
  material_custom TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_points_session ON public.session_points(session_id);
CREATE INDEX IF NOT EXISTS idx_session_points_point ON public.session_points(point_id);

-- Impede inserção de pontos não verificados clinicamente em atendimentos reais
CREATE OR REPLACE FUNCTION public.enforce_verified_session_point()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_status TEXT;
BEGIN
  SELECT review_status INTO v_status
  FROM public.auricular_points
  WHERE id = NEW.point_id AND deleted_at IS NULL;

  IF v_status IS DISTINCT FROM 'verified' THEN
    RAISE EXCEPTION 'Ponto auricular (%) pendente de revisão clínica não pode ser usado em atendimentos.', NEW.point_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_verified_session_point
  BEFORE INSERT ON public.session_points
  FOR EACH ROW EXECUTE FUNCTION public.enforce_verified_session_point();

-- -----------------------------------------------------------------------------
-- 18. clinical_assessments
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clinical_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  phase TEXT NOT NULL CHECK (phase IN ('initial', 'final')),
  pain_eva SMALLINT NOT NULL CHECK (pain_eva BETWEEN 0 AND 10),
  stress_score SMALLINT CHECK (stress_score BETWEEN 0 AND 10),
  sleep_quality SMALLINT CHECK (sleep_quality BETWEEN 0 AND 10),
  wellbeing_score SMALLINT CHECK (wellbeing_score BETWEEN 0 AND 10),
  custom_symptoms JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, phase)
);

CREATE INDEX IF NOT EXISTS idx_clinical_assessments_patient ON public.clinical_assessments(patient_id, recorded_at DESC);

-- -----------------------------------------------------------------------------
-- 19. patient_evolutions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.patient_evolutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pain_eva SMALLINT CHECK (pain_eva BETWEEN 0 AND 10),
  sleep_quality SMALLINT CHECK (sleep_quality BETWEEN 0 AND 10),
  stress_level SMALLINT CHECK (stress_level BETWEEN 0 AND 10),
  wellbeing_score SMALLINT CHECK (wellbeing_score BETWEEN 0 AND 10),
  adverse_event_reported BOOLEAN NOT NULL DEFAULT FALSE,
  adverse_event_details TEXT,
  professional_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_evolutions_patient ON public.patient_evolutions(patient_id, recorded_at DESC);

-- -----------------------------------------------------------------------------
-- 20. attachments
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID NOT NULL REFERENCES public.clinics(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  bucket_name TEXT NOT NULL CHECK (bucket_name IN ('patient-media', 'clinical-documents')),
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT CHECK (size_bytes >= 0),
  category TEXT NOT NULL CHECK (category IN ('ear_photo', 'document', 'consent_pdf', 'report_pdf')),
  is_sensitive_phi BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attachments_patient ON public.attachments(patient_id);
CREATE INDEX IF NOT EXISTS idx_attachments_session ON public.attachments(session_id);

-- -----------------------------------------------------------------------------
-- 21. favorites
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('point', 'protocol')),
  target_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, target_type, target_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites(user_id, target_type);

-- -----------------------------------------------------------------------------
-- 22. notifications
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  clinic_id UUID REFERENCES public.clinics(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('appointment_reminder', 'return_followup', 'review_request', 'sync_alert', 'lgpd_notice', 'system')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  scheduled_for TIMESTAMPTZ,
  read_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 23. scientific_references
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.scientific_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  source_organization TEXT,
  publication_year INTEGER CHECK (publication_year BETWEEN 1900 AND 2100),
  journal_or_publisher TEXT,
  pmid TEXT,
  doi TEXT,
  url TEXT,
  evidence_category TEXT NOT NULL,
  knowledge_classification TEXT NOT NULL
    CHECK (knowledge_classification IN ('traditional', 'clinical_evidence', 'guideline', 'nomenclature_standard')),
  limitations_notes TEXT,
  license_info TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (review_status IN ('verified', 'pending_review', 'rejected', 'archived')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sci_refs_status ON public.scientific_references(review_status);
CREATE TRIGGER trg_sci_refs_updated_at BEFORE UPDATE ON public.scientific_references
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 24. audit_logs (append-only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT,
  clinic_id UUID REFERENCES public.clinics(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_clinic ON public.audit_logs(clinic_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 25. user_settings
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme_mode TEXT NOT NULL DEFAULT 'light' CHECK (theme_mode IN ('light', 'dark', 'system')),
  language TEXT NOT NULL DEFAULT 'pt-BR' CHECK (language IN ('pt-BR', 'en-US')),
  default_reference_system TEXT NOT NULL DEFAULT 'chinese_gbt13734'
    CHECK (default_reference_system IN ('chinese_gbt13734', 'french_nogier')),
  show_point_labels BOOLEAN NOT NULL DEFAULT TRUE,
  offline_clinical_cache_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  data_retention_months INTEGER NOT NULL DEFAULT 60 CHECK (data_retention_months BETWEEN 12 AND 240),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_user_settings_updated_at BEFORE UPDATE ON public.user_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Tabelas auxiliares: vínculos bibliográficos e solicitações LGPD
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.point_references (
  point_id UUID NOT NULL REFERENCES public.auricular_points(id) ON DELETE CASCADE,
  reference_id UUID NOT NULL REFERENCES public.scientific_references(id) ON DELETE CASCADE,
  PRIMARY KEY (point_id, reference_id)
);

CREATE TABLE IF NOT EXISTS public.protocol_references (
  protocol_id UUID NOT NULL REFERENCES public.protocols(id) ON DELETE CASCADE,
  reference_id UUID NOT NULL REFERENCES public.scientific_references(id) ON DELETE CASCADE,
  PRIMARY KEY (protocol_id, reference_id)
);

CREATE TABLE IF NOT EXISTS public.lgpd_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id UUID REFERENCES public.clinics(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('access', 'rectification', 'portability', 'deletion', 'anonymization', 'consent_revocation')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'completed', 'rejected')),
  description TEXT NOT NULL,
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_lgpd_requests_updated_at BEFORE UPDATE ON public.lgpd_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
