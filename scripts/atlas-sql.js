/* global __dirname */
// Gera o SQL do atlas a partir do catálogo em TypeScript, para os dois não se separarem.
//   node scripts/atlas-sql.js              reescreve o bloco do atlas em supabase/seed.sql
//   node scripts/atlas-sql.js --migration  reescreve também a migração desta versão do mapa
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  return resolve.call(this, request.startsWith('@/') ? path.join(root, 'src', request.slice(2)) : request, ...rest);
};
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, file);

const { AURICULAR_POINTS, AURICULAR_REGIONS, WFAS_REFERENCES } = require('../src/data/educationalSeed.ts');
const { SVG_VERSION } = require('../src/data/atlasLocations.ts');

const text = v => v === null || v === undefined || v === '' ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`;
const list = v => `ARRAY[${v.map(text).join(', ')}]::text[]`;
const insert = (table, columns, rows, conflict) =>
  `INSERT INTO public.${table} (\n  ${columns.join(', ')}\n) VALUES\n${rows.map(r => `  (${r.join(', ')})`).join(',\n')}\nON CONFLICT ${conflict};\n`;
const replace = columns => `(id) DO UPDATE SET\n  ${columns.map(c => `${c} = EXCLUDED.${c}`).join(',\n  ')}`;

const root10 = AURICULAR_REGIONS.find(r => r.code === 'R');
const regions = insert('auricular_regions', ['id', 'code', 'name_pt', 'name_en', 'perspective', 'color_hex', 'description', 'sort_order'],
  [[...[root10.id, root10.code, root10.name_pt, root10.name_en, root10.perspective, root10.color_hex, root10.description].map(text), root10.sort_order]], 'DO NOTHING');

const REF = ['id', 'title', 'authors', 'source_organization', 'publication_year', 'journal_or_publisher', 'pmid', 'doi', 'url',
  'evidence_category', 'knowledge_classification', 'limitations_notes', 'license_info', 'review_status', 'reviewed_at'];
const references = conflict => insert('scientific_references', REF,
  WFAS_REFERENCES.map(r => REF.map(c => c === 'publication_year' ? r[c] : c === 'reviewed_at' ? 'NOW()' : text(r[c]))), conflict);

const POINT = ['id', 'code', 'name_pt', 'name_en', 'alternative_names', 'reference_system_id', 'region_id', 'body_system', 'location_description',
  'description', 'literature_applications', 'evidence_level', 'knowledge_type', 'precautions', 'contraindications', 'review_status', 'reviewed_at',
  'clinical_notes_pending', 'version'];
const points = conflict => insert('auricular_points', POINT, AURICULAR_POINTS.map(p => POINT.map(c =>
  Array.isArray(p[c]) ? list(p[c]) : c === 'version' ? p.version : c === 'reviewed_at' ? (p.review_status === 'verified' ? 'NOW()' : 'NULL') : text(p[c]))), conflict);

const coordinates = insert('auricular_point_coordinates',
  ['point_id', 'reference_system_id', 'svg_version', 'laterality', 'perspective', 'x', 'y', 'depth_type', 'is_verified'],
  AURICULAR_POINTS.flatMap(p => p.coordinates.map(c =>
    [text(p.id), text(p.reference_system_id), text(c.svg_version), text(c.laterality), text(c.perspective), c.x, c.y, text(c.depth_type), 'false'])), 'DO NOTHING');
const links = insert('point_references', ['point_id', 'reference_id'],
  AURICULAR_POINTS.flatMap(p => p.reference_ids.map(r => [text(p.id), text(r)])), 'DO NOTHING');

const START = '-- <atlas> Gerado por scripts/atlas-sql.js. Não edite este bloco à mão.';
const FINISH = '-- </atlas>';
const seedFile = path.join(root, 'supabase/seed.sql');
const seed = fs.readFileSync(seedFile, 'utf8').replace(/\r\n/g, '\n');
const from = seed.indexOf(START);
const to = seed.indexOf(FINISH);
if (from < 0 || to < from) throw new Error('Marcadores <atlas> ausentes em supabase/seed.sql.');
fs.writeFileSync(seedFile, seed.slice(0, from) + [START, regions, references('(id) DO NOTHING'),
  '-- A revisão das coordenadas é independente da revisão do texto.', points('(id) DO NOTHING'), coordinates, links].join('\n') + seed.slice(to));

if (process.argv.includes('--migration')) {
  fs.writeFileSync(path.join(root, 'supabase/migrations/202612220006_atlas_v3.sql'), `-- Atlas ${SVG_VERSION}. Gerado por scripts/atlas-sql.js --migration.
-- As 93 zonas e pontos seguem a GB/T 13734-2008. Coordenadas e registros anteriores permanecem intactos.
ALTER TABLE public.auricular_point_coordinates ALTER COLUMN svg_version SET DEFAULT '${SVG_VERSION}';
ALTER TABLE public.session_points ALTER COLUMN svg_version_snapshot SET DEFAULT '${SVG_VERSION}';

-- Em instalações novas as tabelas ainda estão vazias, e o seed já traz esta versão.
DO $atlas$
BEGIN
IF EXISTS (SELECT 1 FROM public.auricular_points WHERE id = '50000000-0000-0000-0000-000000000001') THEN
${references(replace(REF.filter(c => !['id', 'review_status', 'reviewed_at'].includes(c))))}
-- O estado de revisão de cada ponto é decisão do revisor e não muda aqui.
${points(replace(['name_pt', 'name_en', 'location_description', 'description', 'version']))}
${coordinates}
${links}END IF;
END;
$atlas$;

-- Uma sessão nova só aceita coordenada conferida nesta versão do mapa.
CREATE OR REPLACE FUNCTION public.enforce_verified_session_point()
RETURNS TRIGGER LANGUAGE plpgsql AS $guard$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.auricular_points p
    JOIN public.auricular_point_coordinates c ON c.point_id = p.id AND c.reference_system_id = p.reference_system_id
    JOIN public.reference_systems r ON r.id = c.reference_system_id
    WHERE p.id = NEW.point_id AND p.deleted_at IS NULL AND p.review_status = 'verified'
      AND c.is_verified AND c.svg_version = '${SVG_VERSION}' AND c.svg_version = NEW.svg_version_snapshot
      AND p.code = NEW.point_code_snapshot AND r.code = NEW.reference_system_snapshot
      AND c.laterality = NEW.laterality AND c.perspective = NEW.perspective
      AND c.x = NEW.x_snapshot AND c.y = NEW.y_snapshot
  ) THEN
    RAISE EXCEPTION 'Ponto ou coordenada sem validação clínica para esta versão, escola, vista e lado.';
  END IF;
  RETURN NEW;
END;
$guard$;
`);
}
console.log(`${AURICULAR_POINTS.length} pontos e ${AURICULAR_POINTS.length * 2} coordenadas em ${SVG_VERSION}.`);
