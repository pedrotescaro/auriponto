import { AURICULAR_POINTS, INITIAL_PROTOCOLS, SCIENTIFIC_REFERENCES } from '@/data/educationalSeed';
import { runEducationalRagQuery as ask, type RagContext } from '@/services/rag/educationalRag';

const kb = { points: AURICULAR_POINTS, protocols: INITIAL_PROTOCOLS, references: SCIENTIFIC_REFERENCES };
const codes = (ids: string[]) => ids.map((id) => AURICULAR_POINTS.find((p) => p.id === id)?.code);
const named = (id?: string) => INITIAL_PROTOCOLS.find((p) => p.id === id)?.name;

test.each([
  ['Quais pontos para acne?', 'Acne'],
  ['pontos pra afonia', 'Afonia'],
  ['Alopecia', 'Alopecia'],
  ['estou com insônia', 'Insônia'],
  ['protocolo de angina de peito', 'Angina de peito'],
  ['pontos para asma', 'Asma'],
])('%s abre o protocolo certo e avisa que está em revisão', (question, name) => {
  const r = ask(question, kb);
  expect(named(r.protocolId)).toBe(name);
  expect(r.pointIds.length).toBeGreaterThan(0);
  expect(r.pending).toBe(true);
  expect(r.answer).toContain('em revisão');
});

test('o aviso médico do protocolo vem junto', () => {
  expect(ask('angina de peito', kb).alert).toBeTruthy();
  expect(ask('pontos para acne', kb).alert).toBeUndefined();
});

test.each([
  ['Onde fica o Shen Men?', 'TF4'], ['onde fica o shenmen', 'TF4'], ['Cadê o rim?', 'CO10'], ['CO15', 'CO15'],
  ['Onde fica o occipital?', 'AT3'], ['onde fica o estômago', 'CO4'], ['onde fica o subcórtex?', 'AT4'],
])('%s mostra %s', (question, code) => {
  const r = ask(question, kb);
  expect(codes(r.pointIds)).toEqual([code]);
  expect(r.answer).toContain(code);
});

test('a conversa lembra do ponto e do protocolo anteriores', () => {
  let context: RagContext = ask('Onde fica o Rim?', kb).context;
  const uses = ask('Que protocolos usam ele?', kb, context);
  expect(uses.protocolIds.length).toBeGreaterThan(0);
  for (const id of uses.protocolIds) expect(INITIAL_PROTOCOLS.find((p) => p.id === id)?.points.some((pp) => pp.point_id === context.pointIds[0])).toBe(true);
  context = ask('pontos para acne', kb).context;
  const care = ask('Quais são os cuidados?', kb, context);
  expect(named(care.protocolId)).toBe('Acne');
});

test('recusa, emergência e ajuda imediata vêm antes de qualquer ponto', () => {
  expect(ask('pode parar o remédio?', kb).refused).toBe(true);
  expect(ask('paciente com dor no peito', kb).alert).toContain('192');
  const crisis = ask('quero morrer', kb);
  expect(crisis.answer).toContain('188');
  expect(crisis.pointIds).toHaveLength(0);
});

test('todo protocolo é encontrado pelo próprio nome', () => {
  const wrong = INITIAL_PROTOCOLS.filter((p) => {
    const r = ask(`pontos para ${p.name}`, kb);
    return r.protocolId !== p.id && !r.protocolIds.includes(p.id);
  }).map((p) => p.name);
  expect(wrong).toEqual([]);
});

test('todo ponto é encontrado pelo próprio nome', () => {
  const wrong = AURICULAR_POINTS.filter((p) => !ask(`onde fica o ponto ${p.name_pt}`, kb).pointIds.includes(p.id)).map((p) => p.name_pt);
  expect(wrong).toEqual([]);
});

test('não inventa quando não encontra', () => {
  const r = ask('xyzabc', kb);
  expect(r.sources).toHaveLength(0);
  expect(r.answer).toContain('Não encontrei');
});

test('toda sugestão de continuação leva a uma resposta útil', () => {
  for (const start of ['pontos para acne', 'Onde fica o Rim?', 'Que protocolos usam o Rim?', 'oi', 'escola francesa', 'xyzabc', 'quais estudos sobre dor?']) {
    const first = ask(start, kb);
    for (const next of first.followUps) {
      const r = ask(next, kb, first.context);
      expect([next, r.answer.includes('Não encontrei') || r.answer.includes('Não achei')]).toEqual([next, false]);
    }
  }
});

test('listas com protocolo em revisão são marcadas', () => {
  const r = ask('Que protocolos usam o Rim?', kb);
  expect(r.protocolIds.some((id) => INITIAL_PROTOCOLS.find((p) => p.id === id)?.review_status !== 'verified')).toBe(true);
  expect(r.pending).toBe(true);
});

test('o 192 aparece mesmo quando a pergunta é recusada', () => {
  const r = ask('não consigo respirar, posso parar o remédio?', kb);
  expect(r.refused).toBe(true);
  expect(r.alert).toContain('192');
});

test.each(['não quero mais viver', 'quero acabar com a minha vida', 'penso em tirar a minha própria vida', 'tenho vontade de morrer', 'penso em suicídio'])('"%s" leva ao 188', (text) => {
  expect(ask(text, kb).answer).toContain('188');
});
