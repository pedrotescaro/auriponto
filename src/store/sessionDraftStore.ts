import { create } from 'zustand';
import { EarPerspective, EarSide, Laterality, MaterialType, ReferenceSystemCode } from '@/types/domain';

export interface SelectedSessionPoint {
  point_id: string;
  laterality: EarSide;
  perspective: EarPerspective;
  material_type: MaterialType;
  material_custom?: string;
  notes?: string;
}

interface SessionDraftState {
  patientId: string | null;
  appointmentId: string | null;
  currentComplaint: string;
  painEvaInitial: number;
  stressInitial: number;
  sleepInitial: number;
  wellbeingInitial: number;
  painEvaFinal: number;
  stressFinal: number;
  sleepFinal: number;
  wellbeingFinal: number;
  selectedProtocolId: string | null;
  referenceSystem: ReferenceSystemCode;
  laterality: Laterality;
  selectedPoints: SelectedSessionPoint[];
  photoUris: string[];
  guidanceGiven: string;
  patientReportedResponse: string;
  adverseEvents: string;
  professionalNotes: string;
  returnDays: number | null;
  setField: <K extends keyof SessionDraftState>(key: K, value: SessionDraftState[K]) => void;
  togglePoint: (point: SelectedSessionPoint) => void;
  reset: () => void;
}

const initialDraft = {
  patientId: null as string | null,
  appointmentId: null as string | null,
  currentComplaint: '',
  painEvaInitial: 5,
  stressInitial: 5,
  sleepInitial: 5,
  wellbeingInitial: 5,
  painEvaFinal: 4,
  stressFinal: 4,
  sleepFinal: 6,
  wellbeingFinal: 7,
  selectedProtocolId: null as string | null,
  referenceSystem: 'chinese_gbt13734' as ReferenceSystemCode,
  laterality: 'right' as Laterality,
  selectedPoints: [] as SelectedSessionPoint[],
  photoUris: [] as string[],
  guidanceGiven: 'Higienizar a região suavemente. Não coçar nem molhar excessivamente. Remover em caso de dor intensa ou irritação.',
  patientReportedResponse: '',
  adverseEvents: '',
  professionalNotes: '',
  returnDays: 7 as number | null,
};

export const useSessionDraftStore = create<SessionDraftState>((set) => ({
  ...initialDraft,
  setField: (key, value) => set({ [key]: value } as Partial<SessionDraftState>),
  togglePoint: (point) =>
    set((s) => {
      const exists = s.selectedPoints.some(
        (p) =>
          p.point_id === point.point_id &&
          p.laterality === point.laterality &&
          p.perspective === point.perspective
      );
      if (exists) {
        return {
          selectedPoints: s.selectedPoints.filter(
            (p) =>
              !(
                p.point_id === point.point_id &&
                p.laterality === point.laterality &&
                p.perspective === point.perspective
              )
          ),
        };
      }
      return { selectedPoints: [...s.selectedPoints, point] };
    }),
  reset: () => set({ ...initialDraft }),
}));
