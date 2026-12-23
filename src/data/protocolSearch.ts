import type { AuricularPoint, Protocol, SourceTerm } from '@/types/domain';

/** Sem acento e sem maiúscula: "afonia", "AFONÍA" e "Afonia" são a mesma busca. */
export const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** "Rim, Shenmen e Coração": nomes na ordem do protocolo, como a fonte escreveu. */
export function pointNames(protocol: Protocol, catalog: Map<string, AuricularPoint>): string[] {
  const names = protocol.points.flatMap((pp) => pp.source_terms?.map((t) => t.label) ?? [catalog.get(pp.point_id)?.name_pt ?? '']);
  return [...new Set([...names, ...(protocol.free_terms ?? []).map((t) => t.label)])].filter(Boolean);
}

/**
 * Procura por condição, outro nome da condição ou ponto. Todas as palavras precisam aparecer.
 * Quem começa com o que foi digitado vem antes; sem busca, a lista fica em ordem alfabética.
 */
export function findProtocols(protocols: Protocol[], catalog: Map<string, AuricularPoint>, query: string): Protocol[] {
  const q = plain(query);
  const words = q.split(/\s+/).filter((w) => w && !['de', 'do', 'da', 'dos', 'das', 'e'].includes(w));
  const scored = protocols.flatMap((protocol) => {
    const name = plain(protocol.name);
    if (!q) return [{ protocol, name, score: 0 }];
    const near = plain(`${protocol.name} ${protocol.search_terms ?? ''}`);
    const codes = protocol.points.map((pp) => catalog.get(pp.point_id)?.code ?? '').join(' ');
    const all = `${near} ${plain(protocol.therapeutic_objective)} ${plain(pointNames(protocol, catalog).join(' '))} ${plain(codes)}`;
    if (!words.every((w) => all.includes(w))) return [];
    return [{ protocol, name, score: name.startsWith(q) ? 0 : words.every((w) => near.includes(w)) ? 1 : 2 }];
  });
  return scored.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name, 'pt-BR')).map((s) => s.protocol);
}

export interface PlacedPoint {
  id: string;
  code: string;
  /** Nome na fonte do protocolo ou, sem fonte, o nome do atlas. */
  title: string;
  /** Nome do atlas, quando é diferente do título. */
  atlasName: string | null;
  place: string;
  terms: SourceTerm[];
}

export function placePoint(point: Pick<AuricularPoint, 'id' | 'code' | 'name_pt' | 'location_description'>, terms: SourceTerm[] = []): PlacedPoint {
  const title = terms.map((t) => t.label).join(' e ') || point.name_pt;
  const same = (a: string, b: string) => plain(a).replace(/\s/g, '') === plain(b).replace(/\s/g, '');
  return {
    id: point.id, code: point.code, title, terms, place: point.location_description,
    atlasName: same(title, point.name_pt) ? null : point.name_pt,
  };
}

/** A primeira frase diz onde fica. O resto é o número da zona na norma. */
export const shortPlace = (place: string) => place.match(/^.*?\.(?=\s|$)/)?.[0] ?? place;
