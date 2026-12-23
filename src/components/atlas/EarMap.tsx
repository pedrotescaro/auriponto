import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Maximize2, Minus, Plus } from 'lucide-react-native';
import { ATLAS_HEIGHT, ATLAS_WIDTH, SVG_VERSION } from '@/data/atlasLocations';
import { useTheme } from '@/theme/ThemeProvider';
import { ease, motion, time } from '@/theme/motion';
import { radius, TOUCH, typography } from '@/theme/tokens';
import { mapLabels, regionShape, zoneShape } from './earSvgPaths';
import { V3_OUTLINE, V3_ZONES } from './geometry/earV3';
import { bounds, pointAt } from './hitTest';
import type { EarAtlasProps } from './types';

const RELIEF = {
  anterior: require('../../../assets/images/ear-anterior.webp'),
  posterior: require('../../../assets/images/ear-posterior.webp'),
};
// Faces internas ficam sobrepostas às externas, então só aparecem em foco.
const PROJECTED = new Set(['AT4', 'TG3', 'TG4']);
// No Android o SVG vira bitmap no tamanho do layout. A folga mantém o zoom nítido.
const CRISP = Platform.OS === 'web' ? 1 : 1.5;
const MAX_ZOOM = 5;
const LABEL_LIMIT = 9;
const clamp = (value: number, min: number, max: number) => {
  'worklet';
  return Math.max(min, Math.min(max, value));
};

export const EarMap: React.FC<EarAtlasProps> = ({
  side, perspective, points, selectedPointIds, highlightedRegion = null, showLabels = true, focusedId,
  clinicalMarkingMode = false, height = 440, interactiveControls = true, focusLift = 0, caption = true, footer, onSelectPoint, onSelectRegion,
}) => {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [size, setSize] = useState({ width: 0, height });
  const [zoomed, setZoomed] = useState(false);
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const from = useSharedValue({ scale: 1, x: 0, y: 0 });
  useAnimatedReaction(() => scale.get() > 1.02, (now, before) => {
    if (before !== null && now !== before) scheduleOnRN(setZoomed, now);
  });

  const markers = useMemo(() => points.flatMap(pt => {
    const coord = pt.coordinates.find(c => c.laterality === side && c.perspective === perspective);
    return coord ? [{
      pt, code: pt.code, x: coord.x * ATLAS_WIDTH, y: coord.y * ATLAS_HEIGHT,
      projected: coord.depth_type !== 'surface', selected: selectedPointIds.includes(pt.id),
    }] : [];
  }), [points, side, perspective, selectedPointIds]);

  const mirrored = side === 'left';
  const travels = interactiveControls && !clinicalMarkingMode;
  // Com a câmera sobre uma região, os códigos vão para o lado dos pontos: nas margens ficariam fora da tela.
  const dense = markers.length > LABEL_LIMIT || (travels && Boolean(highlightedRegion));
  const sideLabels = showLabels && !dense;
  const margin = sideLabels ? 66 : 14;
  const boxWidth = ATLAS_WIDTH + margin * 2;
  const unit = Math.min(size.width / boxWidth, size.height / (ATLAS_HEIGHT + 8)) || 0;
  const originX = (size.width - ATLAS_WIDTH * unit) / 2;
  const originY = (size.height - ATLAS_HEIGHT * unit) / 2;

  const moveTo = useCallback((next: number, x: number, y: number, animate = true) => {
    const s = clamp(next, 1, MAX_ZOOM);
    const limitX = ((s - 1) * size.width) / 2;
    const limitY = ((s - 1) * size.height) / 2 + (s > 1.02 ? focusLift : 0);
    const goX = clamp(x, -limitX, limitX);
    const goY = clamp(y, -limitY, limitY);
    from.set({ scale: s, x: goX, y: goY });
    const go = (v: number) => animate && !reduced ? withTiming(v, motion.camera) : v;
    scale.set(go(s));
    tx.set(go(goX));
    ty.set(go(goY));
  }, [size.width, size.height, focusLift, from, reduced, scale, tx, ty]);

  /** Centraliza um retângulo, em unidades da orelha direita. */
  const frame = useCallback((box: { x: number; y: number; width: number; height: number }, max: number, lift = 0) => {
    if (!unit) return;
    const s = clamp(Math.min(size.width * 0.8 / (box.width * unit), size.height * 0.76 / (box.height * unit)), 1, max);
    const cx = box.x + box.width / 2;
    const x = originX + (mirrored ? ATLAS_WIDTH - cx : cx) * unit;
    const y = originY + (box.y + box.height / 2) * unit;
    moveTo(s, (size.width / 2 - x) * s, (size.height / 2 - y) * s - lift);
  }, [unit, size.width, size.height, originX, originY, mirrored, moveTo]);

  const focused = markers.find(m => m.pt.id === focusedId);
  const focusCode = focused?.code;
  const region = highlightedRegion ? regionShape(highlightedRegion, perspective) : null;

  // Uma câmera só: ponto em foco, depois região, depois a orelha inteira.
  useEffect(() => {
    if (!travels || !unit) return;
    if (focused) {
      const zone = V3_ZONES[focused.code];
      const x = mirrored ? ATLAS_WIDTH - focused.x : focused.x;
      frame(zone ? bounds(zone) : { x, y: focused.y, width: 1, height: 1 }, Math.max(1.75, from.get().scale), focusLift);
    } else if (region) frame(bounds(region), 2.7);
    else moveTo(1, 0, 0);
    // A câmera responde à troca de foco, não a cada nova lista de marcadores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusCode, region, travels, frame]);

  const labels = sideLabels ? mapLabels(markers, side, SVG_VERSION, focusCode) : null;

  const handleTap = (px: number, py: number) => {
    if (!unit) return;
    const s = scale.get();
    const x = ((px - size.width / 2 - tx.get()) / s + size.width / 2 - originX) / unit;
    const y = ((py - size.height / 2 - ty.get()) / s + size.height / 2 - originY) / unit;
    for (const m of markers) {
      const label = labels?.get(m.code);
      if (label && Math.abs(x - label.labelX) < 48 && Math.abs(y - label.labelY) < 26) {
        onSelectPoint?.(m.pt);
        return;
      }
    }
    const code = pointAt(markers.map(m => m.code), mirrored ? ATLAS_WIDTH - x : x, y, clamp(22 / (unit * s), 5, 34));
    const hit = markers.find(m => m.code === code);
    if (!hit) return;
    if (onSelectPoint) onSelectPoint(hit.pt);
    else onSelectRegion?.(hit.pt.region_code);
  };

  const tap = Gesture.Tap().maxDistance(10).runOnJS(true).onEnd((e, ok) => { if (ok) handleTap(e.x, e.y); });
  const pinch = Gesture.Pinch()
    .onUpdate(e => {
      const start = from.get();
      const next = clamp(start.scale * e.scale, 1, MAX_ZOOM);
      const k = next / start.scale;
      const fx = e.focalX - size.width / 2;
      const fy = e.focalY - size.height / 2;
      const lx = ((next - 1) * size.width) / 2;
      const ly = ((next - 1) * size.height) / 2 + focusLift;
      scale.set(next);
      tx.set(clamp(fx - (fx - start.x) * k, -lx, lx));
      ty.set(clamp(fy - (fy - start.y) * k, -ly, ly));
    })
    .onEnd(() => { from.set({ scale: scale.get(), x: tx.get(), y: ty.get() }); });
  const pan = Gesture.Pan()
    .manualActivation(true)
    .onTouchesMove((e, manager) => {
      if (scale.get() > 1.02 && e.numberOfTouches === 1) manager.activate();
      else if (scale.get() <= 1.02) manager.fail();
    })
    .onUpdate(e => {
      const start = from.get();
      const lx = ((start.scale - 1) * size.width) / 2;
      const ly = ((start.scale - 1) * size.height) / 2 + focusLift;
      tx.set(clamp(start.x + e.translationX, -lx, lx));
      ty.set(clamp(start.y + e.translationY, -ly, ly));
    })
    .onEnd(() => { from.set({ scale: scale.get(), x: tx.get(), y: ty.get() }); });
  const gestures = interactiveControls ? Gesture.Simultaneous(pinch, pan, tap) : tap;

  const camera = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }],
  }));

  const zoomBy = (factor: number) => {
    const start = from.get();
    const next = clamp(start.scale * factor, 1, MAX_ZOOM);
    const k = next / start.scale;
    moveTo(next, start.x * k, start.y * k);
  };

  const codesOnMap = showLabels && dense;
  const inRegion = (code: string, regionCode: string) => !highlightedRegion || regionCode === highlightedRegion;
  const zoneCodes = markers.filter(m => zoneShape(m.code, SVG_VERSION)?.kind === 'area' && !PROJECTED.has(m.code));
  const mirror = mirrored ? `translate(${ATLAS_WIDTH} 0) scale(-1 1)` : undefined;
  const stage = { width: boxWidth * unit * CRISP, height: ATLAS_HEIGHT * unit * CRISP };
  const title = caption && (
    <Text style={[typography.label, { fontSize: 12, color: colors.textMuted }]}>
      {mirrored ? 'Esquerda' : 'Direita'} · {perspective === 'anterior' ? 'Anterior' : 'Posterior'}
    </Text>
  );
  // Com os controles de zoom, o título ocupa o espaço livre ao lado deles.
  // Com um ponto aberto, os outros escolhidos recuam para ele se destacar.
  const selectedFill = focused ? 0.34 : 0.78;
  const titleBelow = interactiveControls && !footer;

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.surface }]}>
    {title && !titleBelow && <View style={styles.title}>{title}</View>}
    <View style={{ height, overflow: 'hidden' }}
      onLayout={e => {
        const { width, height: h } = e.nativeEvent.layout;
        setSize(old => old.width === width && old.height === h ? old : { width, height: h });
      }}>
      <GestureDetector gesture={gestures}>
        <View style={StyleSheet.absoluteFill} collapsable={false}
          accessible accessibilityRole="image"
          accessibilityLabel={`Orelha ${mirrored ? 'esquerda' : 'direita'}, face ${perspective}. ${markers.length} pontos. Use a lista abaixo para abrir cada um.`}>
          {unit > 0 && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, camera]}>
            <Image source={RELIEF[perspective]} resizeMode="stretch" fadeDuration={0} style={{
              position: 'absolute', left: originX, top: originY,
              width: ATLAS_WIDTH * unit, height: ATLAS_HEIGHT * unit,
              transform: [{ scaleX: mirrored ? -1 : 1 }],
            }} />
            <View style={{
              position: 'absolute', left: originX - margin * unit, top: originY, ...stage,
              transform: [{ scale: 1 / CRISP }], transformOrigin: 'top left',
            }}>
              <Svg width="100%" height="100%" viewBox={`${-margin} 0 ${boxWidth} ${ATLAS_HEIGHT}`}>
                <G transform={mirror}>
                  {region && perspective === 'anterior' &&
                    <Path d={V3_OUTLINE + region} fill={colors.earDim} fillRule="evenodd" />}
                  {zoneCodes.map(m => {
                    const on = inRegion(m.code, m.pt.region_code);
                    return <Path key={m.code} d={V3_ZONES[m.code]} strokeLinejoin="round"
                      fill={m.selected && m !== focused ? colors.lime : colors.earLine}
                      fillOpacity={m.selected && m !== focused ? selectedFill : highlightedRegion && on ? 0.16 : 0}
                      stroke={colors.earLine} strokeOpacity={on ? (highlightedRegion ? 0.95 : 0.62) : 0.25}
                      strokeWidth={highlightedRegion && on ? 1 : 0.8} />;
                  })}
                  {markers.map(m => {
                    const zone = m.selected && m !== focused ? zoneShape(m.code, SVG_VERSION) : null;
                    if (!zone || (zone.kind === 'area' && !PROJECTED.has(m.code))) return null;
                    return <Path key={m.code} d={zone.d} fill={zone.kind === 'area' ? colors.lime : 'none'} fillOpacity={selectedFill}
                      stroke={colors.lime} strokeWidth={zone.kind === 'line' ? 9 : 0} strokeOpacity={selectedFill} strokeLinecap="round" />;
                  })}
                </G>
                {labels && markers.map(m => {
                  const label = labels.get(m.code);
                  return label && <Path key={m.code} d={`M${m.x} ${m.y}L${label.endX} ${label.labelY}`}
                    stroke={colors.text} strokeOpacity={m.selected ? 0.7 : 0.3} strokeWidth={1.1} />;
                })}
                {markers.map(m => {
                  const on = inRegion(m.code, m.pt.region_code);
                  const r = dense ? (m.selected ? 3.6 : 2.5) : 6;
                  return <G key={m.pt.id} opacity={on ? 1 : 0.22}>
                    <Circle cx={m.x} cy={m.y} r={r} fill={m.projected ? colors.earLine : colors.earInk}
                      stroke={m.projected ? colors.earInk : colors.earLine} strokeWidth={m.projected ? r * 0.55 : dense ? 0.7 : 2} />
                  </G>;
                })}
                {codesOnMap && markers.map(m => {
                  const show = m !== focused && (m.selected || (highlightedRegion && m.pt.region_code === highlightedRegion));
                  if (!show) return null;
                  const fontSize = /[a-z]/.test(m.code) ? 5.6 : 7.4;
                  const common = { x: m.x, y: m.y - 4.4, fontSize, fontFamily: 'Nunito', fontWeight: '800' as const, textAnchor: 'middle' as const };
                  return <G key={m.code}>
                    <SvgText {...common} fill="none" stroke={colors.earHalo} strokeWidth={2.2} strokeLinejoin="round" strokeOpacity={0.92}>{m.code}</SvgText>
                    <SvgText {...common} fill={colors.earInk}>{m.code}</SvgText>
                  </G>;
                })}
                {labels && markers.map(m => {
                  const label = labels.get(m.code);
                  if (!label) return null;
                  const { labelX, labelY } = label;
                  const pending = m.pt.review_status !== 'verified';
                  const lit = m.selected && (!focused || m === focused);
                  return <G key={m.pt.id}>
                    <Rect x={labelX - 43} y={labelY - 18} width={86} height={36} rx={13}
                      fill={lit ? colors.lime : colors.surface} stroke={lit ? colors.lime : pending && !m.selected ? colors.warning : colors.borderStrong} strokeWidth={1.4} />
                    <SvgText fontFamily="Nunito" fontWeight="800" x={labelX} y={labelY + 6.5} textAnchor="middle"
                      fontSize={Math.min(19, 124 / m.code.length)} fill={lit ? colors.onLime : colors.text}>{m.code}</SvgText>
                  </G>;
                })}
              </Svg>
            </View>
            {focused && <FocusZone key={focused.pt.id} code={focused.code} x={focused.x} y={focused.y} mirrored={mirrored}
              unit={unit} originX={originX} originY={originY} reduced={reduced} />}
          </Animated.View>}
        </View>
      </GestureDetector>
    </View>
      {(interactiveControls || footer) && <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={{ flex: 1, minWidth: 120 }}>{footer ?? title}</View>
        {interactiveControls && <View style={{ flexDirection: 'row' }}>
        <Control label="Aumentar zoom" onPress={() => zoomBy(1.5)}><Plus size={18} color={colors.text} /></Control>
        <Control label="Reduzir zoom" disabled={!zoomed} onPress={() => zoomBy(1 / 1.5)}><Minus size={18} color={colors.text} /></Control>
        <Control label="Ver a orelha inteira" disabled={!zoomed} onPress={() => moveTo(1, 0, 0)}><Maximize2 size={16} color={colors.text} /></Control>
        </View>}
      </View>}
    </View>
  );
};

function Control({ label, onPress, disabled, children }: React.PropsWithChildren<{ label: string; onPress: () => void; disabled?: boolean }>) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ disabled }} style={({ pressed }) => [styles.control, { opacity: disabled ? 0.38 : pressed ? 0.55 : 1 }]}>
      {children}
    </Pressable>
  );
}

/** A zona acende e um único anel se abre a partir do ponto. */
function FocusZone({ code, x, y, mirrored, unit, originX, originY, reduced }: {
  code: string; x: number; y: number; mirrored: boolean; unit: number; originX: number; originY: number; reduced: boolean;
}) {
  const { colors } = useTheme();
  const light = useSharedValue(reduced ? 1 : 0);
  const ring = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    light.set(withTiming(1, motion.slide));
    ring.set(withDelay(time.press, withTiming(1, { duration: 700, easing: ease.out })));
  }, [light, ring, reduced]);
  const zoneMotion = useAnimatedStyle(() => ({ opacity: light.get() }));
  const dotMotion = useAnimatedStyle(() => ({ transform: [{ scale: 0.4 + 0.6 * light.get() }], opacity: light.get() }));
  const ringMotion = useAnimatedStyle(() => ({ transform: [{ scale: 0.3 + ring.get() * 1.7 }], opacity: ring.get() === 0 ? 0 : (1 - ring.get()) * 0.9 }));

  const shape = zoneShape(code, SVG_VERSION);
  const pad = shape?.kind === 'line' ? 8 : 3;
  const box = shape && bounds(shape.d);
  const left = box ? (mirrored ? ATLAS_WIDTH - box.x - box.width : box.x) - pad : 0;
  const cx = originX + x * unit;
  const cy = originY + y * unit;
  // O ponto não cresce com a unidade do mapa: continua legível em telas pequenas.
  const dot = Math.max(9, 11 * unit);
  return (
    <>
      {shape && box && <Animated.View style={[{
        position: 'absolute', left: originX + left * unit, top: originY + (box.y - pad) * unit,
        width: (box.width + pad * 2) * unit * 2, height: (box.height + pad * 2) * unit * 2,
      }, { transformOrigin: 'top left' }, zoneMotion, styles.half]}>
        <Svg width="100%" height="100%" viewBox={`${left} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}`}>
          <G transform={mirrored ? `translate(${ATLAS_WIDTH} 0) scale(-1 1)` : undefined}>
            <Path d={shape.d} fill={shape.kind === 'area' ? colors.lime : 'none'} fillOpacity={0.9} strokeLinejoin="round" strokeLinecap="round"
              stroke={shape.kind === 'area' ? colors.earInk : colors.lime} strokeWidth={shape.kind === 'area' ? 1.1 : 11} />
          </G>
        </Svg>
      </Animated.View>}
      <Animated.View style={[styles.ring, { borderColor: colors.earInk, left: cx - dot * 1.5, top: cy - dot * 1.5, width: dot * 3, height: dot * 3, borderRadius: dot * 1.5 }, ringMotion]} />
      <Animated.View style={[styles.dot, { backgroundColor: colors.earInk, borderColor: colors.earLine, left: cx - dot / 2, top: cy - dot / 2, width: dot, height: dot, borderRadius: dot / 2, borderWidth: dot * 0.18 }, dotMotion]} />
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', borderRadius: radius.xl, overflow: 'hidden' },
  half: { transform: [{ scale: 0.5 }] },
  ring: { position: 'absolute', borderWidth: 2 },
  dot: { position: 'absolute' },
  title: { paddingTop: 14, paddingHorizontal: 16 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', borderTopWidth: 1, paddingLeft: 14, paddingRight: 4 },
  control: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
});
