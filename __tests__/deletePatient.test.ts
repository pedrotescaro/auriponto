import { DEMO_PROFILES } from '@/data/demoClinicalSeed';
import { __reloadRepositoryForTests, __resetRepositoryForTests, auriRepository as repo } from '@/services/repositories/auriRepository';

const mockStore = new Map<string, string>();
jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async (k: string) => mockStore.get(k) ?? null,
  setItem: async (k: string, v: string) => void mockStore.set(k, v),
  removeItem: async (k: string) => void mockStore.delete(k),
}));
jest.mock('expo-secure-store', () => ({}));
jest.mock('@/services/security/encryptedStorage', () => ({
  getEncryptedJson: async (k: string) => JSON.parse(mockStore.get(k) ?? 'null'),
  setEncryptedJson: async (k: string, v: unknown) => void mockStore.set(k, JSON.stringify(v)),
}));

const { id: actor } = DEMO_PROFILES.professional;

beforeEach(() => {
  mockStore.clear();
  __resetRepositoryForTests();
});

test('excluir apaga o paciente e tudo o que é dele, e preserva os outros', async () => {
  const [gone, ...rest] = await repo.getPatients('professional');
  const allSessions = await repo.getSessions('professional');
  const kept = allSessions.filter((s) => s.patient_id !== gone.id).length;
  expect(allSessions.length).toBeGreaterThan(kept);

  await repo.deletePatient(gone.id, actor, 'professional');
  __reloadRepositoryForTests();

  expect((await repo.getPatients('professional')).map((p) => p.id)).toEqual(rest.map((p) => p.id));
  expect(await repo.getPatientById(gone.id, 'professional')).toBeNull();
  expect(await repo.getSessions('professional')).toHaveLength(kept);
  expect(await repo.getAnamnesesByPatient(gone.id, 'professional')).toHaveLength(0);
  expect(await repo.getConsentsByPatient(gone.id, 'professional')).toHaveLength(0);
  expect(await repo.getEvolutionsByPatient(gone.id, 'professional')).toHaveLength(0);
  expect((await repo.getAppointments('professional')).some((a) => a.patient_id === gone.id)).toBe(false);
  expect(JSON.stringify((await repo.getAuditLogs(1))[0])).not.toContain(gone.full_name);
});

test('dá para excluir todos e cadastrar de novo', async () => {
  for (const p of await repo.getPatients('professional')) await repo.deletePatient(p.id, actor, 'professional');
  __reloadRepositoryForTests();
  expect(await repo.getPatients('professional')).toHaveLength(0);
  await repo.savePatient({ full_name: 'Pessoa Teste', status: 'active' }, actor, 'professional');
  expect(await repo.getPatients('professional')).toHaveLength(1);
});

test.each(['student', 'admin', 'clinical_reviewer'] as const)('%s não exclui paciente', async (role) => {
  const [p] = await repo.getPatients('professional');
  await expect(repo.deletePatient(p.id, actor, role)).rejects.toThrow();
  expect(await repo.getPatientById(p.id, 'professional')).not.toBeNull();
});
