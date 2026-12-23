import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { BookOpen, ShieldCheck } from 'lucide-react-native';
import { PointList } from '@/components/atlas/PointList';
import { AuriLogo } from '@/components/brand/AuriLogo';
import { ProtocolRow } from '@/components/protocols/ProtocolRow';
import { Button, Card, Notice } from '@/components/ui';
import { placePoint, pointNames } from '@/data/protocolSearch';
import type { RagResponse } from '@/services/rag/educationalRag';
import { motion } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { TOUCH, radius, typography } from '@/theme/tokens';
import type { AuricularPoint, Protocol } from '@/types/domain';
import { AssistantEar } from './AssistantEar';

const PENDING_NOTE = 'Parte desta resposta ainda está em revisão clínica: use para estudo.';

export function Bubble({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.bubble, { backgroundColor: colors.neutralFill }]}>
      <Text style={[typography.body, { color: colors.onNeutralFill }]}>{text}</Text>
    </View>
  );
}

/** Uma resposta: aviso, texto, pontos na orelha, protocolos e fontes, nessa ordem. */
export function AssistantReply({ reply, catalog, protocols, earBeside, activeId, onActive, onAsk, last }: {
  reply: RagResponse | null; catalog: Map<string, AuricularPoint>; protocols: Protocol[];
  /** No computador a orelha fica ao lado da conversa. */
  earBeside: boolean;
  activeId: string | null; onActive: (id: string | null) => void; onAsk: (question: string) => void; last: boolean;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  if (!reply) return <Row><Thinking /></Row>;

  const protocol = protocols.find((p) => p.id === reply.protocolId);
  const points = reply.pointIds.flatMap((id) => catalog.get(id) ?? []);
  const rows = points.map((p) => placePoint(p, protocol?.points.find((pp) => pp.point_id === p.id)?.source_terms));
  const related = reply.protocolIds.flatMap((id) => protocols.find((p) => p.id === id) ?? []);
  const references = reply.sources.filter((s) => s.type === 'reference');

  return (
    <Row>
      <Rise>
        {reply.phiMasked && <View style={styles.masked}>
          <ShieldCheck size={15} color={colors.success} />
          <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Escondi os dados pessoais da sua pergunta.</Text>
        </View>}
        {reply.alert && <Notice tone="warning" text={reply.alert} />}
        <Text selectable accessibilityLiveRegion="polite" style={[typography.body, styles.answer, { color: colors.text }]}>{reply.answer}</Text>

        {reply.pending && !/em revisão/.test(reply.answer) && <Text style={[typography.caption, { color: colors.warning }]}>{PENDING_NOTE}</Text>}

        {points.length > 0 && !earBeside && <AssistantEar points={points} activeId={activeId} height={280} />}
        {rows.length > 0 && <Card elevated={false} style={styles.list}>
          <PointList points={rows} free={protocol?.free_terms} activeId={activeId} onSelect={(id) => onActive(activeId === id ? null : id)}
            renderActions={(point) => <Button label="Abrir ficha do ponto" size="sm" variant="outline" style={styles.start} onPress={() => router.push(`/points/${point.id}`)} />} />
        </Card>}
        {protocol && <Button label="Abrir o protocolo completo" variant="outline" style={styles.start} onPress={() => router.push(`/protocols/${protocol.id}`)} />}

        {related.length > 0 && <View style={styles.block}>
          {protocol && <Text style={[typography.label, { color: colors.textSecondary }]}>Parecidos</Text>}
          <Card elevated={false} style={styles.list}>
            {related.map((p, i) => <ProtocolRow key={p.id} protocol={p} first={i === 0} names={pointNames(p, catalog)} onPress={() => router.push(`/protocols/${p.id}`)} />)}
          </Card>
        </View>}

        {references.length > 0 && <View style={styles.block}>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Fontes</Text>
          {references.map((source) => (
            <Pressable key={source.id} accessibilityRole="link" onPress={() => router.push('/references')}
              style={({ pressed }) => [styles.source, { borderColor: colors.border, backgroundColor: pressed ? colors.surfaceMuted : colors.surface }]}>
              <BookOpen size={17} color={colors.tint} style={{ marginTop: 2 }} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[typography.label, { color: colors.text }]}>{source.label}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>{source.subtitle}</Text>
              </View>
            </Pressable>
          ))}
        </View>}

        {last && reply.followUps.length > 0 && <View style={styles.follow}>
          {reply.followUps.map((question) => <Suggestion key={question} text={question} onPress={() => onAsk(question)} />)}
        </View>}
      </Rise>
    </Row>
  );
}

export function Suggestion({ text, onPress }: { text: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.suggestion, {
        borderColor: colors.controlBorder, backgroundColor: pressed || hovered ? colors.surfaceMuted : colors.surface,
      }]}>
      <Text style={[typography.label, { color: colors.text, flexShrink: 1 }]}>{text}</Text>
    </Pressable>
  );
}

function Row({ children }: React.PropsWithChildren) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View aria-hidden><AuriLogo size={34} backgroundColor={colors.logoTile} /></View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

function Rise({ children }: React.PropsWithChildren) {
  const reduced = useReducedMotion();
  const shown = useSharedValue(reduced ? 1 : 0);
  useEffect(() => { if (!reduced) shown.set(withTiming(1, motion.reveal)); }, [shown, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: shown.get(), transform: [{ translateY: (1 - shown.get()) * 8 }] }));
  return <Animated.View style={[{ gap: 14 }, style]}>{children}</Animated.View>;
}

function Thinking() {
  return (
    <View accessible accessibilityLabel="Procurando na base do app" accessibilityLiveRegion="polite" style={styles.dots}>
      {[0, 1, 2].map((i) => <Dot key={i} delay={i * 120} />)}
    </View>
  );
}

function Dot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const light = useSharedValue(0.35);
  useEffect(() => {
    if (!reduced) light.set(withDelay(delay, withRepeat(withSequence(withTiming(1, motion.slide), withTiming(0.35, motion.slide)), -1)));
  }, [light, delay, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: light.get() }));
  return <Animated.View style={[styles.dot, { backgroundColor: colors.textMuted }, style]} />;
}

const styles = StyleSheet.create({
  bubble: { alignSelf: 'flex-end', maxWidth: '86%', paddingHorizontal: 16, paddingVertical: 11, borderRadius: radius.lg, borderBottomRightRadius: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  body: { flex: 1, minWidth: 0, paddingTop: 5 },
  answer: { fontSize: 15.5, lineHeight: 24 },
  masked: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  list: { paddingVertical: 4 },
  block: { gap: 8 },
  start: { alignSelf: 'flex-start' },
  source: { flexDirection: 'row', gap: 10, minHeight: TOUCH, padding: 12, borderRadius: radius.md, borderWidth: 1 },
  follow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestion: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.xl, borderWidth: 1, maxWidth: '100%' },
  dots: { flexDirection: 'row', gap: 6, height: 24, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
