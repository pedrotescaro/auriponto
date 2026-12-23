import { create } from 'zustand';
import type { RagContext, RagResponse } from '@/services/rag/educationalRag';

export interface AssistantTurn { id: number; question: string; reply: RagResponse | null }

interface AssistantState {
  /** De quem é a conversa. Outra pessoa que entre no app não vê a anterior. */
  owner: string | null;
  turns: AssistantTurn[];
  context: RagContext;
  ask: (owner: string, question: string) => number;
  answer: (id: number, reply: RagResponse) => void;
  reset: (owner: string | null) => void;
}

/** A conversa fica só na memória: some ao fechar o app e nunca é gravada. */
export const useAssistantStore = create<AssistantState>()((set, get) => ({
  owner: null,
  turns: [],
  context: { pointIds: [] },
  ask: (owner, question) => {
    const id = (get().turns.at(-1)?.id ?? 0) + 1;
    set((s) => ({ owner, turns: [...s.turns, { id, question, reply: null }] }));
    return id;
  },
  answer: (id, reply) => set((s) => ({ context: reply.context, turns: s.turns.map((turn) => (turn.id === id ? { ...turn, reply } : turn)) })),
  reset: (owner) => set({ owner, turns: [], context: { pointIds: [] } }),
}));
