import { curves, introTiming, type IntroScript } from '@/theme/motion';
import { MARK } from './mark';

// Geometria da abertura. Só contas, sem componentes, para poder ser testada.

export interface Box { x: number; y: number; width: number; height: number }
/** Onde cada parte termina, medido no cabeçalho real. */
export interface Target { header: Box | null; mark: Box | null; name: Box | null; tagline: Box | null }
/** Tamanho natural dos textos da abertura. */
export interface Words { nameW: number; nameH: number; tagW: number; tagH: number }

export interface Scene {
  width: number;
  height: number;
  /** Pixels por unidade da orelha (400 × 600). */
  unit: number;
  /** Lado do símbolo na versão vertical. */
  logo: number;
  nameSize: number;
  tagSize: number;
  dot: number;
  script: IntroScript;
}

export interface Pose {
  /** Recolhimento de 0 a 1, já com a curva. */
  collapse: number;
  markX: number; markY: number; markS: number; markO: number;
  dotX: number; dotY: number; dotS: number; dotO: number;
  nameX: number; nameY: number; nameS: number; nameO: number;
  tagX: number; tagY: number; tagS: number; tagO: number;
  earX: number; earY: number; earSX: number; earSY: number; earO: number;
}

/** De onde a abertura partiu quando a pessoa tocou para pular. */
export interface Skip { x: number; y: number; size: number; rx: number; ry: number; collapse: number; markO: number; nameO: number; tagO: number }

/** O ponto na orelha, na escala 400 × 600. Fica no meio da tela. */
export const INTRO_CORE = { x: 212, y: 282 };

// O contorno do símbolo (66 × 90 em 100) sobre o contorno da orelha (349 × 556 em 400 × 600).
const EAR_LEFT = 21;
const EAR_TOP = 22;
const MARK_LEFT = 16.2;
const MARK_TOP = 3.86;
const FIT_X = 0.189;
const FIT_Y = 0.162;
/** Caminho curvo entre vertical e horizontal: abaixo de 1 a curva abre e nome e símbolo não se cruzam. */
const BOW = 0.56;
/** Acima de 1, a passagem de vertical para horizontal termina antes do recolhimento. */
const TURN = 1.1;

export function span(now: number, part: readonly [number, number]) {
  'worklet';
  if (part[1] <= part[0]) return now >= part[1] ? 1 : 0;
  return Math.max(0, Math.min(1, (now - part[0]) / (part[1] - part[0])));
}

export function mix(from: number, to: number, p: number) {
  'worklet';
  return from + (to - from) * p;
}

/** Curva cúbica do CSS, resolvida por bisseção para rodar também na thread de animação. */
export function bezier(c: readonly [number, number, number, number], x: number) {
  'worklet';
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 22; i += 1) {
    const t = (lo + hi) / 2;
    const at = 3 * (1 - t) * (1 - t) * t * c[0] + 3 * (1 - t) * t * t * c[2] + t * t * t;
    if (at < x) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return 3 * (1 - t) * (1 - t) * t * c[1] + 3 * (1 - t) * t * t * c[3] + t * t * t;
}

export function buildScene(width: number, height: number, script: IntroScript): Scene {
  const tablet = Math.min(width, height) >= 600;
  const low = height < 480;
  const ear = tablet ? height * 0.45 : low ? height * 0.66 : Math.min(height * 0.5, width * 1.12);
  const logo = Math.round(low ? height * 0.27 : Math.max(96, Math.min(220, Math.min(width, height) * (tablet ? 0.27 : 0.3))));
  return {
    width, height, script, logo,
    unit: ear / 600,
    nameSize: Math.round(logo * 0.36),
    tagSize: Math.round(Math.max(14, Math.min(22, logo * 0.128))),
    dot: (logo * MARK.dot.r * 2) / 100,
  };
}

/** Conjunto vertical centrado: símbolo, nome e subtítulo. */
export function lockup(scene: Scene, words: Words) {
  'worklet';
  const gap = scene.logo * 0.07;
  const total = scene.logo + gap + words.nameH + gap * 0.5 + words.tagH;
  const top = (scene.height - total) / 2;
  return {
    x: scene.width / 2,
    y: top + scene.logo / 2,
    name: scene.logo / 2 + gap + words.nameH / 2,
    tag: scene.logo / 2 + gap + words.nameH + gap * 0.5 + words.tagH / 2,
  };
}

export function poseAt(scene: Scene, now: number, skip: Skip | null, skipMs: number, target: Target, words: Words): Pose {
  'worklet';
  const { script, logo, unit } = scene;
  const home = lockup(scene, words);
  const morph = bezier(curves.move, span(now, script.morph));

  // Símbolo e orelha no mesmo sistema: na largura da orelha antes, no tamanho do logo depois.
  const earLeft = scene.width / 2 - INTRO_CORE.x * unit;
  const earTop = scene.height / 2 - INTRO_CORE.y * unit;
  const wide = (100 * unit) / FIT_X;
  let size = mix(wide, logo, morph);
  const left = mix(earLeft + EAR_LEFT * unit - (MARK_LEFT / 100) * wide, home.x - logo / 2, morph);
  const top = mix(earTop + EAR_TOP * unit - (MARK_TOP / 100) * wide, home.y - logo / 2, morph);
  const fitY = mix(FIT_X, FIT_Y, morph);
  const earSX = (size * FIT_X) / 100 / unit;
  const earSY = (size * fitY) / 100 / unit;
  const earX = left + (size * (MARK_LEFT + (200 - EAR_LEFT) * FIT_X)) / 100;
  const earY = top + (size * (MARK_TOP + (300 - EAR_TOP) * fitY)) / 100;

  // O ponto sai do meio da orelha e chega ao lugar dele no símbolo.
  let rx = mix((MARK_LEFT + (INTRO_CORE.x - EAR_LEFT) * FIT_X), MARK.dot.x, morph) / 100;
  let ry = mix((MARK_TOP + (INTRO_CORE.y - EAR_TOP) * FIT_X), MARK.dot.y, morph) / 100;

  let appear = bezier(curves.enter, span(now, script.dot));
  const short = script.morph[1] <= script.morph[0];
  const word = bezier(curves.enter, span(now, script.words));
  let x = left + size / 2;
  let y = top + size / 2;
  let markO = short ? appear : span(now, [script.morph[0] + 90, script.morph[1] - 60]);
  let nameO = word;
  let tagO = word;
  let earO = short ? 0 : 1 - span(now, [script.morph[0] + 130, script.morph[1] - 20]);
  let collapse = bezier(curves.move, span(now, script.collapse));
  let rise = (1 - word) * introTiming.wordRise;

  if (skip) {
    const full = Math.min(1, skipMs / introTiming.skipFade);
    appear = mix(appear, 1, full);
    x = skip.x;
    y = skip.y;
    size = skip.size;
    rx = mix(skip.rx, MARK.dot.x / 100, full);
    ry = mix(skip.ry, MARK.dot.y / 100, full);
    markO = mix(skip.markO, 1, full);
    nameO = mix(skip.nameO, 1, full);
    tagO = mix(skip.tagO, 1, full);
    earO *= 1 - Math.min(1, skipMs / (introTiming.skipFade * 2));
    rise = 0;
    collapse = mix(skip.collapse, 1, bezier(curves.move, Math.min(1, skipMs / introTiming.skip)));
  }

  // Um movimento só: tudo abaixo depende apenas do recolhimento.
  const p = collapse;
  const { mark, name, tagline } = target;
  // Na home o símbolo cruza a área do número de atendimentos: chega antes de o texto acender.
  const land = name ? p : 1 - Math.pow(1 - p, 3);
  const markX = mark ? mix(x, mark.x + mark.width / 2, land) : x;
  const markY = mark ? mix(y, mark.y + mark.height / 2, land) : y;
  const end = mark ? mark.width : logo;
  const markS = mix(size, end, land);
  // O conjunto se arruma cedo e faz o resto da subida já na horizontal.
  const turn = ((1 - Math.pow(1 - p, TURN)) * Math.PI) / 2;
  const across = Math.pow(Math.max(0, Math.sin(turn)), BOW);
  const down = Math.pow(Math.max(0, Math.cos(turn)), BOW);
  const held = markS / logo;
  // Pulando no meio da troca, o símbolo ainda está maior: os textos partem mais de baixo.
  const grow = (size - logo) / 2;

  let nameX = markX;
  let nameY = markY + home.name * held;
  let nameS = held;
  if (mark && name) {
    const ox = name.x + name.width / 2 - mark.x - mark.width / 2;
    const oy = name.y + name.height / 2 - mark.y - mark.height / 2;
    nameX = markX + ox * across;
    nameY = markY + oy + (home.name + grow - oy) * down;
    nameS = mix(1, name.width / words.nameW, p);
  } else nameO *= 1 - span(p, [0, 0.35]);

  let tagX = markX;
  let tagY = markY + home.tag * held;
  let tagS = held;
  if (mark && tagline) {
    const ox = tagline.x + tagline.width / 2 - mark.x - mark.width / 2;
    const oy = tagline.y + tagline.height / 2 - mark.y - mark.height / 2;
    tagX = markX + ox * across;
    tagY = markY + oy + (home.tag + grow - oy) * down;
    tagS = mix(1, tagline.height / words.tagH, p);
  } else tagO *= 1 - span(p, [0, 0.35]);

  // Sem lugar para pousar, o logo sai junto com o verde.
  const stay = mark ? 1 : 1 - span(p, [0.2, 0.9]);
  // O diâmetro do ponto só muda quando o símbolo encolhe para o cabeçalho.
  const dotS = mix(1, end / logo, land);
  return {
    collapse, markX, markY, markS: markS / logo, markO: markO * stay,
    dotX: markX + (rx - 0.5) * markS, dotY: markY + (ry - 0.5) * markS, dotS: dotS * mix(0.6, 1, appear), dotO: appear * stay,
    nameX, nameY: nameY + rise, nameS, nameO: nameO * stay,
    tagX, tagY: tagY + rise, tagS, tagO: tagO * stay,
    earX, earY, earSX, earSY, earO,
  };
}

/** Estado de partida ao pular. O logo inteiro nasce em volta do ponto, onde ele estiver. */
export function skipFrom(scene: Scene, now: number, target: Target, words: Words): Skip {
  const pose = poseAt(scene, now, null, 0, target, words);
  const home = lockup(scene, words);
  const visible = pose.markO > 0.15;
  const collapse = pose.collapse;
  if (collapse > 0) {
    // Já recolhendo: guarda a origem e só acelera o resto do mesmo caminho.
    return { x: home.x, y: home.y, size: scene.logo, rx: MARK.dot.x / 100, ry: MARK.dot.y / 100, collapse, markO: 1, nameO: 1, tagO: 1 };
  }
  const size = visible ? pose.markS * scene.logo : scene.logo;
  const x = visible ? pose.markX : pose.dotX - (MARK.dot.x / 100 - 0.5) * size;
  const y = visible ? pose.markY : pose.dotY - (MARK.dot.y / 100 - 0.5) * size;
  return {
    x, y, size, collapse,
    rx: (pose.dotX - x) / size + 0.5, ry: (pose.dotY - y) / size + 0.5,
    markO: visible ? pose.markO : 0, nameO: pose.nameO, tagO: pose.tagO,
  };
}
