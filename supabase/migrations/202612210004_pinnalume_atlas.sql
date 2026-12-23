-- Pinnalume. As coordenadas v1 e os snapshots permanecem intactos.
ALTER TABLE public.auricular_point_coordinates ALTER COLUMN svg_version SET DEFAULT 'pinnalume-ear-v2';
ALTER TABLE public.session_points ALTER COLUMN svg_version_snapshot SET DEFAULT 'pinnalume-ear-v2';

-- Em uma base nova as tabelas estão vazias. O seed já inclui a versão atual.
DO $atlas$
BEGIN
IF EXISTS (SELECT 1 FROM public.auricular_points WHERE id = '50000000-0000-0000-0000-000000000001') THEN
UPDATE public.reference_systems SET name = 'Escola Chinesa (GB/T 13734)' WHERE code = 'chinese_gbt13734';
UPDATE public.scientific_references SET url = 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D6A125ED4011A9A625F8A3ACE425EE09' WHERE id = '40000000-0000-0000-0000-000000000002';

INSERT INTO public.auricular_points (
  id, code, name_pt, name_en, alternative_names, reference_system_id, region_id, body_system, location_description, description, literature_applications, evidence_level, knowledge_type, precautions, contraindications, review_status, reviewed_at, clinical_notes_pending, version
) VALUES
  ('50000000-0000-0000-0000-000000000012', 'TG2p', 'Suprarrenal', 'Adrenal Gland', ARRAY['Glândula Adrenal']::text[], '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', 'Endócrino / Resposta ao Estresse', 'Borda posterior da zona inferior do trago, no extremo de sua proeminência inferior.', 'Associado tradicionalmente à regulação do estresse e processos inflamatórios em protocolos complementares.', ARRAY['Apoio em estresse e fadiga (MTC)', 'Protocolos complementares respiratórios']::text[], 'traditional_empirical', 'traditional', 'Região pequena; confirmar estabilidade do adesivo.', 'Lesões cutâneas ou perfurações no trago.', 'verified', NULL, NULL, 2),
  ('50000000-0000-0000-0000-000000000023', 'FR-MO', 'Mestre da Oscilação', 'Master Oscillation', ARRAY['Point d’Oscillation']::text[], '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003', 'Sistema Nervoso / Lateralidade', 'Sob o subtrago, na face oculta da porção inferior do trago. O símbolo indica uma projeção.', 'Descrito na escola francesa em contextos de equilíbrio de lateralidade e integração hemisférica.', ARRAY['Estudo comparativo da escola francesa', 'Apoio complementar em equilíbrio funcional']::text[], 'traditional_empirical', 'traditional', 'Manter nomenclatura separada da Escola Chinesa.', 'Lesão ou infecção no trago.', 'verified', NULL, NULL, 2)
ON CONFLICT (id) DO NOTHING;

UPDATE public.auricular_points AS p
SET code = v.code, name_pt = v.pt, name_en = v.en, alternative_names = v.aliases,
    location_description = v.location, description = v.description,
    clinical_notes_pending = CASE WHEN p.review_status = 'pending_review' THEN coalesce(v.pending, p.clinical_notes_pending) ELSE p.clinical_notes_pending END,
    version = p.version + 1
FROM (VALUES
  ('50000000-0000-0000-0000-000000000001', 'TF4', 'Shen Men', 'Shen Men (Spirit Gate)', ARRAY['Porta do Espírito', 'Shénmén']::text[], 'Parte superior do terço posterior da fossa triangular, entre os dois ramos do anti-hélix.', 'Ponto mestre clássico amplamente citado em protocolos complementares voltados à regulação autonômica e modulação da dor.', NULL),
  ('50000000-0000-0000-0000-000000000002', 'AH6a', 'Simpático', 'Sympathetic (Autonomic)', ARRAY['Sistema Nervoso Vegetativo', 'Jiāogǎn']::text[], 'Extremo anterior do ramo inferior do anti-hélix, na junção com a face interna da borda do hélix. A dobra encobre o local.', 'Associado à modulação do sistema nervoso autônomo e desconfortos viscerais em protocolos integrativos.', NULL),
  ('50000000-0000-0000-0000-000000000003', 'AT4', 'Subcórtex', 'Subcortex', ARRAY['Pízhíxià']::text[], 'Face medial do antítrago, voltada para a concha. O símbolo mostra a projeção da face interna.', 'Descrito na literatura tradicional e clínica como auxiliar na modulação cortical, sono e conforto álgico.', NULL),
  ('50000000-0000-0000-0000-000000000004', 'CO10', 'Rim', 'Kidney', ARRAY['Shèn']::text[], 'Na cimba da concha, logo abaixo da porção posterior do ramo inferior do anti-hélix.', 'Ponto tradicionalmente associado ao eixo Rim-energia vital na Medicina Tradicional Chinesa e utilizado em protocolos de apoio sistêmico.', NULL),
  ('50000000-0000-0000-0000-000000000005', 'CO12', 'Fígado', 'Liver', ARRAY['Gān']::text[], 'Setor posteroinferior da cimba da concha, acima da extremidade da raiz do hélix.', 'Empregado na abordagem tradicional para livre fluxo de Qi, irritabilidade, tensão muscular e desconfortos digestivos.', NULL),
  ('50000000-0000-0000-0000-000000000006', 'CO14', 'Pulmão', 'Lung', ARRAY['Fèi']::text[], 'Área da cava da concha que contorna Coração (CO15) e Traqueia (CO16). A faixa representa a extensão aproximada dessa área.', 'Ponto amplamente citado em protocolos integrativos respiratórios e de suporte comportamental.', NULL),
  ('50000000-0000-0000-0000-000000000007', 'CO15', 'Coração', 'Heart', ARRAY['Xīn']::text[], 'Centro da depressão da cava da concha, abaixo da raiz do hélix.', 'Na MTC, associado ao equilíbrio emocional e à qualidade do sono; incluído em protocolos de ansiedade e insônia.', NULL),
  ('50000000-0000-0000-0000-000000000008', 'CO4', 'Estômago', 'Stomach', ARRAY['Wèi']::text[], 'Extremidade da raiz do hélix, onde a crista se desfaz na concha.', 'Citado em abordagens complementares para desconfortos gástricos leves, náuseas e suporte alimentar.', NULL),
  ('50000000-0000-0000-0000-000000000009', 'CO18', 'Endócrino', 'Endocrine', ARRAY['Nèifēnmì']::text[], 'Face interna da incisura intertrágica, na porção anteroinferior da cava da concha.', 'Utilizado tradicionalmente em protocolos de suporte ao equilíbrio hormonal e bem-estar da mulher.', NULL),
  ('50000000-0000-0000-0000-000000000010', 'SF4,5', 'Ombro', 'Shoulder', ARRAY['Jiān']::text[], 'Faixa das zonas 4 e 5 da escafa, entre o hélix e o anti-hélix, abaixo de Cotovelo (SF3) e acima de Clavícula (SF6).', 'Frequentemente incluído em protocolos de desconforto musculoesquelético em ombro e cintura escapular.', NULL),
  ('50000000-0000-0000-0000-000000000011', 'Ps', 'Sulco posterior', 'Posteromedial groove', ARRAY['Sulco hipotensor']::text[], 'Na face posterior, o sulco acompanha o relevo do anti-hélix e se ramifica atrás de seus dois ramos.', 'Área posterior tradicionalmente associada ao relaxamento e ao acompanhamento complementar de bem-estar.', NULL),
  ('50000000-0000-0000-0000-000000000012', 'TG2p', 'Suprarrenal', 'Adrenal Gland', ARRAY['Glândula Adrenal']::text[], 'Borda posterior da zona inferior do trago, no extremo de sua proeminência inferior.', 'Associado tradicionalmente à regulação do estresse e processos inflamatórios em protocolos complementares.', NULL),
  ('50000000-0000-0000-0000-000000000020', 'FR-PZ', 'Ponto Zero', 'Point Zero', ARRAY['Point Zéro', 'Wonder Point']::text[], 'Entalhe na raiz do hélix, na transição da crista para a concha.', 'Ponto mestre central descrito por Paul Nogier, associado ao equilíbrio homeostático e referência geométrica do mapa francês.', NULL),
  ('50000000-0000-0000-0000-000000000021', 'FR-MS', 'Mestre Sensorial', 'Master Sensorial', ARRAY['Point Maître Sensoriel']::text[], 'Centro do lóbulo, abaixo do marco do antítrago (LM 13).', 'Descrito por Paul Nogier e Terry Oleson como ponto mestre associado ao processamento sensorial e modulação de desconfortos.', NULL),
  ('50000000-0000-0000-0000-000000000022', 'FR-TH', 'Tálamo', 'Thalamus', ARRAY['Correlato funcional francês']::text[], 'Parede da concha atrás do antítrago, junto ao marco LM 13. A face interna está projetada no desenho.', 'Ponto funcional citado na escola francesa para modulação sensorial da dor e apoio ao equilíbrio neurovegetativo.', NULL),
  ('50000000-0000-0000-0000-000000000023', 'FR-MO', 'Mestre da Oscilação', 'Master Oscillation', ARRAY['Point d’Oscillation']::text[], 'Sob o subtrago, na face oculta da porção inferior do trago. O símbolo indica uma projeção.', 'Descrito na escola francesa em contextos de equilíbrio de lateralidade e integração hemisférica.', NULL),
  ('50000000-0000-0000-0000-000000000091', 'HX10', 'Hélix 2', 'Helix 2', ARRAY['Lúnèr']::text[], 'Borda do hélix na zona 10, logo abaixo de Hélix 1 (HX9) e acima de Hélix 3 (HX11).', 'Segunda das quatro subdivisões do hélix abaixo do tubérculo auricular.', 'Conferir a delimitação da zona HX10 na ilustração.'),
  ('50000000-0000-0000-0000-000000000092', 'FR-OM1', 'Ômega principal', 'Master Omega', ARRAY['Master Omega']::text[], 'Região do lóbulo próxima à face, abaixo da incisura intertrágica. Identificação provisória com o ponto cerebral mestre. A equivalência entre os nomes permanece em revisão.', 'Registro educacional em revisão. Indicações clínicas omitidas até validação documental.', 'Validar alinhamento vetorial no lóbulo inferior e referências francesas.')
) AS v(id, code, pt, en, aliases, location, description, pending)
WHERE p.id = v.id::uuid AND p.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM public.auricular_point_coordinates c WHERE c.point_id = p.id AND c.svg_version = 'pinnalume-ear-v2');

INSERT INTO public.auricular_point_coordinates (
  point_id, reference_system_id, svg_version, laterality, perspective, x, y, depth_type, is_verified
) VALUES
  ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.585, 0.21333, 'surface', false),
  ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.415, 0.21333, 'surface', false),
  ('50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.7575, 0.24833, 'hidden', false),
  ('50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.2425, 0.24833, 'hidden', false),
  ('50000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.5125, 0.63667, 'covered', false),
  ('50000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.4875, 0.63667, 'covered', false),
  ('50000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.5925, 0.30833, 'surface', false),
  ('50000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.4075, 0.30833, 'surface', false),
  ('50000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.43, 0.365, 'surface', false),
  ('50000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.57, 0.365, 'surface', false),
  ('50000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.4325, 0.53167, 'surface', false),
  ('50000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.5675, 0.53167, 'surface', false),
  ('50000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.5375, 0.565, 'surface', false),
  ('50000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.4625, 0.565, 'surface', false),
  ('50000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.43, 0.43833, 'surface', false),
  ('50000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.57, 0.43833, 'surface', false),
  ('50000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.6425, 0.655, 'hidden', false),
  ('50000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.3575, 0.655, 'hidden', false),
  ('50000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.25, 0.47, 'surface', false),
  ('50000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.75, 0.47, 'surface', false),
  ('50000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'posterior', 0.42, 0.44167, 'surface', false),
  ('50000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'posterior', 0.58, 0.44167, 'surface', false),
  ('50000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.695, 0.60333, 'surface', false),
  ('50000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.305, 0.60333, 'surface', false),
  ('50000000-0000-0000-0000-000000000020', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'right', 'anterior', 0.5575, 0.40167, 'surface', false),
  ('50000000-0000-0000-0000-000000000020', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'left', 'anterior', 0.4425, 0.40167, 'surface', false),
  ('50000000-0000-0000-0000-000000000021', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'right', 'anterior', 0.5425, 0.81333, 'surface', false),
  ('50000000-0000-0000-0000-000000000021', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'left', 'anterior', 0.4575, 0.81333, 'surface', false),
  ('50000000-0000-0000-0000-000000000022', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'right', 'anterior', 0.52, 0.62833, 'covered', false),
  ('50000000-0000-0000-0000-000000000022', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'left', 'anterior', 0.48, 0.62833, 'covered', false),
  ('50000000-0000-0000-0000-000000000023', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'right', 'anterior', 0.71, 0.62667, 'hidden', false),
  ('50000000-0000-0000-0000-000000000023', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'left', 'anterior', 0.29, 0.62667, 'hidden', false),
  ('50000000-0000-0000-0000-000000000091', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'right', 'anterior', 0.1525, 0.39167, 'surface', false),
  ('50000000-0000-0000-0000-000000000091', '10000000-0000-0000-0000-000000000001', 'pinnalume-ear-v2', 'left', 'anterior', 0.8475, 0.39167, 'surface', false),
  ('50000000-0000-0000-0000-000000000092', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'right', 'anterior', 0.6725, 0.75833, 'surface', false),
  ('50000000-0000-0000-0000-000000000092', '10000000-0000-0000-0000-000000000002', 'pinnalume-ear-v2', 'left', 'anterior', 0.3275, 0.75833, 'surface', false)
ON CONFLICT DO NOTHING;

INSERT INTO public.point_references (
  point_id, reference_id
) VALUES
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000009'),
  ('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000008'),
  ('50000000-0000-0000-0000-000000000005', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000005', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000006', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000006', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000007', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000007', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000007', '40000000-0000-0000-0000-000000000006'),
  ('50000000-0000-0000-0000-000000000008', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000008', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000009', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000009', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000010', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000010', '40000000-0000-0000-0000-000000000005'),
  ('50000000-0000-0000-0000-000000000010', '40000000-0000-0000-0000-000000000008'),
  ('50000000-0000-0000-0000-000000000011', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000011', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000012', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000012', '40000000-0000-0000-0000-000000000003'),
  ('50000000-0000-0000-0000-000000000020', '40000000-0000-0000-0000-000000000001'),
  ('50000000-0000-0000-0000-000000000020', '40000000-0000-0000-0000-000000000004'),
  ('50000000-0000-0000-0000-000000000021', '40000000-0000-0000-0000-000000000004'),
  ('50000000-0000-0000-0000-000000000022', '40000000-0000-0000-0000-000000000004'),
  ('50000000-0000-0000-0000-000000000023', '40000000-0000-0000-0000-000000000004'),
  ('50000000-0000-0000-0000-000000000091', '40000000-0000-0000-0000-000000000002'),
  ('50000000-0000-0000-0000-000000000092', '40000000-0000-0000-0000-000000000004')
ON CONFLICT DO NOTHING;
END IF;
END;
$atlas$;

-- Aprovar um texto não equivale a conferir a projeção de cada orelha.
CREATE OR REPLACE FUNCTION public.enforce_verified_session_point()
RETURNS TRIGGER LANGUAGE plpgsql AS $guard$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.auricular_points p
    JOIN public.auricular_point_coordinates c ON c.point_id = p.id AND c.reference_system_id = p.reference_system_id
    JOIN public.reference_systems r ON r.id = c.reference_system_id
    WHERE p.id = NEW.point_id AND p.deleted_at IS NULL AND p.review_status = 'verified'
      AND c.is_verified AND c.svg_version = 'pinnalume-ear-v2' AND c.svg_version = NEW.svg_version_snapshot
      AND p.code = NEW.point_code_snapshot AND r.code = NEW.reference_system_snapshot
      AND c.laterality = NEW.laterality AND c.perspective = NEW.perspective
      AND c.x = NEW.x_snapshot AND c.y = NEW.y_snapshot
  ) THEN
    RAISE EXCEPTION 'Ponto ou coordenada sem validação clínica para esta versão, escola, vista e lado.';
  END IF;
  RETURN NEW;
END;
$guard$;
