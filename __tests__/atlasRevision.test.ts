import { readFileSync } from 'node:fs';
import { ATLAS_LOCATIONS, locationSource, SVG_VERSION } from '@/data/atlasLocations';
import { AURICULAR_POINTS, AURICULAR_REGIONS } from '@/data/educationalSeed';
import { DEMO_SESSIONS } from '@/data/demoClinicalSeed';
import { sessionSeries } from '@/data/sessionSeries';
import { snapshotViews } from '@/data/snapshotViews';
import { earGeometry, mapLabels, REGION_COLOR_MAP, zoneShape } from '@/components/atlas/earSvgPaths';
import { flatten, pointAt } from '@/components/atlas/hitTest';
import * as v2 from '@/components/atlas/geometry/earV2';
import { V3_ANCHORS, V3_ZONES } from '@/components/atlas/geometry/earV3';
import { buildPdfHtml } from '@/services/pdf/pdfGenerator';

jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
jest.mock('expo-file-system', () => ({}));
jest.mock('expo-print', () => ({}));
jest.mock('expo-sharing', () => ({}));

const point = (code: string) => AURICULAR_POINTS.find(p => p.code === code)!;

test('a lista anterior do atlas ainda consegue consultar TF e as demais regiões', () => {
  expect(REGION_COLOR_MAP[point('TF4').region_code]).toMatch(/^#[0-9a-f]{6}$/i);
  for (const { code } of AURICULAR_REGIONS) {
    expect(REGION_COLOR_MAP[code]).toMatch(/^#[0-9a-f]{6}$/i);
  }
});

test('a revisão mantém as duas escolas e as 196 projeções vinculadas ao seed', () => {
  const sql = readFileSync('supabase/seed.sql', 'utf8');
  expect(AURICULAR_POINTS).toHaveLength(98);
  expect(Object.keys(ATLAS_LOCATIONS).sort()).toEqual(AURICULAR_POINTS.map(p => p.code).sort());
  for (const p of AURICULAR_POINTS) {
    expect(locationSource(p.code)?.url).toMatch(/^https:/);
    expect(p.coordinates).toHaveLength(2);
    expect(sql).toContain(p.location_description);
    for (const c of p.coordinates) {
      expect(c.svg_version).toBe(SVG_VERSION);
      expect(c.is_verified).toBe(false);
      expect(c.reference_system_id).toBe(p.reference_system_id);
      expect(sql).toContain(`'${p.id}', '${p.reference_system_id}', '${SVG_VERSION}', '${c.laterality}', '${c.perspective}', ${c.x}, ${c.y}, '${c.depth_type}', false`);
    }
  }
});

test('relações topográficas e zonas da escola chinesa', () => {
  const loc = ATLAS_LOCATIONS;
  expect(loc.TF4.y).toBeLessThan(loc.AH6a.y);
  expect(loc.CO10.y).toBeLessThan(loc.CO12.y);
  expect(loc.CO12.y).toBeLessThan(loc.CO4.y);
  expect(loc.CO4.y).toBeLessThan(loc.CO15.y);
  expect(loc.CO18.y).toBeGreaterThan(loc.TG2p.y);
  expect(loc.CO18.x).toBeLessThan(loc.TG2p.x);
  expect(loc.CO18.x).toBeGreaterThan(loc.AT4.x);
  expect(point('CO14').name_pt).toBe('Pulmão');
  expect(point('CO15').name_pt).toBe('Coração');
  expect(point('Ps').coordinates.every(c => c.perspective === 'posterior')).toBe(true);
  for (const code of ['CO14', 'LO7,8,9', 'Ps', 'SF4,5']) expect(zoneShape(code, SVG_VERSION)).not.toBeNull();
  expect(point('HX10').review_status).toBe('pending_review');
  expect(point('FR-OM1').review_status).toBe('pending_review');
  expect(loc['FR-MO'].depth).toBe('hidden');
  expect(loc['FR-TH'].depth).toBe('covered');
});

test('cobre cada entrada das dez seções da WFAS sem misturar a escola francesa', () => {
  const china = AURICULAR_POINTS.filter(p => p.reference_system_code === 'chinese_gbt13734');
  expect(china).toHaveLength(93);
  expect(china.filter(p => p.coordinates[0].perspective === 'posterior')).toHaveLength(9);
  expect(new Set(AURICULAR_POINTS.map(p => p.id)).size).toBe(98);
  const sections = [13, 6, 14, 5, 9, 8, 21, 8, 6, 3].flatMap((n, i) =>
    Array.from({ length: n }, (_, j) => `4.${i + 1}.${j + 1}`));
  expect(china.map(p => ATLAS_LOCATIONS[p.code].section).sort()).toEqual(sections.sort());
  for (const p of china) {
    expect(p.reference_ids).toEqual(expect.arrayContaining([
      '40000000-0000-0000-0000-000000000010', '40000000-0000-0000-0000-000000000011',
    ]));
    expect(AURICULAR_REGIONS.find(r => r.id === p.region_id)?.perspective).toBe(p.coordinates[0].perspective);
  }
});

test('a seleção sempre ganha legenda sem sobrepor outras chamadas', () => {
  for (const point of AURICULAR_POINTS) for (const c of point.coordinates) {
    const markers = AURICULAR_POINTS.filter(p => p.reference_system_id === point.reference_system_id &&
      p.coordinates[0].perspective === c.perspective).map(p => {
        const coord = p.coordinates.find(item => item.laterality === c.laterality)!;
        return { code: p.code, x: coord.x * 400, y: coord.y * 600, selected: p.id === point.id };
      });
    const labels = mapLabels(markers, c.laterality, SVG_VERSION, point.code);
    expect(labels.has(point.code)).toBe(true);
    for (const [code, a] of labels) for (const [other, b] of labels) {
      if (code !== other && a.labelX === b.labelX) expect(Math.abs(a.labelY - b.labelY)).toBeGreaterThanOrEqual(58);
    }
  }
});

test('o relatório separa lados, vistas e versões e conserva a geometria histórica', () => {
  const session = DEMO_SESSIONS[0];
  const current = session.points[0];
  expect(current.svg_version_snapshot).toBe(SVG_VERSION);
  const historic = { ...current, x_snapshot: 0.44, y_snapshot: 0.25, svg_version_snapshot: 'auri-ear-v1.0.0' };
  const points = [historic, current, { ...current, laterality: 'left' as const },
    { ...current, perspective: 'posterior' as const, point_code_snapshot: 'Ps' }];
  expect(snapshotViews(points)).toHaveLength(4);
  const html = buildPdfHtml('auricular_map', { professional: null, session: { ...session, points } });
  expect(html.match(/<svg /g)).toHaveLength(5); // quatro orelhas e a marca
  expect(html.match(/<image /g)).toHaveLength(3);
  expect(html).toContain('Mapa histórico');
  expect(html).toContain('translate(400 0) scale(-1 1)');
  expect(html).toContain('Direita · Posterior');
});

test('o gráfico inclui apenas registros do intervalo, sem inventar valores', () => {
  const today = new Date(2026, 11, 21, 16);
  const dates = [14,15,16,21,21,22].map(d => new Date(2026, 11, d, 14).toISOString());
  expect(sessionSeries(dates,'week',today).map(d => d.value)).toEqual([1,1,0,0,0,0,2]);
  expect(sessionSeries([], 'year', today).every(d => d.value === 0)).toBe(true);
});

const inside = (ring: readonly (readonly [number, number])[], x: number, y: number) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

test('cada zona da norma contém o próprio ponto', () => {
  for (const code of Object.keys(V3_ZONES)) {
    const anchor = V3_ANCHORS[code];
    if (!anchor) continue;
    expect([code, inside(flatten(V3_ZONES[code])[0], anchor[0], anchor[1])]).toEqual([code, true]);
  }
});

test('tocar em cima de um ponto seleciona esse ponto, nos dois lados', () => {
  for (const side of ['right', 'left'] as const) for (const view of ['anterior', 'posterior'] as const) {
    const markers = AURICULAR_POINTS.filter(p => p.reference_system_code === 'chinese_gbt13734')
      .flatMap(p => p.coordinates.filter(c => c.laterality === side && c.perspective === view).map(c => ({ code: p.code, x: c.x * 400, y: c.y * 600 })));
    expect(markers.length).toBe(view === 'anterior' ? 84 : 9);
    for (const m of markers) {
      const x = side === 'left' ? 400 - m.x : m.x;
      expect([side, m.code, pointAt(markers.map(k => k.code), x, m.y, 6)]).toEqual([side, m.code, m.code]);
    }
  }
});

test('um registro da versão 2 continua no desenho da versão 2', () => {
  expect(earGeometry('pinnalume-ear-v2').EAR_ANTERIOR_OUTLINE).toBe(v2.EAR_ANTERIOR_OUTLINE);
  expect(earGeometry('pinnalume-ear-v2').EAR_ANTERIOR_OUTLINE).not.toBe(earGeometry(SVG_VERSION).EAR_ANTERIOR_OUTLINE);
  expect(earGeometry('auri-ear-v1.0.0').EAR_ANTERIOR_OUTLINE).not.toBe(v2.EAR_ANTERIOR_OUTLINE);
});
