import { AURICULAR_POINTS, INITIAL_PROTOCOLS, SCIENTIFIC_REFERENCES } from '@/data/educationalSeed';
import { runEducationalRagQuery } from '@/services/rag/educationalRag';
import { callName } from '@/services/rag/smallTalk';

const kb = { points: AURICULAR_POINTS, protocols: INITIAL_PROTOCOLS, references: SCIENTIFIC_REFERENCES };
const say = (text: string, turn = 0) => runEducationalRagQuery(text, kb, undefined, { name: 'Dra. Camila', turn });

test.each([
  ['oi', 'Oi, Dra. Camila!'], ['Oii!!', 'Oi, Dra. Camila!'], ['Olá', 'Oi, Dra. Camila!'], ['bom dia', 'Bom dia, Dra. Camila!'], ['Boa noite!', 'Boa noite'],
  ['oi, tudo bem?', 'tudo certo'], ['obrigado', 'De nada'], ['muito obrigada pela ajuda!', 'De nada'], ['vlw', 'De nada'], ['ok, obrigado', 'De nada'],
  ['tchau', 'Até mais'], ['valeu, até mais', 'Até mais'], ['quem é você?', 'não uma pessoa'], ['você é um robô?', 'não uma pessoa'],
  ['o que você faz?', 'onde fica um ponto'], ['ajuda', 'onde fica um ponto'], ['muito bom', 'Que bom'], ['kkkk', 'Boa!'], ['não entendi', 'Desculpe'],
  ['ok', 'Certo'], ['sim', 'qual ponto'], ['não', 'Tudo bem'],
])('"%s" recebe uma resposta de conversa', (text, expected) => {
  const r = say(text);
  expect(r.answer).toContain(expected);
  expect(r.pointIds).toHaveLength(0);
  expect(r.answer).not.toMatch(/[{}]/);
});

test('repetir a mensagem muda a resposta', () => {
  expect(say('oi', 1).answer).not.toBe(say('oi', 2).answer);
  expect(say('obrigado', 1).answer).not.toBe(say('obrigado', 2).answer);
});

test('cumprimento junto da pergunta não atrapalha a resposta', () => {
  const r = say('oi, bom dia! onde fica o rim?');
  expect(r.answer).toMatch(/^Bom dia! Rim \(CO10\)/);
  expect(say('Olá, pontos para acne por favor').protocolId).toBeTruthy();
  expect(say('não consigo dormir').protocolId ?? say('não consigo dormir').protocolIds[0]).toBeTruthy();
});

test('agradecer no meio da conversa não apaga o assunto', () => {
  const first = say('onde fica o rim?');
  const thanks = runEducationalRagQuery('obrigado', kb, first.context);
  expect(runEducationalRagQuery('que protocolos usam ele?', kb, thanks.context).protocolIds.length).toBeGreaterThan(0);
});

test('segurança vem antes da conversa', () => {
  expect(say('oi, estou com dor no peito').alert).toContain('192');
  expect(say('oi, quero morrer').answer).toContain('188');
  expect(say('obrigado, posso parar o remédio?').refused).toBe(true);
});

test('nome usado na conversa', () => {
  expect(callName('Dra. Camila Duarte')).toBe('Dra. Camila');
  expect(callName('Lucas Ferreira (Estudante)')).toBe('Lucas');
  expect(callName(undefined)).toBe('');
});
