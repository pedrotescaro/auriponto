import { AURICULAR_POINTS, INITIAL_PROTOCOLS, SCIENTIFIC_REFERENCES } from '@/data/educationalSeed';
import { runEducationalRagQuery, sanitizePhiText } from '@/services/rag/educationalRag';
import { useSyncStore } from '@/store/syncStore';

describe('Assistente RAG Seguro e Experiência Offline', () => {
  const kb = {
    points: AURICULAR_POINTS,
    protocols: INITIAL_PROTOCOLS,
    references: SCIENTIFIC_REFERENCES,
  };

  test('mascara automaticamente CPF, e-mail e telefone (PHI)', () => {
    const out = sanitizePhiText('Paciente CPF 123.456.789-01, email maria@teste.com, tel (11) 98765-4321');
    expect(out.masked).toBe(true);
    expect(out.sanitized).toContain('[CPF_OMITIDO]');
    expect(out.sanitized).toContain('[EMAIL_OMITIDO]');
    expect(out.sanitized).toContain('[TELEFONE_OMITIDO]');
    expect(out.sanitized).not.toContain('123.456.789-01');
  });

  test('recusa diagnóstico e prescrição autônoma', () => {
    const r1 = runEducationalRagQuery('Pode diagnosticar minha dor de cabeça?', kb);
    expect(r1.refused).toBe(true);
    const r2 = runEducationalRagQuery('Qual tratamento você prescreve para parar de tomar remédio?', kb);
    expect(r2.refused).toBe(true);
  });

  test('retorna apenas fontes verificadas para buscas válidas', () => {
    const r = runEducationalRagQuery('Onde fica o Shen Men?', kb);
    expect(r.refused).toBe(false);
    expect(r.sources.length).toBeGreaterThan(0);
    expect(r.answer).toContain('TF4');
  });

  test('fila offline registra operações pendentes e resolve conflitos', () => {
    useSyncStore.setState({ isOnline: false, queue: [] });
    useSyncStore.getState().enqueue({
      entity_type: 'patient',
      entity_id: 'p1',
      operation: 'create',
      payload: { name: 'Fictício' },
    });
    const item = useSyncStore.getState().queue[0];
    expect(item.status).toBe('pending');
    useSyncStore.getState().markConflict(item.id, 'Versão divergente no servidor');
    expect(useSyncStore.getState().queue[0].status).toBe('conflict');
    useSyncStore.getState().resolveConflictKeepLocal(item.id);
    expect(useSyncStore.getState().queue[0].status).toBe('pending');
    useSyncStore.getState().markSynced([item.id]);
    expect(useSyncStore.getState().queue[0].status).toBe('synced');
  });
});
