import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { introArrival } from '@/components/brand/introStage';
import { pickLabels } from '@/theme/layout';
import { introTiming, motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

export interface ChartPoint {
  label: string;
  value: number;
}

interface Dot extends ChartPoint { x: number; y: number }

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LABEL = 11;

/** Largura real do gráfico e quanto a fonte do sistema cresceu. */
function useChartBox() {
  const [width, setWidth] = React.useState(0);
  const { fontScale } = useWindowDimensions();
  return {
    width,
    labelH: Math.ceil(LABEL * 1.5 * Math.max(1, fontScale)),
    letter: LABEL * 0.58 * Math.max(1, fontScale),
    onLayout: ({ nativeEvent }: { nativeEvent: { layout: { width: number } } }) => {
      if (nativeEvent.layout.width > 0) setWidth(nativeEvent.layout.width);
    },
  };
}

/** Rótulos do eixo como texto comum: acompanham a fonte do sistema e nunca passam da margem. */
function AxisLabels({ dots, width, letter, color, left = 0 }: { dots: Dot[]; width: number; letter: number; color: string; left?: number }) {
  return (
    <>
      {pickLabels(dots.map(d => ({ x: d.x, width: d.label.length * letter + 4 })), left, width).map(({ index, x, width: w }) => (
        <Text key={index} numberOfLines={1} style={[styles.axis, { color, left: x, width: w }]}>{dots[index].label}</Text>
      ))}
    </>
  );
}

/** Altura da onda, de 0 a 1, em posições fixas. Assim uma série de 7 pontos vira outra de 6 sem emenda. */
const SAMPLES = 97;
function sampleWave(levels: number[]): number[] {
  const count = levels.length;
  if (count < 2) return Array.from({ length: SAMPLES }, () => levels[0] ?? 0);
  return Array.from({ length: SAMPLES }, (_, i) => {
    const at = (i / (SAMPLES - 1)) * (count - 1);
    const from = Math.min(count - 2, Math.floor(at));
    const x = at - from;
    // Mesma curva de sempre, com a tangente deitada em cada ponto: acha t para este x.
    let low = 0;
    let high = 1;
    for (let k = 0; k < 18; k++) {
      const t = (low + high) / 2;
      if (1.5 * t * (1 - t) + t * t * t < x) low = t; else high = t;
    }
    return levels[from] + (levels[from + 1] - levels[from]) * (3 * low * low - 2 * low * low * low);
  });
}

function mixWave(from: number[], to: number[], amount: number): number[] {
  'worklet';
  return to.map((v, i) => from[i] + (v - from[i]) * amount);
}

const fadeIn = (amount: number) => {
  'worklet';
  return Math.max(0, amount - 0.55) / 0.45;
};

/**
 * Gráfico de área do cabeçalho da home. Na abertura a linha se desenha da esquerda para a direita;
 * ao trocar o período, a onda que está na tela se transforma na próxima.
 */
export const DashboardAreaChart: React.FC<{
  data: ChartPoint[];
  height?: number;
}> = ({ data, height = 123 }) => {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { width, labelH, letter, onLayout } = useChartBox();
  const gradientId = 'area' + React.useId().replace(/[^a-z0-9]/gi, '');
  const padX = 9;
  const padTop = 20;
  const floor = height - 9;
  const key = data.map(d => d.label + d.value).join();
  const wave = useMemo(() => {
    const max = Math.max(...data.map((d) => d.value), 1);
    return sampleWave(data.map(d => d.value / max));
  }, [data]);

  // As marcas do período anterior somem enquanto a onda anda; as novas entram quando ela chega.
  const [marks, setMarks] = useState<{ key: string; turn: number; data: ChartPoint[]; old: ChartPoint[] | null }>({ key, turn: 0, data, old: null });
  if (marks.key !== key) setMarks({ key, turn: marks.turn + 1, data, old: marks.data });
  const turn = marks.turn;

  const from = useSharedValue(wave);
  const to = useSharedValue(wave);
  const mix = useSharedValue(1);
  const drawn = useSharedValue(0);
  const waiting = useSharedValue(true);
  // Troca que já começou a andar, e o quanto as marcas dela estavam visíveis ao ser interrompida.
  const live = useSharedValue(turn);
  const left = useSharedValue(1);
  const shownKey = useRef(key);
  useEffect(() => {
    if (shownKey.current === key) return;
    shownKey.current = key;
    // Parte do que está na tela agora, mesmo no meio de outra troca.
    scheduleOnUI((next: number[], still: boolean, nextTurn: number) => {
      'worklet';
      from.set(mixWave(from.get(), to.get(), mix.get()));
      to.set(next);
      left.set(fadeIn(mix.get()));
      live.set(nextTurn);
      mix.set(0);
      mix.set(still ? 1 : withTiming(1, motion.chart));
    }, wave, reduced, turn);
  }, [key, wave, reduced, turn, from, to, mix, live, left]);
  useAnimatedReaction(() => waiting.get() && introArrival.get() >= introTiming.contentAt, (go) => {
    if (!go) return;
    waiting.set(false);
    drawn.set(withTiming(1, motion.chart));
  });

  const span = width - padX * 2;
  const outline = useDerivedValue(() => {
    const levels = mixWave(from.get(), to.get(), mix.get());
    let d = '';
    for (let i = 0; i < levels.length; i++) {
      const x = padX + (i / (levels.length - 1)) * span;
      const y = padTop + (1 - levels[i]) * (floor - padTop);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  });
  // Um limite folgado basta: o traço termina junto com a animação.
  const length = Math.max(1, width + height * data.length * 2);
  const line = useAnimatedProps(() => ({ d: outline.get(), strokeDashoffset: length * (1 - drawn.get()) }));
  const area = useAnimatedProps(() => ({ d: outline.get() + 'L' + (padX + span) + ' ' + floor + 'L' + padX + ' ' + floor + 'Z' }));
  const filled = useAnimatedStyle(() => ({ opacity: Math.max(0, drawn.get() - 0.45) / 0.55 }));
  const entering = useAnimatedStyle(() => ({ opacity: live.get() === turn ? Math.min(fadeIn(drawn.get()), fadeIn(mix.get())) : 0 }));
  const leaving = useAnimatedStyle(() => ({
    opacity: live.get() === turn ? left.get() * Math.max(0, 1 - mix.get() / 0.35) : fadeIn(mix.get()),
  }));

  const place = (series: ChartPoint[]): Dot[] => {
    const max = Math.max(...series.map((d) => d.value), 1);
    return series.map((d, i) => ({
      ...d,
      x: series.length === 1 ? width / 2 : padX + (i / (series.length - 1)) * span,
      y: padTop + (1 - d.value / max) * (floor - padTop),
    }));
  };
  const layer = (series: ChartPoint[]) => {
    const coords = place(series);
    return <>
      <Svg width={width} height={height}>
        {coords.map((p, i) => p.value > 0 && (
          <Line key={'l' + i} x1={p.x} y1={Math.max(6, p.y - 18)} x2={p.x} y2={floor} stroke={colors.lime} strokeOpacity={0.45} strokeWidth={1.2} />
        ))}
        {coords.map((p, i) => p.value > 0
          ? <Circle key={i} cx={p.x} cy={p.y} r={6.5} fill={colors.lime} stroke={colors.onHeader} strokeWidth={2.4} />
          : <Circle key={i} cx={p.x} cy={p.y} r={2.6} fill={colors.headerBg} stroke={colors.lime} strokeWidth={1.8} />)}
      </Svg>
      <AxisLabels dots={coords} width={width} letter={letter} color={colors.onHeaderMuted} />
    </>;
  };

  return (
    <View style={{ width: '100%', height: height + labelH }} onLayout={onLayout}>
      {width > 0 && <>
        <Animated.View style={[styles.layer, filled]}>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor={colors.lime} stopOpacity={0.34} />
                <Stop offset="100%" stopColor={colors.lime} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <AnimatedPath animatedProps={area} fill={'url(#' + gradientId + ')'} />
          </Svg>
        </Animated.View>
        <Svg width={width} height={height} style={styles.layer}>
          <AnimatedPath fill="none" stroke={colors.lime} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={[length, length]} animatedProps={line} />
        </Svg>
        {marks.old && <Animated.View key={'old' + marks.key} pointerEvents="none" style={[styles.marks, leaving]}>{layer(marks.old)}</Animated.View>}
        <Animated.View key={marks.key} style={[styles.marks, entering]}>{layer(marks.data)}</Animated.View>
      </>}
    </View>
  );
};

/**
 * Gráfico longitudinal 0–10 para evolução de dor (EVA), sono, estresse e bem-estar.
 * Representa exclusivamente os dados registrados sem inferir causalidade.
 */
export const EvolutionLineChart: React.FC<{
  title: string;
  subtitle: string;
  data: ChartPoint[];
  strokeColor?: string;
  unit?: string;
}> = ({ title, subtitle, data, strokeColor, unit = '/10' }) => {
  const { colors } = useTheme();
  const { width, labelH, letter, onLayout } = useChartBox();
  const areaId = 'curve' + React.useId().replace(/[^a-z0-9]/gi, '');
  const color = strokeColor ?? colors.accent;
  const height = 132;
  const left = Math.ceil(letter * 2) + 10;
  const padTop = 14;
  const floor = height - 8;

  if (data.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.h3, { color: colors.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 6 }]}>
          Sem registros suficientes para exibir este gráfico.
        </Text>
      </View>
    );
  }

  const latest = data[data.length - 1];
  const right = width - 8;
  const at = (value: number) => padTop + (1 - Math.max(0, Math.min(10, value)) / 10) * (floor - padTop);
  const coords: Dot[] = data.map((d, idx) => ({
    ...d, y: at(d.value),
    x: data.length === 1 ? (left + right) / 2 : left + 6 + (idx / (data.length - 1)) * (right - left - 6),
  }));
  const path = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h3, { color: colors.text }]}>{title}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{subtitle}</Text>
        </View>
        <View style={[styles.latestPill, { backgroundColor: colors.soft }]}>
          <Text style={{ color: colors.heading, fontWeight: '700', fontSize: 13 }}>
            {latest.value}
            {unit}
          </Text>
        </View>
      </View>
      <View style={{ width: '100%', height: height + labelH }} onLayout={onLayout}>
        {width > 0 && <>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id={areaId} x1="0%" x2="0%" y1="0%" y2="100%">
                <Stop offset="0%" stopColor={color} stopOpacity={0.18} />
                <Stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            {[0, 5, 10].map(tick => (
              <Line key={tick} x1={left} x2={right} y1={at(tick)} y2={at(tick)} stroke={colors.border} strokeDasharray="4,4" strokeWidth={1} />
            ))}
            {coords.length > 1 && <Path d={`${path} L${coords[coords.length - 1].x} ${floor} H${coords[0].x} Z`} fill={'url(#' + areaId + ')'} />}
            <Path d={path} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            {coords.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={4.5} fill={colors.surface} stroke={color} strokeWidth={2.5} />)}
          </Svg>
          {[0, 5, 10].map(tick => (
            <Text key={tick} style={[styles.tick, { color: colors.textMuted, width: left - 6, top: at(tick) - labelH / 2 }]}>{tick}</Text>
          ))}
          <AxisLabels dots={coords} width={width} letter={letter} color={colors.textMuted} left={left} />
        </>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0 },
  marks: { ...StyleSheet.absoluteFill },
  axis: { position: 'absolute', bottom: 0, fontFamily: 'Nunito', fontSize: LABEL, lineHeight: LABEL * 1.5, fontWeight: '600', textAlign: 'center' },
  tick: { position: 'absolute', left: 0, fontFamily: 'Nunito', fontSize: LABEL, lineHeight: LABEL * 1.5 },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  latestPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
});
