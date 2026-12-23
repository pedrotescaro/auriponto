-- =============================================================================
-- Auri — Migration 0003: Supabase Storage privado para mídias e documentos PHI
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('patient-media', 'patient-media', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('clinical-documents', 'clinical-documents', FALSE, 20971520, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Políticas de acesso por clínica: caminho deve iniciar com <clinic_id>/<patient_id>/...
CREATE POLICY "auri_private_media_select" ON storage.objects
  FOR SELECT
  USING (
    bucket_id IN ('patient-media', 'clinical-documents')
    AND public.auth_user_role() = 'professional'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND public.is_member_of_clinic(((storage.foldername(name))[1])::uuid)
  );

CREATE POLICY "auri_private_media_insert" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id IN ('patient-media', 'clinical-documents')
    AND public.auth_user_role() = 'professional'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND public.is_member_of_clinic(((storage.foldername(name))[1])::uuid)
  );

CREATE POLICY "auri_private_media_delete" ON storage.objects
  FOR DELETE
  USING (
    bucket_id IN ('patient-media', 'clinical-documents')
    AND public.auth_user_role() = 'professional'
    AND (storage.foldername(name))[1] IS NOT NULL
    AND public.is_member_of_clinic(((storage.foldername(name))[1])::uuid)
  );
