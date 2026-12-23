import type { ReactNode } from 'react';
import type { AuricularPoint, AuricularRegionCode, EarPerspective, EarSide } from '@/types/domain';

export interface EarAtlasProps {
  side: EarSide;
  perspective: EarPerspective;
  points: AuricularPoint[];
  selectedPointIds: string[];
  highlightedRegion?: AuricularRegionCode | null;
  showLabels?: boolean;
  focusedId?: string;
  /** Marcação em atendimento: tocar só alterna a seleção, sem mover a câmera. */
  clinicalMarkingMode?: boolean;
  height?: number;
  interactiveControls?: boolean;
  /** Sobe o ponto em foco para ele não ficar atrás da ficha. */
  focusLift?: number;
  /** Conteúdo ao lado do zoom, na faixa abaixo do mapa. */
  footer?: ReactNode;
  /** Lado e face escritos no canto do mapa. */
  caption?: boolean;
  onSelectPoint?: (point: AuricularPoint) => void;
  onSelectRegion?: (regionCode: AuricularRegionCode) => void;
}
