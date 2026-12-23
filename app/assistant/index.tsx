import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowUp, MessageCirclePlus } from 'lucide-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { AssistantEar } from '@/components/assistant/AssistantEar';
import { AssistantReply, Bubble, Suggestion } from '@/components/assistant/AssistantReply';
import { AuriLogo } from '@/components/brand/AuriLogo';
import { Button, Notice } from '@/components/ui';
import { Screen, type ScrollHandle } from '@/components/ui/Screen';
import { usePoints, useProtocols, useReferences } from '@/hooks/useAuriData';
import { useResponsive } from '@/hooks/useResponsive';
import { runEducationalRagQuery } from '@/services/rag/educationalRag';
import { callName } from '@/services/rag/smallTalk';
import { useAssistantStore } from '@/store/assistantStore';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { TITLE_SCALE, TOUCH, radius, typography } from '@/theme/tokens';

const STARTERS = ['Oi, tudo bem?', 'Onde fica o Shen Men?', 'Pontos para acne', 'Que protocolos usam o Rim?', 'Diferença entre escola chinesa e francesa'];
const SIDE = 340;

export default function AssistantScreen() {
  const { colors } = useTheme();
  const { isWide, isDesktop, isTablet, height } = useResponsive();
  const reduced = useReducedMotion();
  const owner = useAuthStore((s) => s.profile?.id ?? 'anon');
  const name = useAuthStore((s) => callName(s.profile?.full_name));
  const pointsQuery = usePoints();
  const protocolsQuery = useProtocols();
  const referencesQuery = useReferences();
  const queries = [pointsQuery, protocolsQuery, referencesQuery];
  const { data: points = [] } = pointsQuery;
  const { data: protocols = [] } = protocolsQuery;
  const { data: references = [] } = referencesQuery;
  // Sem a base inteira, "não encontrei" seria mentira: a pergunta espera.
  const loaded = queries.every((q) => q.isSuccess);
  const failed = !loaded && queries.some((q) => q.isError);
  const catalog = useMemo(() => new Map(points.map((p) => [p.id, p])), [points]);

  const saved = useAssistantStore((s) => s.turns);
  const mine = useAssistantStore((s) => s.owner === owner);
  const ask = useAssistantStore((s) => s.ask);
  const answer = useAssistantStore((s) => s.answer);
  const reset = useAssistantStore((s) => s.reset);
  const turns = mine ? saved : [];
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState<{ turn: number; point: string } | null>(null);
  const scrollRef = useRef<ScrollHandle>(null);
  const field = useRef<React.ComponentRef<typeof TextInput>>(null);

  // A conversa é de quem entrou: outra pessoa começa do zero.
  useEffect(() => { if (!mine) reset(owner); }, [mine, owner, reset]);

  const last = turns.at(-1);
  const waiting = Boolean(last && !last.reply);
  const lastQuestion = last?.reply ? undefined : last?.question;
  useEffect(() => {
    if (!last || !lastQuestion || !loaded) return;
    // Uma pausa curta: sem ela a resposta aparece junto com a pergunta e ninguém vê o que mudou.
    const timer = setTimeout(() => {
      answer(last.id, runEducationalRagQuery(lastQuestion, { points, protocols, references }, useAssistantStore.getState().context, { name, turn: last.id }));
    }, reduced ? 0 : 450);
    return () => clearTimeout(timer);
  }, [last, lastQuestion, loaded, points, protocols, references, answer, reduced, name]);

  // Pergunta nova sobe para o topo da tela, com a resposta logo abaixo dela.
  // Rola duas vezes, ao perguntar e ao responder: antes da resposta ainda não há altura para subir.
  const settled = useRef(0);
  const base = useRef(0);
  const onSpot = (id: number, y: number, answered: boolean) => {
    if (id !== last?.id || settled.current >= id) return;
    if (answered) settled.current = id;
    scrollRef.current?.scrollTo({ y: Math.max(0, base.current + y - 12), animated: !reduced });
  };

  const send = (value = text) => {
    const question = value.trim();
    if (!question || waiting) return;
    setText('');
    setOpen(null);
    ask(owner, question);
    if (Platform.OS === 'web') field.current?.focus();
  };
  const restart = () => { settled.current = 0; setOpen(null); reset(owner); field.current?.focus(); };

  // No computador, a orelha ao lado acompanha a última resposta que tem pontos.
  const beside = isWide;
  const shownTurn = turns.find((turn) => turn.id === open?.turn) ?? [...turns].reverse().find((turn) => turn.reply?.pointIds.length);
  const earPoints = (shownTurn?.reply?.pointIds ?? []).flatMap((id) => catalog.get(id) ?? []);
  const showSide = beside && earPoints.length > 0;
  const ready = text.trim().length > 0 && !waiting;

  return (
    <Screen root back="Voltar" reading={!showSide} scrollRef={scrollRef}
      right={turns.length > 0 ? <Button label="Nova conversa" variant="ghost" icon={<MessageCirclePlus size={17} />} onPress={restart} /> : undefined}
      footer={<View style={styles.footer}>
        <View style={styles.composerLine}>
          <View style={[styles.composer, { backgroundColor: colors.control, borderColor: focused ? colors.focusRing : colors.controlBorder }]}>
            <TextInput ref={field} value={text} onChangeText={setText} onSubmitEditing={() => send()} submitBehavior="submit" returnKeyType="send" maxLength={300}
              autoFocus={isDesktop} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              accessibilityLabel="Sua pergunta" placeholder={!isTablet && !isDesktop ? 'Ponto ou condição' : 'Pergunte sobre um ponto ou uma condição'} placeholderTextColor={colors.textMuted}
              style={[styles.field, { color: colors.text }, Platform.OS === 'web' && ({ outline: 'none' } as object)]} />
            <Pressable accessibilityRole="button" accessibilityLabel="Enviar pergunta" disabled={!ready} aria-disabled={!ready} onPress={() => send()} style={styles.sendHit}>
              <View style={[styles.send, { backgroundColor: ready ? colors.action : colors.surfaceMuted }]}>
                <ArrowUp size={20} color={ready ? colors.onAction : colors.disabled} strokeWidth={2.4} />
              </View>
            </Pressable>
          </View>
          {showSide && <View style={{ width: SIDE }} />}
        </View>
      </View>}>
      {turns.length === 0 ? <View style={[styles.empty, { minHeight: Math.max(300, height - 300) }]}>
        <AuriLogo size={64} backgroundColor={colors.logoTile} />
        <View style={{ gap: 8 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE} style={[typography.h1, styles.center, { color: colors.heading }]}>{name ? `Oi, ${name}! ` : 'Oi! '}O que você quer saber?</Text>
          <Text style={[typography.body, styles.center, { color: colors.textSecondary }]}>
            Procuro no atlas, nos protocolos e nas referências do app e mostro o lugar na orelha.
          </Text>
        </View>
        <View style={styles.starters}>{STARTERS.map((question) => <Suggestion key={question} text={question} onPress={() => send(question)} />)}</View>
        <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>Não dou diagnóstico nem prescrevo. A conversa não sai deste aparelho.</Text>
      </View> : <View style={styles.columns} onLayout={(e) => { base.current = e.nativeEvent.layout.y; }}>
        <View style={styles.chat}>
          {turns.map((turn) => (
            <View key={turn.id} style={{ gap: 18 }} onLayout={(e) => onSpot(turn.id, e.nativeEvent.layout.y, Boolean(turn.reply))}>
              <Bubble text={turn.reply?.sanitizedQuery ?? turn.question} />
              <AssistantReply reply={turn.reply} catalog={catalog} protocols={protocols} earBeside={beside} last={turn.id === last?.id}
                activeId={open?.turn === turn.id ? open.point : null} onActive={(id) => setOpen(id ? { turn: turn.id, point: id } : null)} onAsk={send} />
            </View>
          ))}
          {waiting && failed && <View style={{ gap: 12 }}>
            <Notice tone="danger" text="Não consegui abrir a base do app para responder." />
            <Button label="Tentar de novo" variant="outline" style={{ alignSelf: 'flex-start' }} onPress={() => queries.forEach((q) => { if (q.isError) void q.refetch(); })} />
          </View>}
        </View>
        {showSide && <View style={[styles.side, Platform.OS === 'web' && ({ position: 'sticky', top: 24 } as object)]}>
          <AssistantEar points={earPoints} activeId={open?.turn === shownTurn?.id ? open?.point ?? null : null} height={Math.min(480, height - 260)} />
        </View>}
      </View>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', gap: 22 },
  center: { textAlign: 'center' },
  starters: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, maxWidth: 620 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 32 },
  chat: { flex: 1, minWidth: 0, gap: 34 },
  side: { width: SIDE },
  footer: { flex: 1 },
  composerLine: { flexDirection: 'row', gap: 32 },
  composer: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingLeft: 18, paddingRight: 3, borderRadius: radius.xl, borderWidth: 1 },
  field: { flex: 1, minWidth: 0, minHeight: TOUCH, fontFamily: 'Nunito', fontSize: 16, paddingVertical: 10 },
  sendHit: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
