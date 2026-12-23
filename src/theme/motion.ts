import { Easing } from 'react-native-reanimated';

type Curve = readonly [number, number, number, number];
type Span = readonly [start: number, end: number];

/** Duas curvas para o aplicativo inteiro. Nada quica. */
export const curves = {
  enter: [0.16, 1, 0.3, 1] as Curve,
  move: [0.65, 0, 0.35, 1] as Curve,
};

export const ease = {
  out: Easing.bezier(...curves.enter),
  inOut: Easing.bezier(...curves.move),
  in: Easing.bezier(0.4, 0, 1, 1),
};

export const time = {
  stagger: 40,
  press: 80,
  quick: 150,
  slide: 250,
  camera: 520,
  reveal: 400,
  chart: 500,
} as const;

export const motion = {
  press: { duration: time.press, easing: ease.out },
  release: { duration: time.quick, easing: ease.out },
  slide: { duration: time.slide, easing: ease.out },
  reveal: { duration: time.reveal, easing: ease.out },
  exit: { duration: time.slide, easing: ease.in },
  camera: { duration: time.camera, easing: ease.out },
  chart: { duration: time.chart, easing: ease.inOut },
};

/** Trechos da abertura, em milissegundos. Um relógio só, e cada parte lê o dela. */
export interface IntroScript { dot: Span; reveal: Span; points: Span; morph: Span; words: Span; collapse: Span }

/** Primeira abertura: ponto, orelha, logo e cabeçalho. */
export const introFull: IntroScript = {
  dot: [0, 250],
  reveal: [250, 950],
  points: [430, 930],
  morph: [950, 1400],
  words: [1300, 1600],
  collapse: [1600, 2200],
};

/** Com sessão aberta: já começa no logo. */
export const introShort: IntroScript = {
  dot: [0, 250],
  reveal: [0, 0],
  points: [0, 0],
  morph: [0, 0],
  words: [90, 390],
  collapse: [560, 1160],
};

export const introTiming = {
  skip: 330,
  /** Quanto o logo leva para ficar inteiro depois do toque. */
  skipFade: 40,
  reducedFade: 150,
  /** Espera máxima pela imagem da orelha e pela medida do cabeçalho antes de começar. */
  preload: 1500,
  /** Perto do recolhimento o destino não muda mais. */
  aimUntil: 160,
  rise: 12,
  wordRise: 8,
  /** Fração do recolhimento: 60 ms entre um cartão e outro. */
  cardStep: 0.1,
  /** O conteúdo do cabeçalho começa a aparecer na metade do recolhimento. */
  contentAt: 0.5,
} as const;
