import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Stop, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Minus, Plus, RotateCcw } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { ATLAS_HEIGHT, ATLAS_WIDTH } from '@/data/atlasLocations';
import { earGeometry, mapLabels } from './earSvgPaths';
import { ZONE_PATHS } from './geometry/earV2';
import type { EarAtlasProps } from './types';

function svgPressProps(handler?: () => void): Record<string, unknown> {
  if (!handler) return {};
  if (Platform.OS === 'web') {
    return { onPress: null, onClick: handler, style: { cursor: 'pointer' } };
  }
  return { onPress: handler };
}

// Mapas antigos. Só desenham registros de sessão feitos antes da versão atual.
export const HistoricEar: React.FC<EarAtlasProps & { version: string }> = ({
  version,
  side,
  perspective,
  points,
  selectedPointIds,
  highlightedRegion = null,
  showLabels = true,
  focusedId,
  clinicalMarkingMode = false,
  height = 440,
  interactiveControls = true,
  onSelectPoint,
  onSelectRegion,
}) => {
  const { colors, isDark } = useTheme();
  const uid = React.useId().replace(/[^a-z0-9]/gi, '');
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.max(1, Math.min(4, savedScale.get() * e.scale));
      if (next <= 1.02) {
        translateX.set(0);
        translateY.set(0);
        savedX.set(0);
        savedY.set(0);
      }
      scale.set(next);
    })
    .onEnd(() => {
      savedScale.set(scale.get());
    });

  const panGesture = Gesture.Pan()
    .manualActivation(true)
    .onTouchesMove((_, manager) => {
      if (scale.get() > 1.02) manager.activate();
      else manager.fail();
    })
    .onUpdate((e) => {
      if (scale.get() <= 1.02) return;
      translateX.set(savedX.get() + e.translationX);
      translateY.set(savedY.get() + e.translationY);
    })
    .onEnd(() => {
      savedX.set(translateX.get());
      savedY.set(translateY.get());
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDelay(230)
    .maxDistance(12)
    .onEnd(() => {
      if (scale.get() > 1.2) {
        scale.set(withSpring(1));
        savedScale.set(1);
        translateX.set(withSpring(0));
        translateY.set(withSpring(0));
        savedX.set(0);
        savedY.set(0);
      } else {
        scale.set(withSpring(2.1));
        savedScale.set(2.1);
      }
    });

  const composed = Gesture.Simultaneous(pinchGesture, panGesture, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.get() },
      { translateY: translateY.get() },
      { scale: scale.get() },
    ],
  }));

  const zoomIn = () => {
    const next = Math.min(4, savedScale.get() + 0.45);
    scale.set(withSpring(next));
    savedScale.set(next);
  };
  const zoomOut = () => {
    const next = Math.max(1, savedScale.get() - 0.45);
    scale.set(withSpring(next));
    savedScale.set(next);
    if (next <= 1.02) {
      translateX.set(withSpring(0));
      translateY.set(withSpring(0));
      savedX.set(0);
      savedY.set(0);
    }
  };
  const resetZoom = () => {
    scale.set(withSpring(1));
    savedScale.set(1);
    translateX.set(withSpring(0));
    translateY.set(withSpring(0));
    savedX.set(0);
    savedY.set(0);
  };

  // Filtra apenas pontos com coordenadas na perspectiva atual
  const visiblePoints = points
    .map((pt) => {
      const coord = pt.coordinates.find(
        (c) => c.laterality === side && c.perspective === perspective
      );
      if (!coord) return null;
      return { pt, coord };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const anatomy = earGeometry(version);
  const mirror = side === 'left' ? 'translate(400 0) scale(-1 1)' : undefined;
  const anterior = perspective === 'anterior';
  const outline = anterior ? anatomy.EAR_ANTERIOR_OUTLINE : anatomy.EAR_POSTERIOR_OUTLINE;
  const modern = version === 'pinnalume-ear-v2';
  const layers = {
    skin: ['#FBD9BB', '#E9A780', '#F9CCAE'],
    ridge: ['#E69E79', '#FFE1C4', '#E8A07D'],
    fold: ['#B96952', '#E7A280', '#F2B997'],
    bowl: ['#A95645', '#D88769', '#F1B493'],
  };
  const fill = (key: keyof typeof layers) => 'url(#' + uid + key + ')';
  const regions = { HX: 'ridge', SF: 'fold', TF: 'fold', CO: 'bowl', TG: 'ridge', AT: 'ridge', AH: 'ridge', LO: 'skin', PR: 'skin', R: 'ridge' } as const;
  const markers = visiblePoints.map(({ pt, coord }) => {
    const x = coord.x * ATLAS_WIDTH;
    const y = coord.y * ATLAS_HEIGHT;
    const selected = selectedPointIds.includes(pt.id);
    const pending = pt.review_status !== 'verified';
    const color = selected ? colors.earInk : coord.depth_type === 'surface' ? '#0955A0' : '#643A93';
    return { pt, code: pt.code, coord, x, y, selected, pending, color };
  });

  const dense = markers.length > 18;
  const labels = mapLabels(markers, side, version, markers.find(m => m.pt.id === focusedId)?.code);
  const plotted = markers.map(m => {
    const label = showLabels && labels.get(m.code);
    const nearest = markers.reduce((min, other) => m === other ? min : Math.min(min, Math.hypot(m.x - other.x, m.y - other.y)), 40);
    return { ...m, labelled: Boolean(label), ...(label || { labelX: 0, labelY: 0, endX: 0 }),
      hit: Math.min(19, nearest / 2), size: Math.min(dense ? 6.5 : 9, nearest * 0.41) };
  }).sort((a, b) => Number(a.selected) - Number(b.selected));

  return (
    <View style={[styles.wrapper, { height, backgroundColor: colors.surface }]}>
      <View pointerEvents="none" style={styles.orientationBadge}>
        <Text style={[styles.orientationText, { color: colors.textSecondary }]}>
          {side === 'right' ? 'Direita' : 'Esquerda'} · {anterior ? 'Anterior' : 'Posterior'}
        </Text>
      </View>
      {interactiveControls ? (
        <View style={styles.controlsCol}>
          <Pressable
            onPress={zoomIn}
            accessibilityLabel="Aumentar zoom"
            style={[styles.ctrlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Plus size={16} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={zoomOut}
            accessibilityLabel="Reduzir zoom"
            style={[styles.ctrlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Minus size={16} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={resetZoom}
            accessibilityLabel="Resetar zoom"
            style={[styles.ctrlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <RotateCcw size={15} color={colors.text} />
          </Pressable>
        </View>
      ) : null}

      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.canvas, { marginBottom: interactiveControls ? 52 : 0, marginTop: 18 }, animatedStyle]}>
          <Svg width="100%" height="100%" viewBox={showLabels ? '-66 0 532 600' : '-16 0 432 600'}>
            <Defs>
              {Object.entries(layers).map(([key, tones]) => (
                <LinearGradient id={uid + key} key={key} x1="0%" x2="100%" y1="0%" y2="24%">
                  {tones.map((tone, i) => <Stop key={tone} stopColor={tone} offset={i * 50 + '%'} />)}
                </LinearGradient>
              ))}
            </Defs>
            <G transform={mirror}>
              <Path d={outline} fill={fill('skin')} stroke="#A46248" strokeWidth={2}
                {...svgPressProps(!anterior && onSelectRegion ? () => onSelectRegion('PR') : undefined)} />
              {anterior ? (
                <>
                  {anatomy.ANTERIOR_REGION_PATHS.map(({ code, d }) => (
                    <Path key={code} d={d} fill={highlightedRegion === code ? colors.lime : fill(regions[code])}
                      stroke={highlightedRegion === code ? colors.earInk : '#AB654B'}
                      strokeWidth={highlightedRegion === code ? 3 : 1.3} strokeOpacity={highlightedRegion === code ? 1 : 0.6}
                      {...svgPressProps(onSelectRegion ? () => onSelectRegion(code) : undefined)} />
                  ))}
                  <Path d={anatomy.HELIX_ROOT_PATH} stroke="#A35643" strokeWidth={3} fill="none" pointerEvents="none" />
                  {modern && <G pointerEvents="none">
                    <Path d="M266 302 C238 310 247 339 273 342 Q284 328 266 302Z" fill="#823F32" />
                    <Path d="M109 145 Q166 20 285 63 M134 364 Q111 297 144 201 M171 432 Q217 448 258 424" fill="none" stroke="#FFF4DE" strokeWidth={6} strokeOpacity={0.54} strokeLinecap="round"/>
                  </G>}
                </>
              ) : (
                <>
                {modern && <Path d="M266 69 Q345 202 298 291 Q293 393 257 528" stroke="#BB755A" strokeWidth={6} fill="none"
                  {...svgPressProps(onSelectRegion ? () => onSelectRegion('R') : undefined)} />}
                <Path d={anatomy.POSTERIOR_GROOVE_PATH} stroke="#BE7255" strokeWidth={22}
                  fill="none" strokeLinecap="round" pointerEvents="none"/>
                </>
              )}
              {modern && markers.map(({ pt, color }) => ZONE_PATHS[pt.code] ? (
                <Path key={pt.id} d={ZONE_PATHS[pt.code]} fill="none" stroke={color} strokeOpacity={0.34}
                  strokeWidth={20} strokeLinecap="round" {...svgPressProps(onSelectPoint ? () => onSelectPoint(pt) : undefined)} />
              ) : null)}
            </G>
            {showLabels && plotted.filter(m => m.labelled).map(({ pt, x, y, endX, labelY, selected, color }) => (
              <Line key={pt.id} x1={x} y1={y} x2={endX} y2={labelY} pointerEvents="none"
                stroke={isDark ? colors.text : color} strokeWidth={selected ? 3 : 1.5} opacity={selected ? 1 : 0.66} />
            ))}
            {plotted.map(({ pt, coord, x, y, selected, pending, color, labelX, labelY, labelled, hit, size }) => (
              <G key={coord.id} {...svgPressProps(onSelectPoint ? () => onSelectPoint(pt) : undefined)}
                opacity={clinicalMarkingMode && pending ? 0.55 : 1}>
                {selected && <Circle cx={x} cy={y} r={Math.min(16, hit)} stroke={colors.earInk} strokeWidth={2.5} fill={colors.lime} />}
                <Circle cx={x} cy={y} r={hit} fill="transparent"/>
                {coord.depth_type === 'surface' ? (
                  <Circle cx={x} cy={y} r={size} fill={color} stroke="white" strokeWidth={dense ? 1.6 : 2.5}/>
                ) : (
                  <Path d={`M${x} ${y-size}L${x+size} ${y} ${x} ${y+size} ${x-size} ${y}Z`} fill={color} stroke="white" strokeWidth={dense ? 1.5 : 2}/>
                )}
                {labelled && <G>
                  <Rect x={labelX - 46} y={labelY - 29} width={92} height={58} fill="transparent"/>
                  <Rect x={labelX - 43} y={labelY - 19} width={86} height={38} rx={12}
                    fill={selected ? colors.lime : colors.surface} stroke={selected ? colors.earInk : pending ? colors.warning : colors.borderStrong} strokeWidth={1.6}/>
                  <SvgText fontFamily="Nunito" x={labelX} y={labelY + 7} fontSize={Math.min(21, 132 / pt.code.length)}
                    fill={selected ? colors.onLime : pending ? colors.warning : colors.text}
                    fontWeight="700" textAnchor="middle">{pt.code}</SvgText>
                </G>}
              </G>
            ))}
          </Svg>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderRadius: radius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  canvas: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orientationBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,

  },
  orientationText: {
    fontSize: 11,
    fontWeight: '700',
  },
  controlsCol: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    zIndex: 10,
    gap: 8,
  },
  ctrlBtn: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
