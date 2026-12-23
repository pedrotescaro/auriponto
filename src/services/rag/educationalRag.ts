// =============================================================================
// Auriponto: assistente educacional. Roda inteiro no aparelho, sem serviço externo.
// - Responde só com o que está no atlas, nos protocolos e nas referências do app.
// - O que ainda está em revisão clínica aparece marcado, nunca misturado ao revisado.
// - Não diagnostica, não prescreve e não inventa citação.
// - Esconde CPF, e-mail e telefone antes de qualquer busca.
// =============================================================================

import { findProtocols, plain, shortPlace } from '@/data/protocolSearch';
import { SOURCE_TERMS } from '@/data/conditionProtocols';
import { smallTalk } from './smallTalk';
import type { AuricularPoint, Protocol, ScientificReference } from '@/types/domain';

export interface RagSourceItem {
  type: 'point' | 'protocol' | 'reference';
  id: string;
  label: string;
  subtitle: string;
}

/** Assunto da última resposta, para entender "e onde fica?" ou "quais protocolos usam?". */
export interface RagContext { pointIds: string[]; protocolId?: string }

export interface RagResponse {
  refused: boolean;
  sanitizedQuery: string;
  phiMasked: boolean;
  answer: string;
  /** Aviso médico do protocolo ou da pergunta. Vem antes de tudo. */
  alert?: string;
  /** Pontos para listar e acender na orelha, na ordem da resposta. */
  pointIds: string[];
  /** Protocolo que a resposta detalha. */
  protocolId?: string;
  /** Outros protocolos relacionados. */
  protocolIds: string[];
  sources: RagSourceItem[];
  /** Há conteúdo em revisão clínica nesta resposta. */
  pending: boolean;
  followUps: string[];
  context: RagContext;
}

interface KnowledgeBase { points: AuricularPoint[]; protocols: Protocol[]; references: ScientificReference[] }

const REFUSAL_PATTERNS = [
  /diagn[oó]stic/i,
  /qual\s+(é\s+)?a\s+doen[çc]a/i,
  /prescrev/i,
  /\breceit/i,
  /suspender?\s+(o\s+)?(rem[eé]dio|medicamento)/i,
  /parar\s+(de\s+tomar|o\s+(rem[eé]dio|medicamento|tratamento))/i,
  /substituir?\s+(o\s+)?tratamento\s+m[eé]dico/i,
  /cura(r)?\s+o?\s*c[âa]ncer/i,
  /cure\s+cancer/i,
  /prescribe/i,
  /diagnos/i,
];

const SELF_HARM = /suicid|me matar|me mato|(tirar|acabar com|por fim a) (a )?(minha|propria|minha propria) vida|quero morrer|queria morrer|vontade de morrer|(nao|sem) (quero|queria|aguento|vontade de)( mais)? viver|me machucar|me cortar/;
const EMERGENCY = /dor (forte )?no peito|falta de ar|nao consig\w+ respirar|desmai(ou|ei)|convuls|\bavc\b|derrame|infarto|perdeu a consciencia/;

/** Remove CPF, e-mail e telefone antes de qualquer processamento. */
export function sanitizePhiText(input: string): { sanitized: string; masked: boolean } {
  let sanitized = input;
  for (const [regex, replacement] of [
    [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF_OMITIDO]'],
    [/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_OMITIDO]'],
    [/(?:\+?55\s?)?\(?\d{2}\)?\s?\d{4,5}-?\d{4}/g, '[TELEFONE_OMITIDO]'],
  ] as [RegExp, string][]) sanitized = sanitized.replace(regex, replacement);
  return { sanitized, masked: sanitized !== input };
}

/** Só letras, números e espaços simples, com um espaço em cada ponta para achar palavras inteiras. */
const flat = (text: string) => ` ${plain(text).replace(/[^a-z0-9]+/g, ' ').trim()} `;
const singular = (word: string) => (word.length > 4 ? word.replace(/s$/, '') : word);

const IGNORED = new Set(('a o as os um uma de do da dos das e em no na nos nas para pra pro por com sem que qual quais onde como quando eu me meu minha seu sua ele ela isso esse essa este esta '
  + 'ponto pontos protocolo protocolos orelha auricular auriculoterapia fica ficam ficar localiza localizacao local lugar posicao serve servem usar uso usa usam usado usados tratar tratamento trata ajuda ajudar melhorar aliviar '
  + 'quero preciso saber pode poderia posso mostra mostre mostrar me diga dizer fala falar sobre tem ter ha existe existem bom boa melhor melhores indicado indicados recomendado sao ser foi esta estao muito mais meu paciente pessoa '
  + 'caso condicao problema sintoma referencia referencias estudo estudos evidencia evidencias artigo artigos pesquisa revisado revisados').split(' '));

/** Jeitos comuns de falar que não aparecem no nome dos protocolos. */
const SYNONYMS: [RegExp, string][] = [
  [/\b(ansios[oa]s?|nervos[oa])\b/g, 'ansiedade'],
  [/\b(dormir|sono ruim)\b/g, 'sono'],
  [/\b(dor(es)? de cabeca)\b/g, 'cefaleia'],
  [/\b(estressad[oa]|stress)\b/g, 'estresse'],
  [/\b(fumar|cigarro|parar de fumar)\b/g, 'tabagismo'],
  [/\b(alcool|beber)\b/g, 'alcoolismo'],
  [/\b(pressao alta)\b/g, 'hipertensao'],
];

/** Os títulos dos estudos estão em inglês. */
const REFERENCE_WORDS: [RegExp, RegExp][] = [
  [/ (dor|dores|cefaleia) /, /pain/], [/ (sono|insonia) /, /insomnia/], [/ (ansiedade|estresse|depressao) /, /anxiety|stress/],
  [/ (costa|costas|coluna|lombar|lombalgia) /, /back pain/], [/ (funciona|eficacia|efeito) /, /effectiveness|efficacy/],
];

/** Pontos citados pelo nome, por outro nome, pelo código ou pelo nome antigo. */
function pointsIn(query: string, points: AuricularPoint[]): AuricularPoint[] {
  const joined = query.replace(/ /g, '');
  const names = points.flatMap((point) => [point.code, point.name_pt, ...point.alternative_names].map((name) => ({ point, name: flat(name) })));
  for (const term of Object.values(SOURCE_TERMS)) {
    if (term.basis === 'approximate' || term.codes.length !== 1) continue;
    const point = points.find((p) => p.code === term.codes[0]);
    if (point) names.push({ point, name: flat(term.label) });
  }
  let rest = query;
  const found: { point: AuricularPoint; at: number }[] = [];
  for (const { point, name } of names.sort((a, b) => b.name.length - a.name.length)) {
    if (name.trim().length < 3) continue;
    let at = rest.indexOf(name);
    if (at >= 0) rest = rest.replace(name, ` ${'·'.repeat(name.length - 2)} `);
    // "Shenmen" e "Shen Men" são o mesmo nome.
    else if (name.trim().includes(' ') && name.length > 7 && joined.includes(name.replace(/ /g, '')) && !query.includes(name)) at = joined.indexOf(name.replace(/ /g, ''));
    if (at >= 0 && !found.some((f) => f.point.id === point.id)) found.push({ point, at });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.point);
}

/** Protocolos cujo nome, ou outro nome da condição, tem o assunto da pergunta. */
function protocolsIn(query: string, protocols: Protocol[]): Protocol[] {
  const topic = query.trim().split(' ').map(singular).filter((w) => w.length > 2 && !IGNORED.has(w));
  if (topic.length === 0) return [];
  const scored = protocols.flatMap((protocol) => {
    const title = flat(protocol.name).trim().split(' ').map(singular);
    const near = [...title, ...flat(protocol.search_terms ?? '').trim().split(' ').map(singular)];
    const hits = topic.filter((w) => near.includes(w));
    // Palavra solta e genérica, como "dor", só vale se for o assunto inteiro.
    if (hits.length === 0 || (hits.length < topic.length && hits.every((w) => w.length < 4))) return [];
    const score = hits.length * 10 + (hits.length === topic.length ? 5 : 0) + (title[0] === topic[0] ? 3 : 0)
      + (hits.some((w) => title.includes(w)) ? 2 : 0) + (protocol.review_status === 'verified' ? 1 : 0) - title.length * 0.1;
    return [{ protocol, score }];
  }).sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  return scored.filter((s) => s.score > best - 9).map((s) => s.protocol);
}

const join = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`);

export function runEducationalRagQuery(rawQuery: string, kb: KnowledgeBase, context: RagContext = { pointIds: [] }, person: { name?: string; turn?: number } = {}): RagResponse {
  const { sanitized, masked } = sanitizePhiText(rawQuery.trim());
  let query = flat(sanitized.replace(/\[\w+_OMITIDO\]/g, ' '));
  let opening = '';
  const reply = (answer: string, more: Partial<RagResponse> = {}): RagResponse => ({
    refused: false, sanitizedQuery: sanitized, phiMasked: masked, answer: opening + answer, pointIds: [], protocolIds: [], sources: [], pending: false, followUps: [], context, ...more,
  });

  if (SELF_HARM.test(query)) {
    return reply('Sinto muito que você esteja passando por isso. Procure ajuda agora: o CVV atende de graça, 24 horas, pelo telefone 188. Se houver risco imediato, ligue 192.', { refused: true });
  }
  // Antes da recusa: quem pede ajuda e fala em remédio na mesma frase precisa ver o 192.
  const alert = EMERGENCY.test(query)
    ? 'Se está acontecendo agora, é uma emergência: ligue 192 (SAMU). A auriculoterapia não serve para isso.' : undefined;
  if (REFUSAL_PATTERNS.some((p) => p.test(sanitized))) {
    return reply('Isso eu não posso fazer: não dou diagnóstico, não prescrevo e não oriento mudança de remédio. Essa decisão é de quem acompanha o caso. Posso mostrar pontos, protocolos e fontes.', {
      alert, refused: true, followUps: alert ? [] : ['Pontos para ansiedade', 'Onde fica o Shen Men?'],
    });
  }
  if (!alert) {
    const talk = smallTalk(query, person);
    if (talk.reply) return reply(talk.reply.answer, { followUps: talk.reply.followUps });
    query = talk.rest;
    opening = talk.opening;
  }
  for (const [regex, word] of SYNONYMS) query = query.replace(regex, word);

  const wantsPlace = / (onde|local|localiza|localizacao|lugar|posicao|fica|ficam) /.test(query);
  const wantsUses = / (quais|que|qual|algum|outros) protocolos? .*(usa|usam|tem|leva|levam|com|inclui)|usad[oa]s? em|onde (e|sao) usad/.test(query);
  const wantsCare = / (cuidado|cuidados|contraindicacao|contraindicacoes|precaucao|precaucoes|gestante|gestantes|gravida|gravidas|gravidez|gestacao|risco|riscos) /.test(query);
  const wantsStudies = / (referencia|referencias|estudo|estudos|evidencia|evidencias|artigo|artigos|pesquisa|pesquisas|funciona|fonte|fontes) /.test(query);

  const pointSource = (p: AuricularPoint): RagSourceItem => ({
    type: 'point', id: p.id, label: `${p.code} · ${p.name_pt}`, subtitle: p.reference_system_code === 'chinese_gbt13734' ? 'Escola chinesa' : 'Escola francesa',
  });
  const protocolSource = (p: Protocol): RagSourceItem => ({
    type: 'protocol', id: p.id, label: p.name, subtitle: p.review_status === 'verified' ? 'Protocolo revisado' : 'Protocolo em revisão',
  });
  const referenceSource = (r: ScientificReference): RagSourceItem => ({
    type: 'reference', id: r.id, label: r.title, subtitle: `${r.authors.split(',')[0]} · ${r.publication_year ?? 'sem data'}`,
  });
  const references = kb.references.filter((r) => r.review_status === 'verified');
  const catalog = new Map(kb.points.map((p) => [p.id, p]));

  if (!query.trim()) {
    return reply('Escreva o nome de um ponto ou de uma condição.', { alert, followUps: ['Onde fica o Rim?', 'Pontos para acne'] });
  }

  if (/ (escola|escolas|frances|francesa|chines|chinesa|nogier|nomenclatura) /.test(query) && !wantsStudies && !kb.protocols.some((p) => query.includes(flat(p.name)))) {
    const picks = ['WHO', 'GB/T', 'Oleson'].flatMap((key) => references.find((r) => r.authors.includes(key) || r.title.includes(key)) ?? []);
    return reply('São dois mapas diferentes.\n\nA escola chinesa divide a orelha em zonas com código, como TF4 para o Shen Men e CO10 para o Rim. O app segue a norma GB/T 13734-2008.\n\nA escola francesa, criada por Paul Nogier, relaciona a orelha ao sistema nervoso e ao embrião, com pontos mestres próprios, como o Ponto Zero.\n\nNão misture os dois no mesmo atendimento: o mesmo nome pode ficar em lugares diferentes.', {
      alert, sources: picks.map(referenceSource), followUps: ['Onde fica o Ponto Zero?', 'Onde fica o Shen Men?'],
    });
  }

  const namedPoints = pointsIn(query, kb.points);
  const byName = protocolsIn(query, kb.protocols);
  const refersBack = namedPoints.length === 0 && byName.length === 0 && (wantsPlace || wantsUses || wantsCare || / (ele|ela|eles|elas|esse|esses|isso|deles|dele) /.test(query));
  const points = namedPoints.length ? namedPoints : refersBack ? context.pointIds.flatMap((id) => catalog.get(id) ?? []) : [];
  const protocols = byName.length ? byName : refersBack && context.protocolId ? kb.protocols.filter((p) => p.id === context.protocolId) : [];

  // Que protocolos usam este ponto?
  if (wantsUses && points.length > 0 && !byName.some((p) => flat(p.name).trim() === query.trim())) {
    const users = kb.protocols.filter((p) => points.every((pt) => p.points.some((pp) => pp.point_id === pt.id)))
      .sort((a, b) => Number(b.review_status === 'verified') - Number(a.review_status === 'verified') || a.name.localeCompare(b.name, 'pt-BR'));
    const names = join(points.map((p) => p.name_pt));
    return reply(users.length === 0 ? `Nenhum protocolo do app usa ${names}${points.length > 1 ? ' juntos' : ''}.`
      : `${users.length === 1 ? 'Um protocolo usa' : `${users.length} protocolos usam`} ${points.length > 1 ? 'os pontos' : 'o ponto'} ${names}.${users.length > 6 ? ' Estes são os primeiros:' : ''}`, {
      alert, pointIds: points.map((p) => p.id), protocolIds: users.slice(0, 6).map((p) => p.id), pending: users.slice(0, 6).some((p) => p.review_status !== 'verified'),
      sources: [...points.map(pointSource), ...users.slice(0, 6).map(protocolSource)],
      followUps: [`Onde fica o ponto ${points[0].name_pt}?`], context: { pointIds: points.map((p) => p.id) },
    });
  }

  if (wantsCare && protocols.length === 0) {
    const [point] = points;
    return reply(point
      ? `${point.name_pt} (${point.code}). ${point.precautions} ${point.contraindications}`
      : 'Não aplique sobre ferida, infecção ou dermatite na orelha, e confira alergia a adesivo ou metal. Na gestação, só com avaliação de quem acompanha o pré-natal. Se houver dor, ferida ou reação, retire o material.', {
      alert, pointIds: point ? [point.id] : [], sources: point ? [pointSource(point)] : [], pending: point ? point.review_status !== 'verified' : false,
      followUps: point ? [`Que protocolos usam o ponto ${point.name_pt}?`] : ['Pontos para ansiedade'], context: point ? { pointIds: [point.id] } : context,
    });
  }

  const studies = references.filter((r) => {
    const title = flat(`${r.title} ${r.authors}`);
    return REFERENCE_WORDS.some(([asked, inTitle]) => asked.test(query) && inTitle.test(title))
      || query.trim().split(' ').some((w) => w.length > 3 && !IGNORED.has(w) && title.includes(` ${w} `));
  }).slice(0, 3);

  if (wantsStudies && (studies.length > 0 || (protocols.length === 0 && points.length === 0))) {
    const list = studies.length ? studies : references.slice(0, 3);
    return reply(studies.length
      ? `Encontrei ${studies.length === 1 ? 'uma fonte' : `${studies.length} fontes`} sobre isso. ${studies[0].limitations_notes ? `Um limite a considerar na primeira: ${studies[0].limitations_notes}` : ''}`.trim()
      : 'Não achei um estudo sobre esse assunto na base do app. Estas são as fontes principais.', {
      alert, sources: list.map(referenceSource), followUps: ['Pontos para insônia', 'Onde fica o Shen Men?'],
    });
  }

  // O nome é de um ponto e também de uma condição: a pergunta decide.
  const exactPoint = namedPoints.length > 0 && (wantsPlace || byName.length === 0 || / pontos? (d[oae]s? )?/.test(query) && !/ (para|pra) /.test(query));
  if (protocols.length > 0 && !(exactPoint && namedPoints.length > 0)) {
    const [main, ...others] = protocols;
    const ids = main.points.map((pp) => pp.point_id);
    const labels = main.points.flatMap((pp) => pp.source_terms?.map((t) => t.label) ?? [catalog.get(pp.point_id)?.name_pt ?? '']).filter(Boolean);
    const free = (main.free_terms ?? []).map((t) => t.label);
    const verified = main.review_status === 'verified';
    const care = wantsCare ? ` ${main.precautions} ${main.contraindications}` : '';
    return reply(`${main.name}: ${ids.length === 1 ? 'o ponto é' : 'os pontos são'} ${join([...new Set(labels)])}.${care}${free.length ? ` A fonte também cita ${join(free)}, sem posição fixa na orelha.` : ''}${verified ? '' : ' Este protocolo ainda está em revisão clínica: use para estudo.'}`, {
      alert: alert ?? main.medical_alert ?? undefined, pointIds: ids, protocolId: main.id, protocolIds: others.slice(0, 4).map((p) => p.id), pending: !verified,
      sources: [protocolSource(main), ...studies.map(referenceSource)],
      followUps: [catalog.get(ids[0]) && `Que protocolos usam o ponto ${catalog.get(ids[0])!.name_pt}?`, 'Quais são os cuidados?', others[0] && `Pontos para ${others[0].name}`].filter((x): x is string => Boolean(x)),
      context: { pointIds: ids, protocolId: main.id },
    });
  }

  if (points.length > 0) {
    const shown = points.slice(0, 8);
    const [first] = shown;
    const pending = shown.some((p) => p.review_status !== 'verified');
    return reply(shown.length === 1
      ? `${first.name_pt} (${first.code}). ${first.location_description}${pending ? ' A ficha deste ponto ainda está em revisão clínica.' : ''}`
      : `${join(shown.map((p) => `${p.name_pt} (${p.code})`))}. ${shown.length === 2 ? shown.map((p) => `${p.name_pt}: ${shortPlace(p.location_description)}`).join(' ') : 'Toque em cada um para ver o lugar.'}`, {
      alert, pointIds: shown.map((p) => p.id), pending, sources: shown.map(pointSource),
      followUps: [`Que protocolos usam o ponto ${first.name_pt}?`, `Quais os cuidados com o ponto ${first.name_pt}?`], context: { pointIds: shown.map((p) => p.id) },
    });
  }

  // Última tentativa: a busca da biblioteca, que também olha o objetivo dos protocolos.
  const topic = query.trim().split(' ').filter((w) => w.length > 2 && !IGNORED.has(w)).join(' ');
  const loose = topic ? findProtocols(kb.protocols, catalog, topic).slice(0, 4) : [];
  if (loose.length > 0) {
    return reply('Não achei exatamente isso. Estes protocolos são os mais próximos:', {
      alert, protocolIds: loose.map((p) => p.id), sources: loose.map(protocolSource), pending: loose.some((p) => p.review_status !== 'verified'),
    });
  }
  return reply('Não encontrei isso na base do app. Tente o nome de um ponto, como Rim ou Shen Men, ou de uma condição, como acne ou insônia.', {
    alert, followUps: ['Pontos para insônia', 'Onde fica o Rim?'],
  });
}
