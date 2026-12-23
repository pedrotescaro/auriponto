import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  cancelAnimation, Easing, ReduceMotion, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { useTranslation } from '@/i18n';
import { curves, introFull, introShort, introTiming } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { BRAND_GREEN, BRAND_LIGHT, HEADER_RADIUS, typography } from '@/theme/tokens';
import { BRAND_NAME } from './AuriLogo';
import { bezier, buildScene, INTRO_CORE, mix, poseAt, skipFrom, span, type Pose, type Scene, type Skip, type Target, type Words } from './introMotion';
import { introRings } from './introPoints';
import { introArrival, introLanded, measureTarget, useIntroPart } from './introStage';
import { MARK } from './mark';

const EAR = require('../../../assets/images/ear-night.webp');
const NOWHERE: Target = { header: null, mark: null, name: null, tagline: null };
/** A borda macia da máscara ocupa os últimos 30% do raio. */
const SOFT = 0.7;

interface Size { width: number; height: number }

let played = false;

/**
 * Abertura do aplicativo. O ponto surge, revela a orelha, vira o ponto do logo e
 * chega com ele ao cabeçalho, enquanto o verde da tela recolhe até a altura real
 * dele. Um toque leva direto ao fim.
 */
export function IntroGate({ ready, short, children }: React.PropsWithChildren<{ ready: boolean; short: boolean }>) {
  const { colors } = useTheme();
  const [done, setDone] = useState(played);
  // O tamanho vem do layout: no Android a janela informada não inclui as barras do sistema.
  const [size, setSize] = useState<Size | null>(null);
  const finish = useCallback(() => {
    played = true;
    setDone(true);
  }, []);
  return (
    <View style={[styles.fill, { backgroundColor: done ? colors.background : BRAND_GREEN }]}
      onLayout={done ? undefined : ({ nativeEvent: { layout: { width, height } } }) => {
        setSize(old => old?.width === width && old.height === height ? old : { width, height });
      }}>
      {ready && <View style={styles.fill}>{children}</View>}
      {!done && ready && size && <Opening short={short} size={size} onDone={finish} />}
    </View>
  );
}

function Opening({ short, size, onDone }: { short: boolean; size: Size; onDone: () => void }) {
  const reduced = useReducedMotion();
  // Só vale o que era verdade ao abrir: entrar na conta não troca o roteiro no meio.
  const [first] = useState({ short, reduced });
  return first.reduced ? <Fade onDone={onDone} /> : <Intro short={first.short} size={size} onDone={onDone} />;
}

function Fade({ onDone }: { onDone: () => void }) {
  const shown = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const leave = () => {
    SplashScreen.hideAsync().catch(() => undefined);
    shown.set(withTiming(0, { duration: introTiming.reducedFade, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, () => {
      scheduleOnRN(onDone);
    }));
  };
  return <Animated.View pointerEvents="none" onLayout={leave} style={[styles.cover, { backgroundColor: BRAND_GREEN }, style]} />;
}

function Intro({ short, size: { width, height }, onDone }: { short: boolean; size: Size; onDone: () => void }) {
  const stage = useIntroPart('stage');
  const { colors } = useTheme();
  const { t } = useTranslation();
  const scene = useMemo(() => buildScene(width, height, short ? introShort : introFull), [width, height, short]);

  const clock = useSharedValue(0);
  const skipClock = useSharedValue(0);
  const skip = useSharedValue<Skip | null>(null);
  const target = useSharedValue<Target>(NOWHERE);
  // Um valor para cada texto: as duas medidas chegam juntas e uma não pode apagar a outra.
  const nameSize = useSharedValue<Size>({ width: 1, height: scene.nameSize * 1.28 });
  const tagSize = useSharedValue<Size>({ width: 1, height: 22 });
  const words = useDerivedValue<Words>(() => ({
    nameW: nameSize.get().width, nameH: nameSize.get().height, tagW: tagSize.get().width, tagH: tagSize.get().height,
  }));

  const [arrived, setArrived] = useState<Target>(NOWHERE);
  const [picture, setPicture] = useState(short);
  const [late, setLate] = useState(false);
  const flow = useRef({ started: false, leaving: false, ended: false });
  const pose = useDerivedValue(() => poseAt(scene, clock.get(), skip.get(), skipClock.get(), target.get(), words.get()));

  // As partes do cabeçalho leem o recolhimento linear daqui.
  useAnimatedReaction(() => {
    if (!skip.get()) return span(clock.get(), scene.script.collapse);
    const before = skip.get()?.collapse ? span(clock.get(), scene.script.collapse) : 0;
    return mix(before, 1, Math.min(1, skipClock.get() / introTiming.skip));
  }, (now) => { introArrival.set(now); });

  useEffect(() => {
    introLanded.set(0);
    introArrival.set(0);
    return () => {
      introLanded.set(1);
      introArrival.set(1);
    };
  }, []);

  const aim = useCallback(async () => {
    const next = await measureTarget() ?? NOWHERE;
    if (flow.current.leaving || clock.get() > scene.script.collapse[0] - introTiming.aimUntil) return;
    target.set(next);
    setArrived(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
  }, [clock, scene, target]);

  const end = useCallback(() => {
    if (flow.current.ended) return;
    flow.current.ended = true;
    // O logo real aparece por baixo antes de a abertura sair: nenhum quadro fica sem ele.
    introLanded.set(1);
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(onDone)));
  }, [onDone]);

  const start = useCallback(() => {
    if (flow.current.started) return;
    flow.current.started = true;
    SplashScreen.hideAsync().catch(() => undefined);
    const total = scene.script.collapse[1];
    clock.set(withTiming(total, { duration: total, easing: Easing.linear }, ok => {
      if (ok) scheduleOnRN(end);
    }));
  }, [clock, end, scene]);

  // O relógio só anda com a imagem pronta, o destino medido e as peças do painel já montadas:
  // os efeitos delas rodam antes deste, então nada precisa entrar no meio do movimento.
  useEffect(() => {
    if (late || (picture && arrived.header)) start();
  }, [late, picture, arrived, start]);

  // O destino é medido cedo e de novo até perto do recolhimento, para o toque não esperar por ele.
  useEffect(() => {
    aim();
    const again = setInterval(() => {
      if (clock.get() > scene.script.collapse[0] - introTiming.aimUntil) clearInterval(again);
      else aim();
    }, 110);
    const giveUp = setTimeout(() => setLate(true), introTiming.preload);
    return () => {
      clearInterval(again);
      clearTimeout(giveUp);
    };
  }, [aim, clock, scene]);

  // Girar ou redimensionar no meio: vai direto para a tela.
  const [opened] = useState({ width, height });
  useEffect(() => {
    if (opened.width !== width || opened.height !== height) end();
  }, [opened, width, height, end]);

  const leave = () => {
    if (flow.current.leaving || flow.current.ended) return;
    flow.current.leaving = true;
    flow.current.started = true;
    const now = clock.get();
    cancelAnimation(clock);
    clock.set(now);
    skip.set(skipFrom(scene, now, target.get(), words.get()));
    skipClock.set(withTiming(introTiming.skip, { duration: introTiming.skip, easing: Easing.linear }, () => {
      scheduleOnRN(end);
    }));
  };

  const mark = useAnimatedStyle(() => place(pose.get().markX - scene.logo / 2, pose.get().markY - scene.logo / 2, pose.get().markS, pose.get().markO));
  const dot = useAnimatedStyle(() => place(pose.get().dotX - scene.dot / 2, pose.get().dotY - scene.dot / 2, pose.get().dotS, pose.get().dotO));
  // Os textos trocam no mesmo quadro: desenhados duas vezes, a letra engrossa.
  const name = useAnimatedStyle(() => place(pose.get().nameX - words.get().nameW / 2, pose.get().nameY - words.get().nameH / 2, pose.get().nameS, pose.get().nameO * (1 - introLanded.get())));
  const tagline = useAnimatedStyle(() => place(pose.get().tagX - words.get().tagW / 2, pose.get().tagY - words.get().tagH / 2, pose.get().tagS, pose.get().tagO * (1 - introLanded.get())));
  const sized = (text: SharedValue<Size>) => (e: { nativeEvent: { layout: Size } }) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    text.set({ width: w, height: h });
  };

  return (
    <Pressable ref={stage} style={styles.stage} onPress={leave} accessibilityRole="button" accessibilityLabel="Pular abertura">
      <StatusBar style="light" />
      <Panel pose={pose} header={arrived.header} width={width} height={height} />
      {!short && <Ear scene={scene} clock={clock} skip={skip} skipClock={skipClock} pose={pose} onReady={() => setPicture(true)} />}
      <Animated.View pointerEvents="none" style={[styles.at, mark]}>
        <Svg width={scene.logo} height={scene.logo} viewBox="0 0 100 100">
          <Path d={MARK.helix} fill={BRAND_LIGHT} />
          <Path d={MARK.antihelix} fill={BRAND_LIGHT} />
        </Svg>
      </Animated.View>
      <Animated.View pointerEvents="none" onLayout={sized(nameSize)} style={[styles.at, name]}>
        <Text allowFontScaling={false} style={[styles.name, { fontSize: scene.nameSize, lineHeight: scene.nameSize * 1.28, letterSpacing: scene.nameSize * -0.03 }]}>{BRAND_NAME}</Text>
      </Animated.View>
      <Animated.View pointerEvents="none" onLayout={sized(tagSize)} style={[styles.at, { maxWidth: width - 32 }, tagline]}>
        <Text style={[typography.bodyMedium, styles.tagline, { color: colors.onIntroMuted, fontSize: scene.tagSize, lineHeight: scene.tagSize * 1.46 }]}>{t.tagline}</Text>
      </Animated.View>
      {/* O mesmo ponto do primeiro ao último quadro. */}
      <Animated.View pointerEvents="none" style={[styles.at, { width: scene.dot, height: scene.dot, borderRadius: scene.dot / 2, backgroundColor: colors.lime }, dot]} />
    </Pressable>
  );
}

function place(x: number, y: number, scale: number, opacity: number) {
  'worklet';
  return { opacity, transform: [{ translateX: x }, { translateY: y }, { scale }] };
}

/**
 * O verde da tela. Enquanto recolhe, a parte de cima vira um véu que se abre sobre
 * o cabeçalho real e o resto sobe em janelas, sem passar na frente do conteúdo dele.
 */
function Panel({ pose, header, width, height }: { pose: SharedValue<Pose>; header: Target['header']; width: number; height: number }) {
  const { colors } = useTheme();
  const whole = useAnimatedStyle(() => ({ opacity: header ? (pose.get().collapse > 0 ? 0 : 1) : 1 - span(pose.get().collapse, [0.1, 0.9]) }));
  const veil = useAnimatedStyle(() => ({ opacity: 1 - span(pose.get().collapse, [introTiming.contentAt, 0.96]) }));
  if (!header) return <Animated.View pointerEvents="none" style={[styles.cover, { backgroundColor: BRAND_GREEN }, whole]} />;

  const x = header.x;
  const bottom = PixelRatio.roundToNearestPixel(header.y + header.height);
  const strip = bottom - HEADER_RADIUS;
  const corner = { pose, bottom, height, wide: width - x, tint: colors.headerBg };
  return (
    <View pointerEvents="none" style={styles.cover}>
      <Animated.View style={[styles.at, { width, height: strip, backgroundColor: BRAND_GREEN }, veil]} />
      <Animated.View style={[styles.at, { left: x + HEADER_RADIUS, right: HEADER_RADIUS, top: strip, height: HEADER_RADIUS, backgroundColor: BRAND_GREEN }, veil]} />
      {x > 0 && <Animated.View style={[styles.at, { width: x, top: strip, height: height - strip, backgroundColor: BRAND_GREEN }, veil]} />}
      <Corner {...corner} left={x} top={strip} />
      <Corner {...corner} left={width - HEADER_RADIUS} top={strip} flip />
      <Window {...corner} left={x} top={bottom} width={width - x} tall={height - bottom} />
      <Animated.View style={[styles.cover, { backgroundColor: BRAND_GREEN }, whole]} />
    </View>
  );
}

/**
 * Canto do cabeçalho. Só a sobra fora da curva é pintada, e some quando a borda do
 * painel chega: o que estiver dentro da curva, como um botão, nunca fica cortado.
 */
function Corner({ pose, bottom, height, tint, left, top, flip = false }: {
  pose: SharedValue<Pose>; bottom: number; height: number; tint: string; left: number; top: number; flip?: boolean;
}) {
  const r = HEADER_RADIUS;
  const drop = height + r - bottom;
  const solid = useAnimatedStyle(() => ({ opacity: pose.get().collapse <= introTiming.contentAt ? 1 : 0 }));
  const veil = useAnimatedStyle(() => ({ opacity: 1 - span(pose.get().collapse, [introTiming.contentAt, 0.96]) }));
  const outside = useAnimatedStyle(() => ({ opacity: Math.min(1, ((1 - pose.get().collapse) * drop) / r) }));
  const piece = (fill: string) => <Svg width={r} height={r}><Path d={`M0 0A${r} ${r} 0 0 0 ${r} ${r}L0 ${r}Z`} fill={fill} /></Svg>;
  return (
    <View style={[styles.at, { left, top, width: r, height: r, transform: [{ scaleX: flip ? -1 : 1 }] }]}>
      <Animated.View style={[styles.cover, { borderBottomLeftRadius: r, backgroundColor: BRAND_GREEN }, veil]} />
      <Animated.View style={[styles.cover, outside]}>
        {piece(tint)}
        <Animated.View style={[styles.cover, veil]}>{piece(BRAND_GREEN)}</Animated.View>
      </Animated.View>
      <Animated.View style={[styles.cover, { backgroundColor: BRAND_GREEN }, solid]} />
    </View>
  );
}

/** Recorte por onde se vê o painel subindo. */
function Window({ pose, bottom, height, wide, tint, left, top, width, tall }: {
  pose: SharedValue<Pose>; bottom: number; height: number; wide: number; tint: string;
  left: number; top: number; width: number; tall: number;
}) {
  const depth = height + HEADER_RADIUS;
  // A borda de baixo começa fora da tela e para exatamente na do cabeçalho.
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: mix(0, bottom - depth, pose.get().collapse) }] }));
  const veil = useAnimatedStyle(() => ({ opacity: 1 - span(pose.get().collapse, [introTiming.contentAt, 0.96]) }));
  return (
    <View style={{ position: 'absolute', left, top, width, height: tall, overflow: 'hidden' }}>
      <Animated.View style={[styles.panel, { left: 0, top: -top, width: wide, height: depth, backgroundColor: tint }, motion]}>
        <Animated.View style={[styles.cover, { backgroundColor: BRAND_GREEN }, veil]} />
      </Animated.View>
    </View>
  );
}

/** A orelha 3D, revelada a partir do ponto por uma máscara circular de borda macia. */
function Ear({ scene, clock, skip, skipClock, pose, onReady }: {
  scene: Scene; clock: SharedValue<number>; skip: SharedValue<Skip | null>; skipClock: SharedValue<number>; pose: SharedValue<Pose>; onReady: () => void;
}) {
  const { colors } = useTheme();
  const { unit, script } = scene;
  const cx = scene.width / 2;
  const cy = scene.height / 2;
  // Do ponto até o canto mais distante da orelha, já descontando a borda macia.
  const reach = (Math.hypot(INTRO_CORE.x, 600 - INTRO_CORE.y) * unit) / SOFT;
  const open = (now: number) => {
    'worklet';
    // A luz caminha pela orelha; quem entra com a curva de entrada é a escala dela.
    return Math.max(0.02, bezier(curves.move, span(now, script.reveal)));
  };
  const lens = useAnimatedStyle(() => ({ opacity: clock.get() > script.reveal[0] ? pose.get().earO : 0, transform: [{ scale: open(clock.get()) }] }));
  // Desfaz a escala da máscara: só a luz anda, a orelha fica no lugar.
  const still = useAnimatedStyle(() => ({ transform: [{ scale: 1 / open(clock.get()) }] }));
  const ear = useAnimatedStyle(() => {
    const { earX, earY, earSX, earSY } = pose.get();
    const near = mix(0.96, 1, bezier(curves.enter, span(clock.get(), script.reveal)));
    // A orelha cresce em volta do ponto, não do próprio meio.
    const ox = (200 - INTRO_CORE.x) * unit * (near - 1);
    const oy = (300 - INTRO_CORE.y) * unit * (near - 1);
    return { transform: [{ translateX: earX - cx + ox }, { translateY: earY - cy + oy }, { scaleX: earSX * near }, { scaleY: earSY * near }] };
  });
  const rim = useAnimatedStyle(() => ({ opacity: 1 - span(clock.get(), [script.reveal[1] - 40, script.reveal[1]]) }));
  const ring = useAnimatedStyle(() => {
    const p = span(clock.get(), script.reveal);
    const gone = skip.get() ? 1 - Math.min(1, skipClock.get() / introTiming.skipFade) : 1;
    // Acompanha a borda da máscara e some antes de ela terminar.
    return { opacity: 0.36 * Math.min(1, p * 6) * (1 - span(p, [0.45, 0.86])) * gone, transform: [{ scale: open(clock.get()) }] };
  });
  const glow = useAnimatedStyle(() => {
    const on = bezier(curves.enter, span(clock.get(), [120, 520])) * (1 - span(clock.get(), [script.morph[0], script.morph[1]]));
    const gone = skip.get() ? 1 - Math.min(1, skipClock.get() / introTiming.skipFade) : 1;
    return { opacity: on * gone * 0.5, transform: [{ translateX: pose.get().dotX - cx }, { translateY: pose.get().dotY - cy }] };
  });
  const halo = scene.dot * 5;
  const ringSize = 420 * unit;

  return (
    <View pointerEvents="none" style={styles.cover}>
      <Animated.View style={[styles.lens, { left: cx - reach, top: cy - reach, width: reach * 2, height: reach * 2 }, lens]}>
        <View style={[styles.cover, { borderRadius: reach, overflow: 'hidden' }]}>
        <Animated.View style={[styles.cover, still]}>
          <Animated.View style={[styles.at, { left: reach - 200 * unit, top: reach - 300 * unit, width: 400 * unit, height: 600 * unit }, ear]}>
            <Image source={EAR} onLoad={onReady} fadeDuration={0} resizeMode="stretch" style={styles.image} />
          </Animated.View>
        </Animated.View>
        </View>
        {/* Passa um pouco do recorte, para a borda dele não virar um fio. */}
        <Animated.View style={[styles.rim, rim]}>
          <Svg width="100%" height="100%" viewBox="-3 -3 106 106">
            <Defs><RadialGradient id="intro-rim" cx="50" cy="50" r="52.5" gradientUnits="userSpaceOnUse">
              <Stop offset={0.44} stopColor={BRAND_GREEN} stopOpacity={0} />
              <Stop offset={0.69} stopColor={BRAND_GREEN} stopOpacity={0.55} />
              <Stop offset={0.91} stopColor={BRAND_GREEN} stopOpacity={1} />
              <Stop offset={1} stopColor={BRAND_GREEN} stopOpacity={1} />
            </RadialGradient></Defs>
            <Circle cx={50} cy={50} r={52.5} fill="url(#intro-rim)" />
          </Svg>
        </Animated.View>
      </Animated.View>
      {introRings.map((_, i) => <Points key={i} index={i} scene={scene} clock={clock} skip={skip} />)}
      <Animated.View style={[styles.at, { left: cx - ringSize, top: cy - ringSize, width: ringSize * 2, height: ringSize * 2 }, ring]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100"><Circle cx={50} cy={50} r={49.6} fill="none" stroke={BRAND_LIGHT} strokeWidth={0.22} /></Svg>
      </Animated.View>
      <Animated.View style={[styles.at, { left: cx - halo / 2, top: cy - halo / 2, width: halo, height: halo }, glow]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs><RadialGradient id="intro-glow" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
            <Stop offset={0.1} stopColor={colors.lime} stopOpacity={0.5} />
            <Stop offset={1} stopColor={colors.lime} stopOpacity={0} />
          </RadialGradient></Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#intro-glow)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Um grupo de pontos do atlas. Acende na vez dele, do centro para fora. */
function Points({ index, scene, clock, skip }: { index: number; scene: Scene; clock: SharedValue<number>; skip: SharedValue<Skip | null> }) {
  const { unit, script } = scene;
  const [from, to] = script.points;
  const at = from + ((to - from - 200) * index) / (introRings.length - 1);
  const motion = useAnimatedStyle(() => {
    const now = clock.get();
    const on = bezier(curves.enter, span(now, [at, at + 200]));
    return { opacity: skip.get() ? 0 : 0.62 * on * (1 - span(now, [script.morph[0], script.morph[0] + 130])), transform: [{ scale: mix(0.985, 1, on) }] };
  });
  const d = Math.max(3.4, 5 * unit);
  return (
    <Animated.View style={[styles.cover, motion]}>
      {introRings[index].map(({ x, y }) => (
        <View key={x + '/' + y} style={[styles.at, {
          width: d, height: d, borderRadius: d / 2, backgroundColor: BRAND_LIGHT,
          left: scene.width / 2 + (x - INTRO_CORE.x) * unit - d / 2, top: scene.height / 2 + (y - INTRO_CORE.y) * unit - d / 2,
        }]} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  at: { position: 'absolute', left: 0, top: 0 },
  cover: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  stage: { ...StyleSheet.absoluteFill, zIndex: 100, overflow: 'hidden' },
  lens: { position: 'absolute' },
  rim: { position: 'absolute', left: '-3%', top: '-3%', width: '106%', height: '106%' },
  image: { width: '100%', height: '100%' },
  panel: { position: 'absolute', borderBottomLeftRadius: HEADER_RADIUS, borderBottomRightRadius: HEADER_RADIUS, overflow: 'hidden' },
  name: { fontFamily: 'Outfit', fontWeight: '500', color: BRAND_LIGHT },
  tagline: { textAlign: 'center' },
});
