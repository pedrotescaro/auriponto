import { useMemo, useState } from 'react';
import type { SelectedSessionPoint } from '@/store/sessionDraftStore';
import type { AuricularPoint, EarPerspective, EarSide, Laterality, MaterialType, Protocol, ReferenceSystemCode } from '@/types/domain';

const sidesOf = (laterality: Laterality): EarSide[] => laterality === 'bilateral' ? ['right', 'left'] : [laterality];

/** Pontos do atendimento: de onde vieram, em que orelha ficam e qual está aberto na tela. */
export function useSessionPoints(catalog: AuricularPoint[], preset?: Protocol) {
  const byId = useMemo(() => new Map(catalog.map((p) => [p.id, p])), [catalog]);
  const face = (id: string): EarPerspective => byId.get(id)?.coordinates[0]?.perspective ?? 'anterior';
  const fromProtocol = (protocol: Protocol): SelectedSessionPoint[] => protocol.points.flatMap((pp) =>
    sidesOf(pp.laterality).map((side) => ({
      point_id: pp.point_id, laterality: side, perspective: face(pp.point_id), material_type: pp.material_suggestion,
    })));

  const [protocol, setProtocol] = useState<Protocol | null>(preset ?? null);
  const [manual, setManual] = useState(false);
  const [system, setSystemCode] = useState<ReferenceSystemCode>(preset?.reference_system_code ?? 'chinese_gbt13734');
  const [selected, setSelected] = useState<SelectedSessionPoint[]>(() => preset ? fromProtocol(preset) : []);
  const [wanted, setWanted] = useState<Laterality>('right');
  const [viewed, setViewed] = useState<EarSide>('right');
  const [perspective, setPerspective] = useState<EarPerspective>('anterior');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [material, setMaterialType] = useState<MaterialType>('seed');

  const used = new Set(selected.map((p) => p.laterality));
  const laterality: Laterality = used.size > 1 ? 'bilateral' : selected[0]?.laterality ?? wanted;
  const side: EarSide = laterality === 'bilateral' ? viewed : laterality;
  const ids = [...new Set(selected.map((p) => p.point_id))];

  const open = (id: string | null) => {
    setActiveId(id);
    if (!id) return;
    setPerspective(face(id));
    const on = selected.filter((p) => p.point_id === id).map((p) => p.laterality);
    if (on.length && !on.includes(side)) setViewed(on[0]);
  };

  const addTo = (list: SelectedSessionPoint[], id: string, sides: EarSide[]) => list.concat(
    sides.filter((s) => !list.some((p) => p.point_id === id && p.laterality === s))
      .map((s) => ({ point_id: id, laterality: s, perspective: face(id), material_type: material })));

  return {
    protocol, manual, system, selected, laterality, side, perspective, activeId, material, ids, byId,
    started: manual || Boolean(protocol),
    setPerspective, setViewed, open,
    pick(next: Protocol) {
      setProtocol(next);
      setManual(false);
      setSystemCode(next.reference_system_code);
      const points = fromProtocol(next);
      setSelected(points);
      setWanted(points[0]?.laterality ?? 'right');
      setMaterialType(points[0]?.material_type ?? 'seed');
      setPerspective('anterior');
      setActiveId(null);
    },
    /** Volta para a escolha de protocolo, sem apagar nada até a pessoa escolher outro. */
    startOver() { setProtocol(null); setManual(false); setSelected([]); setActiveId(null); },
    startManual() { setProtocol(null); setManual(true); setActiveId(null); },
    setSystem(next: ReferenceSystemCode) {
      if (next === system) return;
      setSystemCode(next);
      setSelected([]);
      setActiveId(null);
      setPerspective('anterior');
    },
    setLaterality(next: Laterality) {
      setWanted(next);
      if (next !== 'bilateral') setViewed(next);
      const unique = [...new Map(selected.map((p) => [p.point_id, p])).values()];
      setSelected(unique.flatMap((p) => sidesOf(next).map((s) => ({ ...p, laterality: s }))));
    },
    toggle(id: string) {
      if (ids.includes(id)) {
        setSelected(selected.filter((p) => p.point_id !== id));
        if (activeId === id) setActiveId(null);
        return;
      }
      setSelected(addTo(selected, id, sidesOf(laterality)));
      setActiveId(id);
      setPerspective(face(id));
    },
    /** Liga ou desliga um lado de um ponto só. O último lado não pode ser desligado: para isso existe tirar o ponto. */
    toggleSide(id: string, s: EarSide) {
      const mine = selected.filter((p) => p.point_id === id);
      if (mine.some((p) => p.laterality === s)) {
        if (mine.length > 1) setSelected(selected.filter((p) => p.point_id !== id || p.laterality !== s));
      } else setSelected(addTo(selected, id, [s]));
    },
    setMaterial(next: MaterialType) {
      setMaterialType(next);
      setSelected(selected.map((p) => ({ ...p, material_type: next })));
    },
  };
}

export type SessionPoints = ReturnType<typeof useSessionPoints>;
