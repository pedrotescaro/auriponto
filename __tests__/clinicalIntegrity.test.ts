import { __resetRepositoryForTests, auriRepository } from '@/services/repositories/auriRepository';
import { DEMO_PROFILES } from '@/data/demoClinicalSeed';

jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  getAllKeys: jest.fn().mockResolvedValue([]),
  multiRemove: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 0,
}));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: jest.fn().mockResolvedValue('mockhash'),
  getRandomBytesAsync: jest.fn().mockResolvedValue(new Uint8Array(32)),
}));

describe('Integridade Clínica, Snapshots e Versionamento', () => {
  beforeEach(() => {
    __resetRepositoryForTests();
  });

  test('a sessão exige a face correta, uma única escola e validação fora do modo de demonstração', async () => {
    const prof = DEMO_PROFILES.professional;
    const scores = { pain_eva: 5, stress_score: 5, sleep_quality: 5, wellbeing_score: 5 };
    const point = {
      point_id: '50000000-0000-0000-0000-000000000001',
      laterality: 'right', perspective: 'anterior', material_type: 'seed',
    } as const;
    const input: Parameters<typeof auriRepository.createSession>[0] = {
      patient_id: '70000000-0000-0000-0000-000000000001',
      current_complaint: 'Exemplo fictício', laterality: 'right', selectedPoints: [point],
      initial: scores, final: scores, guidance_given: '', patient_reported_response: '',
      adverse_events: '', professional_notes: '',
    };
    await expect(auriRepository.createSession({
      ...input, selectedPoints: [{ ...point, perspective: 'posterior' }],
    }, prof.id, prof.role)).rejects.toThrow(/não há coordenada/i);
    await expect(auriRepository.createSession({
      ...input, selectedPoints: [point, { ...point, point_id: '50000000-0000-0000-0000-000000000020' }],
    }, prof.id, prof.role)).rejects.toThrow(/uma única escola/i);
    await expect(auriRepository.createSession(input, 'profissional-externo', prof.role))
      .rejects.toThrow(/aguarda validação clínica/i);
  });

  test('bloqueia ponto em revisão fora da demonstração', async () => {
    const prof = DEMO_PROFILES.professional;
    const input = {
      patient_id: '70000000-0000-0000-0000-000000000001',
      current_complaint: 'Teste de bloqueio',
      laterality: 'right' as const,
      selectedPoints: [
        {
          point_id: '50000000-0000-0000-0000-000000000091', // HX10
          laterality: 'right' as const,
          perspective: 'anterior' as const,
          material_type: 'seed' as const,
        },
      ],
      initial: { pain_eva: 5, stress_score: 5, sleep_quality: 5, wellbeing_score: 5 },
      final: { pain_eva: 4, stress_score: 4, sleep_quality: 6, wellbeing_score: 6 },
      guidance_given: 'Teste',
      patient_reported_response: '',
      adverse_events: '',
      professional_notes: '',
    };
    await expect(auriRepository.createSession(input, 'c1d6f9f0-profissional-real', prof.role))
      .rejects.toThrow(/pendente de revisão/i);
    // Com dados fictícios, a mesma marcação pode ser testada.
    const demo = await auriRepository.createSession(input, prof.id, prof.role);
    expect(demo.points[0].point_code_snapshot).toBe('HX10');
  });

  test('snapshot do protocolo permanece imutável mesmo após edição posterior do protocolo original', async () => {
    const prof = DEMO_PROFILES.professional;
    const protocolId = '60000000-0000-0000-0000-000000000001';
    const session = await auriRepository.createSession(
      {
        patient_id: '70000000-0000-0000-0000-000000000001',
        protocol_id: protocolId,
        current_complaint: 'Ansiedade',
        laterality: 'right',
        selectedPoints: [
          {
            point_id: '50000000-0000-0000-0000-000000000001',
            laterality: 'right',
            perspective: 'anterior',
            material_type: 'seed',
          },
        ],
        initial: { pain_eva: 6, stress_score: 7, sleep_quality: 4, wellbeing_score: 5 },
        final: { pain_eva: 4, stress_score: 5, sleep_quality: 6, wellbeing_score: 7 },
        guidance_given: 'Orientações padrão',
        patient_reported_response: 'Boa resposta',
        adverse_events: '',
        professional_notes: '',
      },
      prof.id,
      prof.role
    );

    const originalSnapshotName = session.protocol_snapshot.protocol_name;

    await auriRepository.saveProtocol(
      {
        id: protocolId,
        name: 'Nome Alterado Posteriormente',
        description: 'Descrição alterada',
        therapeutic_objective: 'Novo objetivo',
        category_id: '30000000-0000-0000-0000-000000000001',
        reference_system_code: 'chinese_gbt13734',
        materials: ['Cristais'],
        application_guidelines: 'Nova orientação',
        precautions: 'Precaução',
        contraindications: 'Contraindicação',
        change_summary: 'Renomeação de teste v2',
        points: [
          {
            point_id: '50000000-0000-0000-0000-000000000004',
            laterality: 'bilateral',
            material_suggestion: 'crystal',
            sort_order: 1,
          },
        ],
      },
      prof.id,
      prof.role
    );

    const reloaded = await auriRepository.getSessionById(session.id, prof.role);
    expect(reloaded?.protocol_snapshot.protocol_name).toBe(originalSnapshotName);
    expect(reloaded?.protocol_snapshot.version_number).toBe(1);
    expect(reloaded?.points[0].point_code_snapshot).toBe('TF4');

    const versions = await auriRepository.getProtocolVersions(protocolId);
    expect(versions.length).toBe(2);
  });

  test('anamnese preserva histórico de versões anteriores', async () => {
    const prof = DEMO_PROFILES.professional;
    const pid = '70000000-0000-0000-0000-000000000002';

    const v1 = await auriRepository.saveAnamnesis(
      {
        patient_id: pid,
        status: 'draft',
        chief_complaint: 'Rascunho inicial',
        clinical_history: '',
        family_history: '',
        medications: '',
        allergies: '',
        preexisting_conditions: '',
        previous_surgeries: '',
        pregnancy_status: 'not_applicable',
        sleep_quality: 5,
        stress_level: 6,
        diet_notes: '',
        physical_activity: '',
        pain_intensity: 4,
        auricular_sensitivity: '',
        previous_auriculotherapy: '',
        treatment_goals: '',
        professional_notes: '',
      },
      prof.id,
      prof.role
    );

    const v2 = await auriRepository.saveAnamnesis(
      {
        patient_id: pid,
        status: 'completed',
        chief_complaint: 'Queixa finalizada',
        clinical_history: 'Histórico completo',
        family_history: '',
        medications: '',
        allergies: '',
        preexisting_conditions: '',
        previous_surgeries: '',
        pregnancy_status: 'not_applicable',
        sleep_quality: 6,
        stress_level: 5,
        diet_notes: '',
        physical_activity: '',
        pain_intensity: 3,
        auricular_sensitivity: '',
        previous_auriculotherapy: '',
        treatment_goals: 'Dormir melhor',
        professional_notes: '',
      },
      prof.id,
      prof.role
    );

    expect(v2.version).toBe(v1.version + 1);
    expect(v2.previous_version_id).toBe(v1.id);
    const all = await auriRepository.getAnamnesesByPatient(pid, prof.role);
    expect(all.length).toBeGreaterThanOrEqual(2);
  });
});
