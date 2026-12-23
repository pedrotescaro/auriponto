import type { Protocol, ProtocolPoint, ScientificReference, SourceTerm } from '@/types/domain';

// Lista "100 Protocolos de Auriculoterapia", enviada pela pessoa responsável pelo app.
// Traz só condição e nomes de pontos: não cita autor, ano nem estudo. Por isso tudo aqui
// entra como "em revisão" e descreve o que a lista diz, sem prometer resultado.

export const CONDITION_LIST_REFERENCE_ID = '40000000-0000-0000-0000-000000000020';
const GB_REFERENCE = '40000000-0000-0000-0000-000000000002';
const CHINESE_SYSTEM = '10000000-0000-0000-0000-000000000001';

type Basis = SourceTerm['basis'];
interface TermEntry { label: string; codes: string[]; basis: Basis; note?: string }

const now = (label: string, ...codes: string[]): TermEntry => ({ label, codes, basis: 'current' });
/** Nome antigo registrado no Anexo D da GB/T 13734-2008 (seção indicada). */
const old = (label: string, section: string, ...codes: string[]): TermEntry =>
  ({ label, codes, basis: 'former', note: `Nome antigo, GB/T 13734-2008, ${section}.` });
const near = (label: string, note: string, ...codes: string[]): TermEntry => ({ label, codes, basis: 'approximate', note });
const free = (label: string, note: string): TermEntry => ({ label, codes: [], basis: 'approximate', note });

const REGION = 'Não é um ponto fixo: escolha a área da orelha que corresponde à parte do corpo afetada.';

/** Termo da lista → área do atlas. As chaves são as palavras usadas nas linhas abaixo. */
export const SOURCE_TERMS: Record<string, TermEntry> = {
  shenmen: now('Shenmen', 'TF4'),
  rim: now('Rim', 'CO10'),
  coração: now('Coração', 'CO15'),
  fígado: now('Fígado', 'CO12'),
  baço: now('Baço', 'CO13'),
  pulmão: now('Pulmão', 'CO14'),
  estômago: now('Estômago', 'CO4'),
  duodeno: now('Duodeno', 'CO5'),
  'intestino delgado': now('Intestino delgado', 'CO6'),
  'intestino grosso': now('Intestino grosso', 'CO7'),
  bexiga: now('Bexiga', 'CO9'),
  ureter: now('Ureter', 'CO9,10i'),
  uretra: now('Uretra', 'HX3'),
  reto: now('Reto', 'HX2'),
  'vesícula biliar': now('Vesícula biliar', 'CO11'),
  pâncreas: now('Pâncreas', 'CO11'),
  esôfago: now('Esôfago', 'CO2'),
  boca: now('Boca', 'CO1'),
  língua: now('Língua', 'LO2'),
  dente: now('Dente', 'LO1'),
  olho: now('Olho', 'LO5'),
  bochecha: now('Bochecha', 'LO5,6i'),
  amígdalas: now('Amígdalas', 'LO7,8,9'),
  laringe: now('Laringe', 'TG3'),
  faringe: now('Faringe', 'TG3'),
  'nariz interno': now('Nariz interno', 'TG4'),
  'ouvido interno': now('Ouvido interno', 'LO6'),
  'orelha externa': now('Orelha externa', 'TG1u'),
  endócrinas: now('Endócrinas', 'CO18'),
  suprarrenal: now('Suprarrenal', 'TG2p'),
  subcórtex: now('Subcórtex', 'AT4'),
  occipital: now('Occipital', 'AT3'),
  frontal: now('Frontal', 'AT1'),
  'tronco cerebral': now('Tronco cerebral', 'AT3,4i'),
  'triplo aquecedor': now('Triplo aquecedor', 'CO17'),
  tórax: now('Tórax', 'AH10'),
  ciática: now('Ciática', 'AH6'),
  ombro: now('Ombro', 'SF4,5'),
  clavícula: now('Clavícula', 'SF6'),
  cotovelo: now('Cotovelo', 'SF3'),
  punho: now('Punho', 'SF2'),
  dedos: now('Dedos', 'SF1'),
  'genitais externos': now('Genitais externos', 'HX4'),
  'ápice da orelha': now('Ápice da orelha', 'HX6,7i'),
  'ápice do trago': now('Ápice do trago', 'TG1p'),

  diafragma: old('Diafragma', 'D.1', 'HX1'),
  hemorroidas: old('Hemorroidas', 'D.5', 'HX5'),
  'fígado yang 1 e 2': old('Fígado Yang 1 e 2', 'D.9', 'HX8'),
  'hélix 1 a 6': {
    label: 'Hélix 1 a 6', codes: ['HX9', 'HX10', 'HX11', 'HX12', 'LO6', 'LO7,8,9'], basis: 'former',
    note: 'Na norma atual, Hélix 5 fica na área do ouvido interno e Hélix 6 na das amígdalas (GB/T 13734-2008, D.82 e D.84).',
  },
  'área da urticária': old('Área da urticária', 'D.16', 'SF1,2i'),
  'articulação do ombro': old('Articulação do ombro', 'D.18', 'SF4,5'),
  seios: old('Seios', 'D.31', 'AH11'),
  tireoide: old('Tireoide', 'D.33', 'AH13'),
  hipotensor: old('Hipotensor', 'D.34', 'TF1'),
  útero: old('Útero', 'D.35', 'TF2'),
  hepatite: old('Hepatite', 'D.36', 'TF3'),
  constipação: old('Constipação', 'D.36', 'TF3'),
  sede: old('Sede', 'D.39', 'TG1'),
  fome: old('Fome', 'D.40', 'TG2'),
  hipertensão: old('Hipertensão', 'D.40', 'TG2'),
  'olho 2': old('Olho 2', 'D.49', 'AT1l'),
  vertigens: old('Vertigens', 'D.51', 'AT3'),
  testículos: old('Testículos', 'D.52', 'AT4'),
  ovário: old('Ovário', 'D.52', 'AT4'),
  próstata: old('Próstata', 'D.64', 'CO8'),
  alcoólatra: old('Alcoólatra', 'D.70', 'CO6,10i'),
  brônquios: old('Brônquios', 'D.74', 'CO14'),
  'dor de dentes': old('Dor de dentes', 'D.77 e D.80', 'LO1', 'LO4'),
  'maxilar superior e inferior': old('Maxilar superior e inferior', 'D.79', 'LO3'),
  neurastenia: old('Neurastenia', 'D.80', 'LO4'),

  SNV: near('SNV', 'SNV (sistema nervoso vegetativo) foi lido como o ponto Simpático.', 'AH6a'),
  'secreção glandular': near('Secreção glandular', 'Foi lida como a área das endócrinas.', 'CO18'),
  cérebro: near('Cérebro', 'Fontes antigas usam esse nome para dois lugares: a borda do antítrago (usada aqui) e o Subcórtex, AT4.', 'AT2,3,4i'),
  asma: near('Asma', 'Fontes antigas usam esse nome para dois lugares: a ponta do antítrago (usada aqui) e o centro da fossa triangular, TF3.', 'AT1,2,4i'),
  vértex: near('Vértex', 'A norma cita um mapa antigo com o vértex dentro da área occipital.', 'AT3'),

  'zona de correspondência': free('Zona de correspondência', REGION),
  'área do tumor': free('Área do tumor', 'Depende do local do tumor. Decisão da equipe que acompanha o tratamento.'),
  'occipital 2': free('Occipital 2', 'A norma não tem esse nome. Não há posição para mostrar.'),
};

const CATEGORY = {
  emocional: '01', sono: '02', dor: '03', cabeca: '04', mente: '05', digestivo: '06', mulher: '07', bem: '08',
  pele: '11', respiratorio: '12', coracao: '13', urinario: '14', metabolico: '15', sentidos: '16', nervos: '17',
} as const;

const BLEEDING = 'A lista cita retirada de sangue. O app não orienta essa técnica.';
interface Extra { alert?: string; notes?: string[]; also?: string }
type Row = readonly [id: number, name: string, category: keyof typeof CATEGORY, terms: string, extra?: Extra];

const URGENT = 'Pode ser uma emergência. Encaminhe para atendimento médico imediato.';
const MEDICAL = 'Exige diagnóstico e acompanhamento médico. A auriculoterapia não substitui o tratamento.';

/** O número é permanente: faz parte do identificador salvo em favoritos e atendimentos. */
const ROWS: Row[] = [
  [1, 'Abscesso de mama', 'mulher', 'seios, endócrinas, occipital, suprarrenal, fígado', { alert: MEDICAL, also: 'abcesso' }],
  [2, 'Acne', 'pele', 'pulmão, secreção glandular, testículos'],
  [3, 'Afonia', 'respiratorio', 'laringe, coração, shenmen', { also: 'voz rouquidão' }],
  [4, 'Aftas', 'digestivo', 'boca, estômago, baço, shenmen, endócrinas, língua', { also: 'afta' }],
  [5, 'Alcoolismo · combinação A', 'mente', 'occipital, frontal, subcórtex, alcoólatra, shenmen', { alert: MEDICAL }],
  [6, 'Alcoolismo · combinação B', 'mente', 'shenmen, alcoólatra, estômago, pulmão, occipital', { alert: MEDICAL }],
  [7, 'Alergia', 'pele', 'pulmão, secreção glandular, occipital, suprarrenal', { notes: [BLEEDING] }],
  [8, 'Alopecia', 'pele', 'rim, pulmão, endócrinas, occipital', { also: 'queda de cabelo' }],
  [9, 'Amenorreia', 'mulher', 'útero, secreção glandular, ovário', { alert: 'Investigue gestação e outras causas antes de aplicar.', also: 'menstruação ausente' }],
  [10, 'Amigdalite aguda', 'respiratorio', 'amígdalas, laringe, hélix 1 a 6', { notes: [BLEEDING], also: 'garganta' }],
  [11, 'Anemia', 'metabolico', 'fígado, baço, secreção glandular, diafragma, estômago, intestino delgado', { alert: MEDICAL }],
  [12, 'Angina de peito', 'coracao', 'SNV, coração, tórax, pulmão, asma', { alert: URGENT }],
  [13, 'Ansiedade', 'emocional', 'rim, shenmen, occipital, coração, estômago'],
  [14, 'Artrite de mão e punho', 'dor', 'punho, dedos, cotovelo, shenmen, suprarrenal'],
  [15, 'Artrite escapuloumeral', 'dor', 'articulação do ombro, ombro, shenmen, clavícula, suprarrenal', { also: 'ombro' }],
  [16, 'Asma', 'respiratorio', 'SNV, shenmen, asma, suprarrenal, pulmão', { alert: MEDICAL }],
  [17, 'Bronquite', 'respiratorio', 'brônquios, shenmen, asma, suprarrenal'],
  [18, 'Bursite do ombro', 'dor', 'articulação do ombro, occipital, SNV'],
  [19, 'Cefaleia', 'cabeca', 'occipital, frontal, cérebro, shenmen, SNV', { also: 'dor de cabeça' }],
  [20, 'Cegueira noturna', 'sentidos', 'fígado, olho 2, olho, occipital', { alert: MEDICAL, also: 'visão' }],
  [21, 'Ciática', 'dor', 'ciática, rim, shenmen, suprarrenal, vesícula biliar, SNV', { also: 'ciático' }],
  [22, 'Cistite', 'urinario', 'bexiga, ureter, subcórtex, baço, fígado', { also: 'infecção urinária' }],
  [23, 'Colecistite crônica', 'digestivo', 'vesícula biliar, fígado, SNV, pulmão, secreção glandular', { alert: MEDICAL }],
  [24, 'Cólica menstrual', 'mulher', 'útero, SNV, shenmen, endócrinas'],
  [25, 'Colite', 'digestivo', 'intestino grosso, intestino delgado, SNV, pulmão'],
  [26, 'Conjuntivite', 'sentidos', 'olho, fígado, pulmão'],
  [27, 'Constipação', 'digestivo', 'intestino grosso, reto, cérebro, constipação', { also: 'prisão de ventre intestino preso' }],
  [28, 'Dermatite alérgica', 'pele', 'zona de correspondência, pulmão, endócrinas, occipital, suprarrenal'],
  [29, 'Dermatose neurogênica', 'pele', 'pulmão, shenmen, occipital, endócrinas, suprarrenal'],
  [30, 'Desmaios', 'nervos', 'suprarrenal, occipital, coração, cérebro', { alert: URGENT, also: 'síncope' }],
  [31, 'Diabetes', 'metabolico', 'pâncreas, vesícula biliar, rim, baço, endócrinas, cérebro, shenmen, sede', { alert: MEDICAL }],
  [32, 'Diarreia', 'digestivo', 'intestino grosso, intestino delgado, SNV, baço'],
  [33, 'Dismenorreia', 'mulher', 'útero, secreção glandular, cérebro, rim, SNV, shenmen', { also: 'cólica menstrual' }],
  [34, 'Dispneia', 'respiratorio', 'shenmen, coração, tórax, pulmão', { alert: URGENT, also: 'falta de ar' }],
  [35, 'Disritmia cardíaca', 'coracao', 'coração, SNV, intestino delgado, cérebro', { alert: URGENT, also: 'arritmia' }],
  [36, 'Dor do câncer', 'dor', 'secreção glandular, suprarrenal, cérebro, zona de correspondência, área do tumor', { alert: MEDICAL, also: 'oncológica' }],
  [37, 'Dor de dentes', 'sentidos', 'maxilar superior e inferior, shenmen, dor de dentes, faringe, dente'],
  [38, 'Dor de fratura', 'dor', 'zona de correspondência, shenmen, rim, cérebro, suprarrenal, SNV', { alert: URGENT }],
  [39, 'Dor dos nervos intercostais', 'dor', 'tórax, occipital, cérebro, baço', { also: 'costela' }],
  [40, 'Eczema úmido', 'pele', 'pulmão, suprarrenal, occipital, zona de correspondência'],
  [41, 'Ejaculação precoce', 'urinario', 'útero, genitais externos, testículos, secreção glandular, shenmen'],
  [42, 'Endometrite', 'mulher', 'útero, ovário, secreção glandular, pulmão, genitais externos', { alert: MEDICAL }],
  [43, 'Doença de Basedow', 'metabolico', 'tireoide, endócrinas, SNV, shenmen, rim, bexiga', { alert: MEDICAL, also: 'graves enfermidades de basedow tireoide' }],
  [44, 'Enxaqueca', 'cabeca', 'triplo aquecedor, shenmen, vesícula biliar', { also: 'dor de cabeça' }],
  [45, 'Epididimite', 'urinario', 'testículos, secreção glandular, shenmen, suprarrenal, genitais externos', { alert: MEDICAL }],
  [46, 'Epilepsia', 'nervos', 'shenmen, occipital, coração, estômago, cérebro, tronco cerebral', { alert: MEDICAL, also: 'convulsão' }],
  [47, 'Epistaxe', 'respiratorio', 'nariz interno, suprarrenal, frontal', { also: 'sangramento nasal nariz' }],
  [48, 'Esclerose lateral amiotrófica', 'nervos', 'rim, endócrinas, cérebro, occipital, triplo aquecedor', { alert: MEDICAL, also: 'ELA' }],
  [49, 'Esquizofrenia', 'mente', 'rim, shenmen, occipital, coração, estômago, cérebro', { alert: MEDICAL }],
  [50, 'Faringite', 'respiratorio', 'faringe, endócrinas, suprarrenal', { also: 'garganta' }],
  [51, 'Febre', 'bem', 'ápice da orelha, ápice do trago, hélix 1 a 6', { alert: 'Investigue a causa. Febre alta ou persistente precisa de avaliação médica.', notes: [BLEEDING] }],
  [52, 'Gastrite', 'digestivo', 'estômago, SNV, shenmen, baço'],
  [53, 'Gripe', 'respiratorio', 'nariz interno, suprarrenal, frontal, laringe, pulmão, brônquios', { also: 'resfriado' }],
  [54, 'Hemoptise', 'respiratorio', 'nariz interno, suprarrenal, frontal, pulmão', { alert: URGENT, also: 'tosse com sangue' }],
  [55, 'Hemorroidas', 'digestivo', 'reto, intestino grosso, pulmão, baço, occipital, suprarrenal, hemorroidas'],
  [56, 'Hepatite', 'digestivo', 'fígado, SNV, baço, hepatite, fígado yang 1 e 2', { alert: MEDICAL }],
  [57, 'Hipertensão', 'coracao', 'hipotensor, SNV, shenmen, coração, hipertensão', { alert: MEDICAL, also: 'pressão alta' }],
  [58, 'Hipertireoidismo', 'metabolico', 'tireoide, endócrinas, shenmen', { alert: MEDICAL }],
  [59, 'Hipotensão', 'coracao', 'SNV, coração, suprarrenal, cérebro', { alert: MEDICAL, also: 'pressão baixa' }],
  [60, 'Hipotireoidismo', 'metabolico', 'tireoide, endócrinas, fígado', { alert: MEDICAL }],
  [61, 'Histeria', 'mente', 'coração, rim, shenmen, cérebro, occipital, estômago', { alert: MEDICAL, notes: ['Nome usado na lista. Hoje se fala em transtorno conversivo ou dissociativo.'], also: 'conversivo dissociativo' }],
  [62, 'Impotência', 'urinario', 'útero, genitais externos, testículos, secreção glandular, rim', { also: 'disfunção erétil' }],
  [63, 'Incontinência urinária', 'urinario', 'bexiga, rim, shenmen, uretra, occipital'],
  [64, 'Indigestão', 'digestivo', 'estômago, intestino delgado, baço', { also: 'má digestão' }],
  [65, 'Insolação', 'bem', 'occipital, coração, cérebro, suprarrenal', { alert: URGENT }],
  [66, 'Insônia', 'sono', 'shenmen, rim, occipital, coração, frontal', { also: 'sono dormir' }],
  [67, 'Intoxicação alcoólica', 'mente', 'occipital, frontal, cérebro, occipital 2', { alert: URGENT }],
  [68, 'Leucorreia', 'mulher', 'útero, secreção glandular, ovário', { also: 'corrimento' }],
  [69, 'Náuseas e vômitos', 'digestivo', 'estômago, SNV, shenmen, esôfago', { also: 'enjoo' }],
  [70, 'Neuralgia do trigêmeo', 'cabeca', 'bochecha, maxilar superior e inferior, shenmen', { also: 'dor no rosto' }],
  [71, 'Neuralgia intercostal', 'dor', 'tórax, occipital, shenmen', { also: 'costela' }],
  [72, 'Neurastenia', 'mente', 'shenmen, neurastenia, frontal, subcórtex', { also: 'esgotamento cansaço' }],
  [73, 'Neurite ciática', 'dor', 'ciática, rim, shenmen, occipital, suprarrenal', { also: 'ciático' }],
  [74, 'Obesidade', 'metabolico', 'shenmen, estômago, pulmão, fome, SNV', { also: 'emagrecimento peso' }],
  [75, 'Oligúria', 'urinario', 'bexiga, rim, shenmen', { alert: MEDICAL, also: 'pouca urina' }],
  [76, 'Otite', 'sentidos', 'rim, ouvido interno, orelha externa, secreção glandular, occipital', { alert: MEDICAL, also: 'dor de ouvido' }],
  [77, 'Paralisia facial', 'nervos', 'bochecha, occipital, olho, boca, subcórtex', { alert: 'Paralisia súbita pode ser AVC. Encaminhe para atendimento médico imediato.' }],
  [78, 'Paralisia histérica', 'nervos', 'subcórtex, shenmen, coração', { alert: 'Paralisia súbita pode ser AVC. Encaminhe para atendimento médico imediato.', notes: ['Nome usado na lista. Hoje se fala em transtorno conversivo.'], also: 'conversivo' }],
  [79, 'Pneumonia', 'respiratorio', 'pulmão, tórax, suprarrenal, secreção glandular', { alert: MEDICAL }],
  [80, 'Poliúria', 'urinario', 'bexiga, rim, shenmen, uretra', { also: 'muita urina' }],
  [81, 'Prolapso retal', 'digestivo', 'reto, intestino grosso, cérebro, baço', { alert: MEDICAL }],
  [82, 'Prolapso uterino', 'mulher', 'útero, subcórtex, SNV, genitais externos', { alert: MEDICAL }],
  [83, 'Prostatite', 'urinario', 'próstata, bexiga, rim, suprarrenal', { alert: MEDICAL }],
  [84, 'Prurido', 'pele', 'zona de correspondência, pulmão, endócrinas, occipital, suprarrenal', { also: 'coceira' }],
  [85, 'Prurido vulvar', 'mulher', 'genitais externos, occipital, suprarrenal, shenmen, pulmão', { also: 'coceira' }],
  [86, 'Queimaduras de sol', 'pele', 'shenmen, pulmão, secreção glandular, suprarrenal'],
  [87, 'Retenção urinária', 'urinario', 'bexiga, rim, shenmen', { alert: URGENT }],
  [88, 'Rinite', 'respiratorio', 'nariz interno, suprarrenal, frontal', { also: 'nariz' }],
  [89, 'Rinorreia', 'respiratorio', 'nariz interno, suprarrenal, frontal', { also: 'coriza nariz escorrendo' }],
  [90, 'Seborreia', 'pele', 'pulmão, secreção glandular, baço, occipital, suprarrenal, rim', { also: 'caspa' }],
  [91, 'Sequela da meningite', 'nervos', 'rim, occipital, subcórtex', { alert: MEDICAL }],
  [92, 'Sequela de traumatismo craniano', 'nervos', 'rim, fígado, shenmen, frontal, cérebro', { alert: MEDICAL }],
  [93, 'Sinusite', 'respiratorio', 'nariz interno, suprarrenal, frontal, pulmão'],
  [94, 'Sudorese excessiva', 'pele', 'SNV, pulmão, secreção glandular, occipital, suprarrenal', { also: 'suor hiperidrose' }],
  [95, 'Surdez', 'sentidos', 'ouvido interno, orelha externa, subcórtex', { alert: MEDICAL }],
  [96, 'Taquicardia', 'coracao', 'coração, SNV, shenmen, intestino delgado, subcórtex', { alert: MEDICAL, also: 'palpitação' }],
  [97, 'Tiques faciais', 'nervos', 'bochecha, shenmen, cérebro, fígado'],
  [98, 'Tosse', 'respiratorio', 'asma, suprarrenal, laringe, occipital, pulmão'],
  [99, 'Trismo', 'dor', 'maxilar superior e inferior, boca, faringe, rim', { also: 'mandíbula travada' }],
  [100, 'Tuberculose', 'respiratorio', 'pulmão, tórax, suprarrenal, endócrinas', { alert: MEDICAL }],
  [101, 'Úlcera do duodeno', 'digestivo', 'duodeno, SNV, shenmen, pulmão', { alert: MEDICAL }],
  [102, 'Úlcera de pele', 'pele', 'zona de correspondência, shenmen, occipital, suprarrenal', { alert: MEDICAL, also: 'ferida' }],
  [103, 'Urticária', 'pele', 'shenmen, occipital, secreção glandular, suprarrenal, pulmão, área da urticária'],
  [104, 'Vertigens e tonturas', 'nervos', 'occipital, estômago, orelha externa, shenmen, vertigens, vértex', { also: 'labirintite' }],
  [105, 'Zumbidos', 'sentidos', 'rim, occipital, orelha externa, ouvido interno, suprarrenal', { also: 'ouvido tinnitus' }],
];

const CREATED_AT = '2026-12-22T12:00:00Z';

const listText = (names: string[]) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;

export function buildConditionProtocols(catalog: { id: string; code: string }[]): Protocol[] {
  const byCode = new Map(catalog.map(p => [p.code, p.id]));
  return ROWS.map(([number, name, category, terms, extra]): Protocol => {
    const id = `61000000-0000-0000-0000-${String(number).padStart(12, '0')}`;
    const entries = terms.split(', ').map(key => {
      const entry = SOURCE_TERMS[key];
      if (!entry) throw new Error(`Termo sem cadastro no protocolo ${name}: ${key}`);
      return entry;
    });
    // Dois nomes da lista podem cair na mesma área. Ela aparece uma vez, com os dois nomes.
    const points = new Map<string, ProtocolPoint>();
    for (const { label, codes, basis, note } of entries) for (const code of codes) {
      const pointId = byCode.get(code);
      if (!pointId) throw new Error(`Código fora do atlas no protocolo ${name}: ${code}`);
      const term: SourceTerm = note ? { label, basis, note } : { label, basis };
      const known = points.get(pointId);
      if (known) known.source_terms!.push(term);
      else points.set(pointId, {
        id: `pc-${number}-${points.size + 1}`, protocol_id: id, point_id: pointId, laterality: 'right',
        material_suggestion: 'seed', sort_order: points.size + 1, source_terms: [term],
      });
    }
    return {
      id,
      category_id: `30000000-0000-0000-0000-0000000000${CATEGORY[category]}`,
      reference_system_id: CHINESE_SYSTEM,
      reference_system_code: 'chinese_gbt13734',
      is_system: true,
      is_public_educational: true,
      current_version: 1,
      name,
      description: `Pontos da lista: ${listText(entries.map(e => e.label))}.`,
      therapeutic_objective: 'A lista associa estes pontos a esta condição. Ela não cita estudos nem descreve resultado esperado.',
      materials: ['Sementes de vaccaria', 'Esferas'],
      application_guidelines: 'A lista não informa lado, material nem duração. O app sugere sementes na orelha direita, e você pode mudar isso no atendimento.',
      precautions: 'Combinação ainda não conferida por revisor clínico. Confira cada ponto antes de aplicar.',
      contraindications: 'Ferida, infecção ou inflamação na orelha e alergia ao adesivo.',
      evidence_level: 'traditional_empirical',
      review_status: 'pending_review',
      reviewed_by_name: null,
      reviewed_at: null,
      points: [...points.values()],
      free_terms: entries.filter(e => !e.codes.length).map(({ label, basis, note }) => ({ label, basis, note })),
      medical_alert: extra?.alert ?? null,
      source_notes: extra?.notes ?? [],
      search_terms: extra?.also ?? '',
      reference_ids: [CONDITION_LIST_REFERENCE_ID, GB_REFERENCE],
      created_at: CREATED_AT,
      updated_at: CREATED_AT,
    };
  });
}

export const CONDITION_LIST_REFERENCE: ScientificReference = {
  id: CONDITION_LIST_REFERENCE_ID,
  title: '100 Protocolos de Auriculoterapia',
  authors: 'Autoria não informada no documento',
  source_organization: 'Arquivo enviado ao projeto',
  publication_year: 0, // desconhecido
  journal_or_publisher: 'PDF sem editora ou data',
  pmid: null, doi: null, url: null,
  evidence_category: 'Lista de condições e pontos',
  knowledge_classification: 'traditional',
  limitations_notes: 'Traz só condição e nomes de pontos. Não cita estudos, lado, material ou duração. Aguarda revisão clínica.',
  license_info: 'Confirmar o direito de uso antes de publicar', review_status: 'pending_review', reviewed_by: null, reviewed_at: null,
};
