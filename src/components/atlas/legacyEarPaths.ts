// =============================================================================
// Auriponto — Geometria Vetorial Anatômica do Pavilhão Auricular (auri-ear-v1.0.0)
// viewBox = 0 0 400 600 (Orelha Direita como referência base; Esquerda espelhada)
// =============================================================================

import { AuricularRegionCode } from '@/types/domain';

export const EAR_VIEWBOX_WIDTH = 400;
export const EAR_VIEWBOX_HEIGHT = 600;

export interface EarRegionPath {
  code: AuricularRegionCode;
  name: string;
  d: string;
  fillOpacity: number;
}

/**
 * Silhueta externa anatômica da orelha direita (vista anterior)
 */
export const EAR_ANTERIOR_OUTLINE =
  'M 118 190 C 96 105, 162 42, 246 58 C 322 72, 356 150, 344 252 C 334 336, 286 420, 232 490 C 204 526, 154 548, 128 524 C 104 502, 110 456, 114 422 C 118 394, 98 378, 86 356 C 72 330, 82 290, 112 280 C 122 276, 112 246, 108 228 Z';

/**
 * Regiões clicáveis da face anterior (coordenadas base: orelha direita)
 */
export const ANTERIOR_REGION_PATHS: EarRegionPath[] = [
  {
    code: 'HX',
    name: 'Hélix',
    d: 'M 118 190 C 96 105, 162 42, 246 58 C 322 72, 356 150, 344 252 C 334 336, 286 420, 232 490 L 210 468 C 258 408, 298 332, 308 250 C 318 164, 290 100, 236 88 C 174 74, 134 128, 146 196 C 148 210, 146 254, 164 278 L 122 288 C 112 252, 112 216, 118 190 Z',
    fillOpacity: 0.2,
  },
  {
    code: 'SF',
    name: 'Fossa Escafoide',
    d: 'M 232 96 C 282 108, 308 166, 298 252 C 290 320, 260 384, 224 432 L 198 418 C 232 372, 258 312, 266 250 C 274 182, 256 138, 220 124 Z',
    fillOpacity: 0.26,
  },
  {
    code: 'TF',
    name: 'Fossa Triangular',
    d: 'M 148 164 C 154 126, 198 112, 232 132 C 224 166, 198 190, 152 198 C 146 186, 146 175, 148 164 Z',
    fillOpacity: 0.34,
  },
  {
    code: 'AH',
    name: 'Anti-hélix',
    d: 'M 146 202 C 184 196, 222 178, 234 134 C 258 148, 272 194, 264 252 C 256 312, 230 370, 198 414 L 180 398 C 208 358, 230 306, 236 250 C 242 204, 232 178, 220 172 C 208 202, 178 220, 146 226 Z',
    fillOpacity: 0.28,
  },
  {
    code: 'CO',
    name: 'Concha',
    d: 'M 142 226 C 176 222, 206 208, 218 188 C 234 218, 234 294, 210 348 C 194 382, 166 392, 144 378 C 122 364, 118 320, 128 292 C 138 266, 134 244, 142 226 Z',
    fillOpacity: 0.28,
  },
  {
    code: 'TG',
    name: 'Trago',
    d: 'M 88 300 C 102 288, 126 296, 128 328 C 130 358, 118 380, 96 376 C 80 372, 74 316, 88 300 Z',
    fillOpacity: 0.34,
  },
  {
    code: 'AT',
    name: 'Antítrago',
    d: 'M 144 386 C 168 386, 196 382, 216 396 C 218 416, 200 434, 172 434 C 148 434, 136 414, 144 386 Z',
    fillOpacity: 0.36,
  },
  {
    code: 'LO',
    name: 'Lóbulo',
    d: 'M 114 420 C 146 436, 192 438, 224 424 C 242 458, 220 518, 178 532 C 142 544, 108 518, 108 476 C 108 450, 110 434, 114 420 Z',
    fillOpacity: 0.32,
  },
];

/**
 * Linha da raiz do hélix que divide a concha em cimba (superior) e cava (inferior)
 */
export const HELIX_ROOT_PATH = 'M 122 286 C 148 286, 174 288, 196 300';

/**
 * Contornos da face posterior (dorsal)
 */
export const EAR_POSTERIOR_OUTLINE =
  'M 132 150 C 130 82, 188 46, 254 68 C 318 90, 344 176, 330 278 C 318 368, 272 448, 218 504 C 188 534, 138 544, 120 510 C 102 478, 122 428, 124 374 C 126 304, 134 218, 132 150 Z';

export const POSTERIOR_GROOVE_PATH =
  'M 192 146 C 228 166, 246 226, 238 298 C 232 354, 208 408, 178 446';

export const REGION_COLOR_MAP: Record<AuricularRegionCode, string> = {
  HX: '#6B8E7B',
  AH: '#4E6F5E',
  TG: '#8C7A60',
  AT: '#A39072',
  CO: '#2D4A3D',
  LO: '#C8B89D',
  TF: '#597D6A',
  SF: '#7A9A87',
  PR: '#3B584B',
  R: '#526945',
};
