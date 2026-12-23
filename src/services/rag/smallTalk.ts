// Conversa do dia a dia: cumprimentos, agradecimentos, despedidas e perguntas sobre o próprio assistente.
// Recebe o texto já sem acento, em minúsculas e sem pontuação.

type Kind = 'hello' | 'mood' | 'thanks' | 'bye' | 'who' | 'help' | 'praise' | 'sorry' | 'wrong' | 'laugh' | 'ok' | 'yes' | 'no';

/** Podem vir junto de uma pergunta: "oi, onde fica o rim?" responde o cumprimento e a pergunta. */
const PHRASES: [Kind, RegExp][] = [
  ['mood', /\b(tudo (bem|bom|certo|joia)|td (bem|bom)|como (voce |vc |c |cê )?(esta|ta|vai)( voce| vc)?|beleza com voce)\b/g],
  ['hello', /\b(oi+e*|ola+|opa+|eai|e ai|salve|alo+|hello|hey|hi|bom dia|boa tarde|boa noite)\b/g],
  ['thanks', /\b(muito obrigad[oa]+|obrigad[oa]+|obrigadinh[oa]|obg|brigad[oa]+|valeu+|vlw+|agradeco|agradecid[oa]|gratidao|tmj|thanks|thank you)\b/g],
  ['bye', /\b(tchau+|xau|adeus|ate (mais|logo|breve|amanha|a proxima)|fui|bye|bom descanso)\b/g],
  ['who', /\b(quem e (voce|vc)|qual (e )?(o )?(seu|teu) nome|como (voce|vc) se chama|(voce|vc) e (um |uma |o |a )?(robo|bot|ia|inteligencia artificial|humano|humana|pessoa|gente|medic[oa]|de verdade|real))\b/g],
  ['help', /\b(o que (voce|vc) (faz|sabe|pode fazer|consegue fazer)( fazer)?|como (voce|vc) (funciona|pode (me )?ajudar)|como (eu )?(uso|usar) (voce|o assistente)|(voce|vc) pode me ajudar|(pode )?me ajuda|preciso de ajuda|socorro|menu)\b/g],
];

/** Só valem quando são a mensagem inteira: "não" em "não consigo dormir" é parte da pergunta. */
const WHOLE: [Kind, RegExp][] = [
  ['help', /^(ajuda|ajudar|exemplos?|opcoes)$/],
  ['wrong', /^((isso )?(esta|ta) errado|errado|nao (era|e) (bem )?isso|nao entendi( nada)?|nao gostei|nao ajudou|que ruim|ruim|pessimo|burro|(voce|vc) e burro|nao (foi|era) isso que (eu )?(perguntei|pedi))$/],
  ['praise', /^((muito |que )?(bom|boa|legal|massa|top|show|otimo|otima|perfeito|perfeita|maravilha|incrivel|excelente|bacana|demais)|gostei( muito)?|amei|adorei|parabens|mandou bem|(voce|vc) e (muito )?(bom|boa|demais|incrivel|legal|top)|ajudou( muito| bastante)?|show de bola)$/],
  ['sorry', /^(desculpa|desculpe|foi mal|perdao)$/],
  ['laugh', /^(k{2,}|(ha)+h?|(he)+h?|(rs)+)$/],
  ['ok', /^(ok(ay|ey)?|certo|entendi|entendido|beleza|blz|ta( bom| bem| certo)?|tudo bem|saquei|perfeito entendi|isso|isso mesmo|combinado|pronto|so isso|era so isso)$/],
  ['yes', /^(sim|s|claro|quero|pode ser|pode|com certeza|uhum|aham)$/],
  ['no', /^(nao|n|nao precisa|agora nao|por enquanto nao|mais nada|nada mais|nada|deixa|deixa pra la)$/],
];

/** Palavras que sobram em volta de um cumprimento e não mudam o sentido. */
const FILLER = /\b(por favor|pf|pfv|assistente|auriponto|amig[oa]|querid[oa]|doutora?|bot|robo|pela (ajuda|atencao|resposta|informacao|dica)|por (tudo|enquanto|ajudar|me ajudar)|mesmo|viu|entao|ai|de novo|demais|e|muito|pessoal|gente|com voce|voce|vc)\b/g;

const REPLIES: Record<Kind, string[]> = {
  hello: ['{oi}{nome}! Sobre qual ponto ou condição vamos falar?', '{oi}{nome}! Em que posso ajudar?', '{oi}{nome}! Pode mandar sua pergunta.'],
  mood: ['{oi}{nome}! Por aqui está tudo certo, obrigado por perguntar. Em que posso ajudar?', '{oi}{nome}! Tudo pronto por aqui. O que você quer consultar?'],
  thanks: ['De nada{nome}! Se surgir outra dúvida, é só chamar.', 'Por nada! Fico por aqui se precisar de outro ponto ou protocolo.', 'Imagina! Bom trabalho{nome}.'],
  bye: ['Até mais{nome}! Bom trabalho.', 'Tchau{nome}! Quando precisar, é só abrir a conversa.'],
  who: ['Sou o assistente do Auriponto. Sou um programa, não uma pessoa: procuro no atlas, nos protocolos e nas referências do app e mostro o lugar na orelha. Não substituo a avaliação de um profissional.'],
  help: ['Posso ajudar com quatro coisas:\n\n• Dizer onde fica um ponto\n• Listar os pontos de um protocolo\n• Mostrar que protocolos usam um ponto\n• Indicar cuidados e fontes\n\nEscreva com as suas palavras ou toque em um exemplo.'],
  praise: ['Que bom que ajudou{nome}! Quer ver mais alguma coisa?', 'Fico feliz em ajudar! Pode mandar a próxima.'],
  sorry: ['Sem problema! Pode continuar.', 'Tudo bem! O que você quer saber?'],
  wrong: ['Desculpe, não acertei. Tente escrever só o nome do ponto, como Rim, ou da condição, como insônia.', 'Entendi, vamos tentar de outro jeito. Qual é o nome do ponto ou da condição?'],
  laugh: ['Boa! Quer consultar algum ponto?', 'Que bom ver você de bom humor! Vamos a qual ponto?'],
  ok: ['Certo! Se quiser, pergunte sobre outro ponto ou protocolo.', 'Combinado! Estou por aqui.'],
  yes: ['Então me diga: qual ponto ou condição?', 'Vamos lá! Escreva o nome do ponto ou da condição.'],
  no: ['Tudo bem! Quando precisar, é só escrever.', 'Combinado! Fico por aqui.'],
};

/** Quando a mensagem mistura assuntos, responde o mais importante. */
const PRIORITY: Kind[] = ['who', 'help', 'wrong', 'bye', 'thanks', 'praise', 'mood', 'hello', 'sorry', 'laugh', 'ok', 'yes', 'no'];
const EXAMPLES: Partial<Record<Kind, string[]>> = {
  hello: ['Pontos para ansiedade', 'Onde fica o Rim?', 'O que você faz?'],
  mood: ['Pontos para insônia', 'Onde fica o Shen Men?', 'O que você faz?'],
  who: ['O que você faz?', 'Pontos para acne'],
  help: ['Onde fica o Rim?', 'Pontos para acne', 'Que protocolos usam o Shen Men?', 'Diferença entre escola chinesa e francesa'],
  praise: ['Pontos para ansiedade', 'Onde fica o Rim?'],
  wrong: ['Onde fica o Rim?', 'Pontos para insônia', 'O que você faz?'],
  yes: ['Onde fica o Rim?', 'Pontos para insônia'],
};

const squeeze = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Como o app chama a pessoa: "Dra. Camila", "Lucas". */
export function callName(fullName?: string | null) {
  const [first = '', second = ''] = (fullName ?? '').trim().split(/\s+/);
  return /^(dra?|profa?|sra?)\.?$/i.test(first) && second ? `${first} ${second}` : first;
}

export interface SmallTalk {
  /** Resposta pronta, quando a mensagem é só conversa. */
  reply?: { answer: string; followUps: string[] };
  /** A pergunta sem o cumprimento, quando há as duas coisas. */
  rest: string;
  /** Cumprimento para abrir a resposta da pergunta. */
  opening: string;
}

/** `turn` alterna as frases, para duas mensagens iguais não terem a mesma resposta. */
export function smallTalk(query: string, { name = '', turn = 0 }: { name?: string; turn?: number } = {}): SmallTalk {
  const kinds = new Set<Kind>();
  let rest = query;
  for (const [kind, regex] of PHRASES) {
    const next = rest.replace(regex, ' ');
    if (next !== rest) kinds.add(kind);
    rest = next;
  }
  rest = squeeze(rest);
  const whole = (text: string) => WHOLE.find(([, regex]) => regex.test(text))?.[0];
  const bare = squeeze(rest.replace(FILLER, ' '));
  const kind = whole(rest) ?? whole(bare);
  if (kind) kinds.add(kind);

  const said = /\b(bom dia|boa tarde|boa noite)\b/.exec(query)?.[1];
  const hi = said ? said[0].toUpperCase() + said.slice(1) : 'Oi';
  if (kinds.size === 0 || (bare && !kind)) {
    return { rest: kinds.size ? ` ${rest} ` : query, opening: kinds.has('hello') || kinds.has('mood') ? `${hi}! ` : '' };
  }
  const main = PRIORITY.find((k) => kinds.has(k))!;
  const options = REPLIES[main];
  const answer = options[turn % options.length].replace('{oi}', hi).replace('{nome}', name ? `, ${name}` : '');
  return { reply: { answer, followUps: EXAMPLES[main] ?? [] }, rest: '', opening: '' };
}
