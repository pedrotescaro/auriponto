// GB/T 13734-2008, "Nomenclatura e localização dos pontos auriculares".
// Paráfrase em português da seção 4 (pontos) e do Anexo C (divisão das zonas),
// conferida no texto original. Não é tradução oficial.

type NormEntry = readonly [section: string, han: string, pinyin: string, location: string];

export const GB_NORM: Record<string, NormEntry> = {
  HX1: ['4.1.1', '耳中', 'ěrzhōng', 'Na raiz do hélix, a crista que divide a concha. Zona 1 do hélix.'],
  HX2: ['4.1.2', '直肠', 'zhícháng', 'No hélix, logo à frente e acima da incisura da raiz. Zona 2 do hélix.'],
  HX3: ['4.1.3', '尿道', 'niàodào', 'No hélix, acima da área do reto (HX2). Zona 3 do hélix.'],
  HX4: ['4.1.4', '外生殖器', 'wàishēngzhíqì', 'No hélix, à frente do ramo inferior do anti-hélix. Zona 4 do hélix.'],
  HX5: ['4.1.5', '肛门', 'gāngmén', 'No hélix, à frente da fossa triangular. Zona 5 do hélix.'],
  HX6: ['4.1.6', '耳尖前', 'ěrjiānqián', 'À frente da ponta que se forma no alto da orelha quando ela é dobrada para a frente. Zona 6 do hélix.'],
  'HX6,7i': ['4.1.7', '耳尖', 'ěrjiān', 'Na ponta que se forma no alto da orelha quando ela é dobrada para a frente. Limite entre as zonas 6 e 7 do hélix.'],
  HX7: ['4.1.8', '耳尖后', 'ěrjiānhòu', 'Atrás da ponta que se forma no alto da orelha quando ela é dobrada para a frente. Zona 7 do hélix.'],
  HX8: ['4.1.9', '结节', 'jiéjié', 'No tubérculo auricular. Zona 8 do hélix.'],
  HX9: ['4.1.10', '轮1', 'lúnyī', 'No hélix, logo abaixo do tubérculo auricular. Zona 9 do hélix.'],
  HX10: ['4.1.11', '轮2', 'lúnèr', 'No hélix, abaixo da área Hélix 1 (HX9). Zona 10 do hélix.'],
  HX11: ['4.1.12', '轮3', 'lúnsān', 'No hélix, abaixo da área Hélix 2 (HX10). Zona 11 do hélix.'],
  HX12: ['4.1.13', '轮4', 'lúnsì', 'No hélix, abaixo da área Hélix 3 (HX11). Zona 12 do hélix.'],

  SF1: ['4.2.1', '指', 'zhǐ', 'No topo da escafa. Zona 1 da escafa.'],
  SF2: ['4.2.2', '腕', 'wàn', 'Na escafa, abaixo da área dos dedos (SF1). Zona 2 da escafa.'],
  'SF1,2i': ['4.2.3', '风溪', 'fēngxī', 'À frente do tubérculo auricular, entre as áreas dos dedos e do punho. Limite entre as zonas 1 e 2 da escafa.'],
  SF3: ['4.2.4', '肘', 'zhǒu', 'Na escafa, abaixo da área do punho (SF2). Zona 3 da escafa.'],
  'SF4,5': ['4.2.5', '肩', 'jiān', 'Na escafa, abaixo da área do cotovelo (SF3). Ocupa as zonas 4 e 5 da escafa.'],
  SF6: ['4.2.6', '锁骨', 'suǒgǔ', 'Na escafa, abaixo da área do ombro (SF4,5). Zona 6 da escafa.'],

  AH1: ['4.3.1', '跟', 'gēn', 'Na parte anterior e superior do ramo superior do anti-hélix. Zona 1 do anti-hélix.'],
  AH2: ['4.3.2', '趾', 'zhǐ', 'Na parte posterior e superior do ramo superior do anti-hélix, abaixo do ápice da orelha. Zona 2 do anti-hélix.'],
  AH3: ['4.3.3', '踝', 'huái', 'No ramo superior do anti-hélix, abaixo das áreas do calcanhar e dos dedos do pé. Zona 3 do anti-hélix.'],
  AH4: ['4.3.4', '膝', 'xī', 'No terço médio do ramo superior do anti-hélix. Zona 4 do anti-hélix.'],
  AH5: ['4.3.5', '髋', 'kuān', 'No terço inferior do ramo superior do anti-hélix. Zona 5 do anti-hélix.'],
  AH6: ['4.3.6', '坐骨神经', 'zuògǔshénjīng', 'Nos dois terços anteriores do ramo inferior do anti-hélix. Zona 6 do anti-hélix.'],
  AH6a: ['4.3.7', '交感', 'jiāogǎn', 'Onde a ponta anterior do ramo inferior do anti-hélix encontra a borda interna do hélix. Extremo anterior da zona 6 do anti-hélix, coberto pela dobra.'],
  AH7: ['4.3.8', '臀', 'tún', 'No terço posterior do ramo inferior do anti-hélix. Zona 7 do anti-hélix.'],
  AH8: ['4.3.9', '腹', 'fù', 'Na faixa anterior do corpo do anti-hélix, nos dois quintos superiores. Zona 8 do anti-hélix.'],
  AH9: ['4.3.10', '腰骶椎', 'yāodǐzhuī', 'No corpo do anti-hélix, atrás da área do abdome (AH8). Zona 9 do anti-hélix.'],
  AH10: ['4.3.11', '胸', 'xiōng', 'Na faixa anterior do corpo do anti-hélix, nos dois quintos médios. Zona 10 do anti-hélix.'],
  AH11: ['4.3.12', '胸椎', 'xiōngzhuī', 'No corpo do anti-hélix, atrás da área do tórax (AH10). Zona 11 do anti-hélix.'],
  AH12: ['4.3.13', '颈', 'jǐng', 'Na faixa anterior do corpo do anti-hélix, no quinto inferior. Zona 12 do anti-hélix.'],
  AH13: ['4.3.14', '颈椎', 'jǐngzhuī', 'No corpo do anti-hélix, atrás da área do pescoço (AH12). Zona 13 do anti-hélix.'],

  TF1: ['4.4.1', '角窝上', 'jiǎowōshàng', 'Na parte superior do terço anterior da fossa triangular. Zona 1 da fossa triangular.'],
  TF2: ['4.4.2', '内生殖器', 'nèishēngzhíqì', 'Na parte inferior do terço anterior da fossa triangular. Zona 2 da fossa triangular.'],
  TF3: ['4.4.3', '角窝中', 'jiǎowōzhōng', 'No terço médio da fossa triangular. Zona 3 da fossa triangular.'],
  TF4: ['4.4.4', '神门', 'shénmén', 'Na parte superior do terço posterior da fossa triangular. Zona 4 da fossa triangular.'],
  TF5: ['4.4.5', '盆腔', 'pénqiāng', 'Na parte inferior do terço posterior da fossa triangular. Zona 5 da fossa triangular.'],

  TG1: ['4.5.1', '上屏', 'shàngpíng', 'Na metade superior da face externa do trago. Zona 1 do trago.'],
  TG2: ['4.5.2', '下屏', 'xiàpíng', 'Na metade inferior da face externa do trago. Zona 2 do trago.'],
  TG1u: ['4.5.3', '外耳', 'wàiěr', 'À frente da incisura supratrágica, junto ao hélix. Borda superior da zona 1 do trago.'],
  TG1p: ['4.5.4', '屏尖', 'píngjiān', 'Na ponta superior da borda livre do trago. Borda posterior da zona 1 do trago.'],
  'TG1,2i': ['4.5.5', '外鼻', 'wàibí', 'No meio da face externa do trago, entre as zonas 1 e 2.'],
  TG2p: ['4.5.6', '肾上腺', 'shènshàngxiàn', 'Na ponta inferior da borda livre do trago. Borda posterior da zona 2 do trago.'],
  TG3: ['4.5.7', '咽喉', 'yānhóu', 'Na metade superior da face interna do trago. Zona 3 do trago, projetada no desenho.'],
  TG4: ['4.5.8', '内鼻', 'nèibí', 'Na metade inferior da face interna do trago. Zona 4 do trago, projetada no desenho.'],
  TG2l: ['4.5.9', '屏间前', 'píngjiānqián', 'Na parte mais baixa do trago, à frente da incisura intertrágica. Borda inferior da zona 2 do trago.'],

  AT1: ['4.6.1', '额', 'é', 'Na parte anterior da face externa do antítrago. Zona 1 do antítrago.'],
  AT1l: ['4.6.2', '屏间后', 'píngjiānhòu', 'Na parte anterior e inferior do antítrago, atrás da incisura intertrágica. Borda inferior da zona 1 do antítrago.'],
  AT2: ['4.6.3', '颞', 'niè', 'No meio da face externa do antítrago. Zona 2 do antítrago.'],
  AT3: ['4.6.4', '枕', 'zhěn', 'Na parte posterior da face externa do antítrago. Zona 3 do antítrago.'],
  AT4: ['4.6.5', '皮质下', 'pízhìxià', 'Na face interna do antítrago, voltada para a concha. Zona 4 do antítrago, projetada no desenho.'],
  'AT1,2,4i': ['4.6.6', '对屏尖', 'duìpíngjiān', 'Na ponta da borda livre do antítrago. Encontro das zonas 1, 2 e 4.'],
  'AT2,3,4i': ['4.6.7', '缘中', 'yuánzhōng', 'Na borda livre do antítrago, a meio caminho entre a ponta e a incisura do anti-hélix. Encontro das zonas 2, 3 e 4.'],
  'AT3,4i': ['4.6.8', '脑干', 'nǎogàn', 'Na incisura entre o anti-hélix e o antítrago, entre as zonas 3 e 4.'],

  CO1: ['4.7.1', '口', 'kǒu', 'Abaixo da raiz do hélix, no terço anterior. Zona 1 da concha.'],
  CO2: ['4.7.2', '食道', 'shídào', 'Abaixo da raiz do hélix, no terço médio. Zona 2 da concha.'],
  CO3: ['4.7.3', '贲门', 'bēnmén', 'Abaixo da raiz do hélix, no terço posterior. Zona 3 da concha.'],
  CO4: ['4.7.4', '胃', 'wèi', 'Onde a raiz do hélix desaparece na concha. Zona 4 da concha.'],
  CO5: ['4.7.5', '十二指肠', 'shíèrzhǐcháng', 'Acima da raiz do hélix, no terço posterior da faixa até a linha AB. Zona 5 da concha.'],
  CO6: ['4.7.6', '小肠', 'xiǎocháng', 'Acima da raiz do hélix, no terço médio da faixa até a linha AB. Zona 6 da concha.'],
  CO7: ['4.7.7', '大肠', 'dàcháng', 'Acima da raiz do hélix, no terço anterior da faixa até a linha AB. Zona 7 da concha.'],
  'CO6,7i': ['4.7.8', '阑尾', 'lánwěi', 'Entre as áreas do intestino delgado e do intestino grosso. Limite entre as zonas 6 e 7 da concha.'],
  CO8: ['4.7.9', '艇角', 'tǐngjiǎo', 'Abaixo do ramo inferior do anti-hélix, na parte anterior. Zona 8 da concha.'],
  CO9: ['4.7.10', '膀胱', 'pángguāng', 'Abaixo do ramo inferior do anti-hélix, na parte média. Zona 9 da concha.'],
  CO10: ['4.7.11', '肾', 'shèn', 'Abaixo do ramo inferior do anti-hélix, na parte posterior. Zona 10 da concha.'],
  'CO9,10i': ['4.7.12', '输尿管', 'shūniàoguǎn', 'Entre as áreas do rim e da bexiga. Limite entre as zonas 9 e 10 da concha.'],
  CO11: ['4.7.13', '胰胆', 'yídǎn', 'Na parte posterior e superior da cimba da concha. Zona 11 da concha.'],
  CO12: ['4.7.14', '肝', 'gān', 'Na parte posterior e inferior da cimba da concha. Zona 12 da concha.'],
  'CO6,10i': ['4.7.15', '艇中', 'tǐngzhōng', 'Entre as áreas do intestino delgado e do rim. Limite entre as zonas 6 e 10 da concha.'],
  CO13: ['4.7.16', '脾', 'pí', 'Abaixo da linha BD, na parte posterior e superior da cava da concha. Zona 13 da concha.'],
  CO15: ['4.7.17', '心', 'xīn', 'Na depressão do centro da cava da concha. Zona 15 da concha.'],
  CO16: ['4.7.18', '气管', 'qìguǎn', 'Entre a área do coração e a abertura do conduto auditivo. Zona 16 da concha.'],
  CO14: ['4.7.19', '肺', 'fèi', 'Ao redor das áreas do coração e da traqueia. Zona 14 da concha.'],
  CO17: ['4.7.20', '三焦', 'sānjiāo', 'Atrás e abaixo da abertura do conduto auditivo, entre as áreas do pulmão e do endócrino. Zona 17 da concha.'],
  CO18: ['4.7.21', '内分泌', 'nèifēnmì', 'Dentro da incisura intertrágica, na parte mais baixa da cava da concha. Zona 18 da concha.'],

  LO1: ['4.8.1', '牙', 'yá', 'Na face anterior do lóbulo, parte superior e anterior. Zona 1 do lóbulo.'],
  LO2: ['4.8.2', '舌', 'shé', 'Na face anterior do lóbulo, no meio da parte superior. Zona 2 do lóbulo.'],
  LO3: ['4.8.3', '颌', 'hé', 'Na face anterior do lóbulo, parte superior e posterior. Zona 3 do lóbulo.'],
  LO4: ['4.8.4', '垂前', 'chuíqián', 'Na face anterior do lóbulo, no meio da parte anterior. Zona 4 do lóbulo.'],
  LO5: ['4.8.5', '眼', 'yǎn', 'No centro da face anterior do lóbulo. Zona 5 do lóbulo.'],
  LO6: ['4.8.6', '内耳', 'nèiěr', 'Na face anterior do lóbulo, no meio da parte posterior. Zona 6 do lóbulo.'],
  'LO5,6i': ['4.8.7', '面颊', 'miànjiá', 'Na face anterior do lóbulo, entre as áreas do olho e da orelha interna. Limite entre as zonas 5 e 6 do lóbulo.'],
  'LO7,8,9': ['4.8.8', '扁桃体', 'biǎntáotǐ', 'Na parte inferior da face anterior do lóbulo. Ocupa as zonas 7, 8 e 9 do lóbulo.'],

  P1: ['4.9.1', '耳背心', 'ěrbèixīn', 'Na parte superior da face posterior. Zona 1 da face posterior.'],
  P2: ['4.9.2', '耳背肺', 'ěrbèifèi', 'No meio da face posterior, do lado da raiz da orelha. Zona 2 da face posterior.'],
  P3: ['4.9.3', '耳背脾', 'ěrbèipí', 'No centro da face posterior. Zona 3 da face posterior.'],
  P4: ['4.9.4', '耳背肝', 'ěrbèigān', 'No meio da face posterior, do lado da borda livre. Zona 4 da face posterior.'],
  P5: ['4.9.5', '耳背肾', 'ěrbèishèn', 'Na parte inferior da face posterior. Zona 5 da face posterior.'],
  Ps: ['4.9.6', '耳背沟', 'ěrbèigōu', 'No sulco posterior que corresponde ao anti-hélix e aos seus ramos superior e inferior.'],

  R1: ['4.10.1', '上耳根', 'shàngěrgēn', 'No ponto mais alto da inserção da orelha na cabeça.'],
  R2: ['4.10.2', '耳迷根', 'ěrmígēn', 'Na raiz da orelha, no sulco que corresponde à raiz do hélix.'],
  R3: ['4.10.3', '下耳根', 'xiàěrgēn', 'No ponto mais baixo da inserção da orelha na cabeça.'],
};

// Como o Anexo C divide cada zona. Junções usam a regra das zonas vizinhas.
const LO_GRID = 'Duas linhas paralelas e duas perpendiculares, todas equidistantes, dividem o lóbulo em nove partes.';
const BACK = 'Duas horizontais passam pelos pontos posteriores da bifurcação do anti-hélix e da incisura entre anti-hélix e antítrago.';
const ZONE_RULES: Record<string, string> = {
  HX1: 'A raiz do hélix inteira forma a zona 1.',
  HX2: 'Da incisura da raiz até a borda superior do ramo inferior do anti-hélix, o hélix tem três partes iguais. HX2 é a de baixo.',
  HX3: 'Da incisura da raiz até a borda superior do ramo inferior do anti-hélix, o hélix tem três partes iguais. HX3 é a do meio.',
  HX4: 'Da incisura da raiz até a borda superior do ramo inferior do anti-hélix, o hélix tem três partes iguais. HX4 é a de cima.',
  HX5: 'Vai da borda superior do ramo inferior até a borda anterior do ramo superior do anti-hélix.',
  HX6: 'Vai da borda anterior do ramo superior do anti-hélix até o ápice da orelha.',
  HX7: 'Vai do ápice da orelha até a borda superior do tubérculo auricular.',
  HX8: 'Vai da borda superior à borda inferior do tubérculo auricular.',
  ...Object.fromEntries(['primeira', 'segunda', 'terceira', 'quarta'].map((n, i) => [`HX${9 + i}`,
    `Do tubérculo até a incisura entre hélix e lóbulo há quatro partes iguais. HX${9 + i} é a ${n}, de cima para baixo.`])),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`SF${n}`,
    `A escafa tem seis partes iguais, numeradas de cima para baixo. SF${n} é a parte ${n}.`])),
  AH1: 'O terço superior do ramo superior é dividido ao meio. Na metade de cima, AH1 é a parte anterior.',
  AH2: 'O terço superior do ramo superior é dividido ao meio. Na metade de cima, AH2 é a parte posterior.',
  AH3: 'O terço superior do ramo superior é dividido ao meio. AH3 é a metade de baixo.',
  AH4: 'O ramo superior tem três partes iguais. AH4 é a do meio.',
  AH5: 'O ramo superior tem três partes iguais. AH5 é a de baixo.',
  AH6: 'O ramo inferior tem três partes iguais. AH6 reúne a anterior e a média.',
  AH7: 'O ramo inferior tem três partes iguais. AH7 é a posterior.',
  ...Object.fromEntries(([[8, 'os dois quintos superiores'], [10, 'os dois quintos médios'], [12, 'o quinto inferior']] as const).flatMap(([n, part]) => [
    [`AH${n}`, `O corpo do anti-hélix tem cinco partes de altura e se divide em 1/4 anterior e 3/4 posteriores. AH${n} ocupa ${part}, na faixa anterior.`],
    [`AH${n + 1}`, `O corpo do anti-hélix tem cinco partes de altura e se divide em 1/4 anterior e 3/4 posteriores. AH${n + 1} ocupa ${part}, na faixa posterior.`],
  ])),
  TF1: 'A fossa tem três partes iguais. No terço anterior, TF1 é o terço de cima.',
  TF2: 'A fossa tem três partes iguais. No terço anterior, TF2 reúne os dois terços de baixo.',
  TF3: 'A fossa tem três partes iguais. TF3 é a do meio.',
  TF4: 'A fossa tem três partes iguais. No terço posterior, TF4 é a metade de cima.',
  TF5: 'A fossa tem três partes iguais. No terço posterior, TF5 é a metade de baixo.',
  TG1: 'A face externa do trago é dividida ao meio. TG1 é a metade de cima.',
  TG2: 'A face externa do trago é dividida ao meio. TG2 é a metade de baixo.',
  TG3: 'A face interna do trago é dividida ao meio. TG3 é a metade de cima.',
  TG4: 'A face interna do trago é dividida ao meio. TG4 é a metade de baixo.',
  AT1: 'Duas verticais descem da ponta do antítrago e do meio da linha entre a ponta e a incisura do anti-hélix. AT1 é a parte anterior.',
  AT2: 'Duas verticais descem da ponta do antítrago e do meio da linha entre a ponta e a incisura do anti-hélix. AT2 fica entre elas.',
  AT3: 'Duas verticais descem da ponta do antítrago e do meio da linha entre a ponta e a incisura do anti-hélix. AT3 é a parte posterior.',
  AT4: 'Toda a face interna do antítrago forma a zona 4.',
  CO1: 'Entre a linha BC e a borda inferior da raiz do hélix há três partes iguais. CO1 é a anterior.',
  CO2: 'Entre a linha BC e a borda inferior da raiz do hélix há três partes iguais. CO2 é a do meio.',
  CO3: 'Entre a linha BC e a borda inferior da raiz do hélix há três partes iguais. CO3 é a posterior.',
  CO4: 'Fica à frente da linha ABC, no fim da raiz do hélix.',
  CO5: 'Entre a linha AB e a borda superior da raiz do hélix há três partes iguais. CO5 é a posterior.',
  CO6: 'Entre a linha AB e a borda superior da raiz do hélix há três partes iguais. CO6 é a do meio.',
  CO7: 'Entre a linha AB e a borda superior da raiz do hélix há três partes iguais. CO7 é a anterior.',
  CO8: 'Uma linha une o ponto A à divisa entre os terços anterior e médio do ramo inferior. CO8 fica à frente dela.',
  CO9: 'Atrás de CO8, a faixa entre a linha AB e o ramo inferior é dividida ao meio. CO9 é a parte anterior.',
  CO10: 'Atrás de CO8, a faixa entre a linha AB e o ramo inferior é dividida ao meio. CO10 é a parte posterior.',
  CO11: 'O trecho da cimba entre CO10 e a linha BD é dividido ao meio. CO11 é a parte de cima.',
  CO12: 'O trecho da cimba entre CO10 e a linha BD é dividido ao meio. CO12 é a parte de baixo.',
  CO13: 'Uma linha une a incisura do anti-hélix ao ponto B. CO13 fica atrás dela e abaixo da linha BD.',
  CO14: 'É a área ao redor das zonas 15 e 16.',
  CO15: 'Círculo no centro da cava. O raio é metade da distância entre o centro e a linha BC.',
  CO16: 'Duas tangentes saem do alto e da base de CO15 até o conduto auditivo. CO16 fica entre elas.',
  CO17: 'Abaixo da linha que une o ponto mais baixo do conduto ao meio da borda do antítrago, a cava é dividida ao meio. CO17 é a parte de cima.',
  CO18: 'Abaixo da linha que une o ponto mais baixo do conduto ao meio da borda do antítrago, a cava é dividida ao meio. CO18 é a parte de baixo.',
  LO1: LO_GRID, LO2: LO_GRID, LO3: LO_GRID, LO4: LO_GRID, LO5: LO_GRID, LO6: LO_GRID, LO7: LO_GRID, LO8: LO_GRID, LO9: LO_GRID,
  P1: `${BACK} P1 fica acima da primeira.`,
  P2: `${BACK} Entre elas há três partes iguais. P2 é a interna.`,
  P3: `${BACK} Entre elas há três partes iguais. P3 é a do meio.`,
  P4: `${BACK} Entre elas há três partes iguais. P4 é a externa.`,
  P5: `${BACK} P5 fica abaixo da segunda.`,
};

const ANNEX: Record<string, string> = {
  HX: 'C.3.1', SF: 'C.3.2', AH: 'C.3.3', TF: 'C.3.4', TG: 'C.3.5', AT: 'C.3.6', CO: 'C.3.7', LO: 'C.3.8', P: 'C.3.9',
};

const page = (section: string) => {
  const [, group, item] = section.split('.').map(Number);
  const order = group * 100 + item;
  return order <= 111 ? 5 : order <= 312 ? 6 : order <= 604 ? 7 : order <= 717 ? 8 : 9;
};

/** Zonas citadas no código. CO6,7i vira CO6 e CO7. */
export function zonesInCode(code: string): string[] {
  const match = /^([A-Z]+)([\d,]+)/.exec(code);
  return match ? match[2].split(',').map(n => match[1] + n) : [];
}

export interface NormReference {
  section: string;
  page: number;
  han: string;
  pinyin: string;
  location: string;
  /** Figura que marca o ponto. */
  figure: string;
  /** Figura que delimita a zona. */
  zoneFigure: string;
  annex: string | null;
  rules: string[];
}

export function normReference(code: string): NormReference | null {
  const entry = GB_NORM[code];
  if (!entry) return null;
  const [section, han, pinyin, location] = entry;
  const prefix = code.replace(/[^A-Z].*/, '');
  const back = prefix === 'P' || prefix === 'R';
  const inner = ['TG3', 'TG4', 'AT4'].includes(code);
  return {
    section, han, pinyin, location, page: page(section),
    figure: back ? 'A.16' : inner ? 'A.17' : 'A.15',
    zoneFigure: back ? 'A.12' : inner ? 'A.13' : 'A.11',
    annex: code === 'Ps' ? null : ANNEX[prefix] ?? null,
    rules: [...new Set(zonesInCode(code).map(zone => ZONE_RULES[zone]).filter(Boolean))],
  };
}
