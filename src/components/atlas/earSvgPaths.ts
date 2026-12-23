import type { AuricularRegionCode, EarPerspective, EarSide } from '@/types/domain';
import { ATLAS_WIDTH, SVG_VERSION } from '@/data/atlasLocations';
import * as legacy from './legacyEarPaths';
import * as v2 from './geometry/earV2';
import { V3_BACK, V3_GROOVE, V3_MEATUS, V3_OUTLINE, V3_REGIONS, V3_ZONES } from './geometry/earV3';

// Telas já abertas antes da atualização ainda consultam as cores por região.
export { REGION_COLOR_MAP } from './legacyEarPaths';

const V3_REGION_LIST = Object.entries(V3_REGIONS).map(([code, d]) => ({ code: code as AuricularRegionCode, d }));

/** Cada versão conserva o próprio desenho. Um registro antigo nunca muda de mapa. */
export function earGeometry(version: string) {
  if (version === 'auri-ear-v1.0.0') return legacy;
  if (version === 'pinnalume-ear-v2') return v2;
  return {
    EAR_ANTERIOR_OUTLINE: V3_OUTLINE,
    EAR_POSTERIOR_OUTLINE: V3_BACK,
    ANTERIOR_REGION_PATHS: V3_REGION_LIST,
    HELIX_ROOT_PATH: V3_MEATUS,
    POSTERIOR_GROOVE_PATH: V3_GROOVE,
  };
}

/** Desenho da zona de um ponto. Junções e bordas são marcas, sem área própria. */
export function zoneShape(code: string, version: string): { d: string; kind: 'area' | 'line' } | null {
  if (version === 'pinnalume-ear-v2') {
    const d = v2.ZONE_PATHS[code];
    return d ? { d, kind: 'line' } : null;
  }
  if (version !== SVG_VERSION) return null;
  if (code === 'Ps') return { d: V3_GROOVE, kind: 'line' };
  const d = V3_ZONES[code];
  return d ? { d, kind: 'area' } : null;
}

export function regionShape(code: AuricularRegionCode, view: EarPerspective): string | null {
  return view === 'anterior' && code in V3_REGIONS ? V3_REGIONS[code as keyof typeof V3_REGIONS] : null;
}

export function labelLayout(code: string, side: EarSide, x: number, y: number, version: string) {
  const known = version === 'pinnalume-ear-v2' ? v2.LABEL_Y[code] : undefined;
  const rightEdge = x > ATLAS_WIDTH / 2;
  const labelY = Math.max(33, Math.min(567, known ?? y));
  const labelX = rightEdge ? 417 : -17;
  const endX = rightEdge ? 374 : 26;
  return { labelX, labelY, endX };
}

type Marker = { code: string; x: number; y: number; selected: boolean };

// Em mapas densos, mantenha os pontos e reduza só as chamadas laterais.
// O último ponto tocado tem preferência. A posição anatômica nunca se desloca.
export function mapLabels(markers: Marker[], side: EarSide, version: string, focused?: string) {
  const labels = new Map<string, ReturnType<typeof labelLayout>>();
  const priority = (m: Marker) => m.code === focused ? 0 : m.selected ? 1 : 2;
  const ordered = [...markers].sort((a, b) => priority(a) - priority(b));
  const limit = markers.length > 18 ? 5 : 9;
  const columns: Marker[][] = [[], []];
  for (const m of ordered) {
    const col = m.x < ATLAS_WIDTH / 2 ? 0 : 1;
    if (markers.length > 18 && columns[col].length >= limit) continue;
    if (columns[col].length < limit) columns[col].push(m);
    else if (columns[1 - col].length < limit) columns[1 - col].push(m);
  }
  columns.forEach((column, index) => {
    column.sort((a, b) => a.y - b.y);
    let previous = -100;
    const gap = limit === 5 ? 96 : 62;
    column.forEach(({code, x, y}, i) => {
      const target = labelLayout(code, side, x, y, version);
      const max = 567 - gap * (column.length - 1 - i);
      const desired = limit === 5 ? 85 + i * 106 : target.labelY;
      const labelY = Math.min(max, Math.max(previous + gap, desired));
      labels.set(code, { labelY, labelX: index ? 417 : -17, endX: index ? 374 : 26 });
      previous = labelY;
    });
  });
  return labels;
}
