-- =============================================================================
-- Auri — Migration 0002: Row Level Security (RLS), RBAC e Auditoria Imutável
-- =============================================================================

-- Funções auxiliares de segurança (SECURITY DEFINER com search_path fixo)
CREATE OR REPLACE FUNCTION public.auth_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND deleted_at IS NULL;
$$;

CREATE OR REPLACE FUNCTION public.is_member_of_clinic(target_clinic_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.clinic_members cm
    WHERE cm.clinic_id = target_clinic_id
      AND cm.profile_id = auth.uid()
      AND cm.is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_patient(target_patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.patients p
    WHERE p.id = target_patient_id
      AND p.deleted_at IS NULL
      AND public.auth_user_role() = 'professional'
      AND (p.professional_id = auth.uid() OR public.is_member_of_clinic(p.clinic_id))
  );
$$;

-- Habilitar RLS em TODAS as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anamneses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reference_systems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auricular_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auricular_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auricular_point_coordinates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_evolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scientific_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocol_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lgpd_requests ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_self_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.auth_user_role() = 'admin');
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- clinics & clinic_members
CREATE POLICY "clinics_select_member_or_admin" ON public.clinics
  FOR SELECT USING (owner_id = auth.uid() OR public.is_member_of_clinic(id) OR public.auth_user_role() = 'admin');
CREATE POLICY "clinics_insert_professional" ON public.clinics
  FOR INSERT WITH CHECK (owner_id = auth.uid() AND public.auth_user_role() = 'professional');
CREATE POLICY "clinics_update_owner" ON public.clinics
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "clinic_members_select" ON public.clinic_members
  FOR SELECT USING (profile_id = auth.uid() OR public.is_member_of_clinic(clinic_id));
CREATE POLICY "clinic_members_manage_owner" ON public.clinic_members
  FOR ALL USING (EXISTS (SELECT 1 FROM public.clinics c WHERE c.id = clinic_id AND c.owner_id = auth.uid()));

-- DADOS CLÍNICOS SENSÍVEIS: restritos estritamente a profissionais autorizados
-- Administradores, estudantes e revisores clínicos NÃO têm acesso indiscriminado a prontuários.
CREATE POLICY "patients_professional_only" ON public.patients
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND (professional_id = auth.uid() OR public.is_member_of_clinic(clinic_id)))
  WITH CHECK (public.auth_user_role() = 'professional' AND (professional_id = auth.uid() OR public.is_member_of_clinic(clinic_id)));

CREATE POLICY "patient_consents_professional_only" ON public.patient_consents
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.is_member_of_clinic(clinic_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.is_member_of_clinic(clinic_id));

CREATE POLICY "anamneses_professional_only" ON public.anamneses
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id));

CREATE POLICY "appointments_professional_only" ON public.appointments
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND (professional_id = auth.uid() OR public.is_member_of_clinic(clinic_id)))
  WITH CHECK (public.auth_user_role() = 'professional' AND (professional_id = auth.uid() OR public.is_member_of_clinic(clinic_id)));

CREATE POLICY "sessions_professional_only" ON public.sessions
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id));

CREATE POLICY "session_points_professional_only" ON public.session_points
  FOR ALL
  USING (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND public.can_access_patient(s.patient_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND public.can_access_patient(s.patient_id)));

CREATE POLICY "clinical_assessments_professional_only" ON public.clinical_assessments
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id));

CREATE POLICY "patient_evolutions_professional_only" ON public.patient_evolutions
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id));

CREATE POLICY "attachments_professional_only" ON public.attachments
  FOR ALL
  USING (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id))
  WITH CHECK (public.auth_user_role() = 'professional' AND public.can_access_patient(patient_id));

-- CONTEÚDO EDUCACIONAL (leitura autenticada para todos os papéis; edição restrita a reviewer/admin)
CREATE POLICY "ref_systems_read_all" ON public.reference_systems FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "ref_systems_admin_write" ON public.reference_systems FOR ALL USING (public.auth_user_role() = 'admin');

CREATE POLICY "regions_read_all" ON public.auricular_regions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "regions_admin_write" ON public.auricular_regions FOR ALL USING (public.auth_user_role() = 'admin');

CREATE POLICY "points_read_all" ON public.auricular_points FOR SELECT USING (auth.role() = 'authenticated' AND deleted_at IS NULL);
CREATE POLICY "points_review_write" ON public.auricular_points FOR ALL USING (public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "coords_read_all" ON public.auricular_point_coordinates FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "coords_review_write" ON public.auricular_point_coordinates FOR ALL USING (public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "categories_read_all" ON public.protocol_categories FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "categories_admin_write" ON public.protocol_categories FOR ALL USING (public.auth_user_role() = 'admin');

CREATE POLICY "protocols_select" ON public.protocols
  FOR SELECT USING (
    deleted_at IS NULL AND (
      is_public_educational = TRUE
      OR is_system = TRUE
      OR created_by = auth.uid()
      OR (clinic_id IS NOT NULL AND public.auth_user_role() = 'professional' AND public.is_member_of_clinic(clinic_id))
      OR public.auth_user_role() IN ('admin', 'clinical_reviewer')
    )
  );
CREATE POLICY "protocols_insert" ON public.protocols
  FOR INSERT WITH CHECK (auth.uid() = created_by AND public.auth_user_role() IN ('professional', 'clinical_reviewer', 'admin'));
CREATE POLICY "protocols_update" ON public.protocols
  FOR UPDATE USING (created_by = auth.uid() OR public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "protocol_versions_select" ON public.protocol_versions
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.protocols p WHERE p.id = protocol_id));
CREATE POLICY "protocol_versions_insert" ON public.protocol_versions
  FOR INSERT WITH CHECK (auth.uid() = created_by OR public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "protocol_points_select" ON public.protocol_points
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.protocols p WHERE p.id = protocol_id));
CREATE POLICY "protocol_points_write" ON public.protocol_points
  FOR ALL USING (EXISTS (SELECT 1 FROM public.protocols p WHERE p.id = protocol_id AND (p.created_by = auth.uid() OR public.auth_user_role() IN ('admin', 'clinical_reviewer'))));

CREATE POLICY "sci_refs_read_all" ON public.scientific_references FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "sci_refs_review_write" ON public.scientific_references FOR ALL USING (public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "point_refs_read_all" ON public.point_references FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "point_refs_write" ON public.point_references FOR ALL USING (public.auth_user_role() IN ('admin', 'clinical_reviewer'));

CREATE POLICY "protocol_refs_read_all" ON public.protocol_references FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "protocol_refs_write" ON public.protocol_references FOR ALL USING (public.auth_user_role() IN ('admin', 'clinical_reviewer'));

-- Preferências, favoritos, notificações e solicitações LGPD
CREATE POLICY "favorites_self" ON public.favorites FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "notifications_self" ON public.notifications FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "user_settings_self" ON public.user_settings FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "lgpd_requests_self_or_admin" ON public.lgpd_requests
  FOR SELECT USING (requested_by = auth.uid() OR public.auth_user_role() = 'admin');
CREATE POLICY "lgpd_requests_insert_self" ON public.lgpd_requests
  FOR INSERT WITH CHECK (requested_by = auth.uid());
CREATE POLICY "lgpd_requests_admin_update" ON public.lgpd_requests
  FOR UPDATE USING (public.auth_user_role() = 'admin');

-- audit_logs: append-only (sem UPDATE/DELETE)
CREATE POLICY "audit_logs_insert_authenticated" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "audit_logs_select_authorized" ON public.audit_logs
  FOR SELECT USING (actor_id = auth.uid() OR public.auth_user_role() = 'admin');

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs é imutável: operações UPDATE e DELETE são proibidas.';
END;
$$;

CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- Trigger genérico de auditoria para tabelas clínicas sensíveis
CREATE OR REPLACE FUNCTION public.log_sensitive_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clinic_id UUID;
  v_entity_id UUID;
BEGIN
  v_clinic_id := COALESCE(NEW.clinic_id, OLD.clinic_id);
  v_entity_id := COALESCE(NEW.id, OLD.id);

  INSERT INTO public.audit_logs (actor_id, actor_role, clinic_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    public.auth_user_role(),
    v_clinic_id,
    TG_OP,
    TG_TABLE_NAME,
    v_entity_id,
    jsonb_build_object('table', TG_TABLE_NAME, 'timestamp', NOW())
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_audit_patients AFTER INSERT OR UPDATE OR DELETE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_change();
CREATE TRIGGER trg_audit_anamneses AFTER INSERT OR UPDATE OR DELETE ON public.anamneses
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_change();
CREATE TRIGGER trg_audit_sessions AFTER INSERT OR UPDATE OR DELETE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_change();
CREATE TRIGGER trg_audit_patient_consents AFTER INSERT OR UPDATE OR DELETE ON public.patient_consents
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_change();
CREATE TRIGGER trg_audit_attachments AFTER INSERT OR UPDATE OR DELETE ON public.attachments
  FOR EACH ROW EXECUTE FUNCTION public.log_sensitive_change();
