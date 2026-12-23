import { V3_ANCHORS } from '@/components/atlas/geometry/earV3';
import type { DepthType, EarPerspective } from '@/types/domain';
import { GB_NORM, normReference } from './gbNorm';

export const SVG_VERSION = 'auriponto-ear-v3';
export const ATLAS_WIDTH = 400;
export const ATLAS_HEIGHT = 600;
export const GB_STANDARD = 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D6A125ED4011A9A625F8A3ACE425EE09';
export const WFAS_STANDARD = 'https://doi.org/10.1016/S1003-5257(13)60055-0';
export const WFAS_LIST = 'https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=22';
export const WFAS_MAP = 'https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23';
export const RONG_2016 = 'https://doi.org/10.1155/2016/2806424';
export const MASTER_POINTS = 'https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2';

interface Location {
  x: number;
  y: number;
  section: string;
  description: string;
  depth: DepthType;
  view: EarPerspective;
}

// Faces internas aparecem projetadas. O desenho mostra o lugar, não a profundidade.
const DEPTHS: Record<string, DepthType> = { AH6a: 'hidden', TG3: 'hidden', TG4: 'hidden', AT4: 'covered' };

function chinese(code: string): Location {
  const [section, , , description] = GB_NORM[code];
  const [x, y] = V3_ANCHORS[code];
  const back = /^(P|R)/.test(code);
  return { x, y, section, description, depth: DEPTHS[code] ?? 'surface', view: back ? 'posterior' : 'anterior' };
}

function french(x: number, y: number, section: string, description: string, depth: DepthType = 'surface'): Location {
  return { x, y, section, description, depth, view: 'anterior' };
}

// Orelha direita, 400 × 600. A esquerda é o espelho.
export const ATLAS_LOCATIONS: Record<string, Location> = {
  ...Object.fromEntries(Object.keys(GB_NORM).map(code => [code, chinese(code)])),
  // A escola francesa descreve marcos, sem zonas. Posições relativas à mesma orelha.
  'FR-PZ': french(243, 256, 'LM 0', 'Entalhe na raiz do hélix, na transição da crista para a concha.'),
  'FR-MS': french(202, 502, 'Abaixo de LM 13', 'Centro do lóbulo, abaixo do marco do antítrago (LM 13).'),
  'FR-TH': french(205, 390, 'LM 13', 'Parede da concha atrás do antítrago, junto ao marco LM 13. A face interna está projetada no desenho.', 'covered'),
  'FR-MO': french(269, 352, 'Subtrago', 'Sob o subtrago, na face oculta da porção inferior do trago. O símbolo indica uma projeção.', 'hidden'),
  'FR-OM1': french(294, 448, 'Abaixo de LM 9', 'Região do lóbulo próxima à face, abaixo da incisura intertrágica. Identificação provisória com o ponto cerebral mestre. A equivalência entre os nomes permanece em revisão.'),
};

export interface PointSource {
  label: string;
  detail: string;
  url: string;
}

/** Fontes de localização de cada ponto, da principal para as de conferência. */
export function locationSources(code: string): PointSource[] {
  const entry = ATLAS_LOCATIONS[code];
  if (!entry) return [];
  const norm = normReference(code);
  if (!norm) {
    return [{ label: 'Auriculotherapy Certification Institute', detail: entry.section, url: MASTER_POINTS }];
  }
  const annex = norm.annex ? ` · Anexo ${norm.annex}` : '';
  return [
    { label: 'GB/T 13734-2008', detail: `Seção ${norm.section}, p. ${norm.page} · Figuras ${norm.zoneFigure} e ${norm.figure}${annex}`, url: GB_STANDARD },
    { label: 'UFC · GAIPA, 2024', detail: 'Lista de códigos, p. 22', url: WFAS_LIST },
    { label: 'UFC · GAIPA, 2024', detail: 'Mapa das zonas, p. 23', url: WFAS_MAP },
  ];
}

export function locationSource(code: string): { label: string; url: string } | null {
  const [first] = locationSources(code);
  if (!first) return null;
  const { section } = ATLAS_LOCATIONS[code];
  return { label: first.label + ' · ' + (code.startsWith('FR-') ? section : 'seção ' + section), url: first.url };
}
