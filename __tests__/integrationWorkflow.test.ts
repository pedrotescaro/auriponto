import { DEMO_PROFILES } from '@/data/demoClinicalSeed';
import { __resetRepositoryForTests, auriRepository } from '@/services/repositories/auriRepository';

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

describe('Fluxo de Integração Completo (E2E do repositório)', () => {
  beforeEach(() => {
    __resetRepositoryForTests();
  });

  test('paciente -> anamnese -> agenda -> sessão -> evolução -> auditoria', async () => {
    const prof = DEMO_PROFILES.professional;

    const patient = await auriRepository.savePatient(
      { full_name: 'Paciente Integração Fictício', status: 'active' },
      prof.id,
      prof.role
    );
    expect(patient.id).toBeDefined();

    const anam = await auriRepository.saveAnamnesis(
      {
        patient_id: patient.id,
        status: 'completed',
        chief_complaint: 'Tensão muscular',
        clinical_history: '',
        family_history: '',
        medications: '',
        allergies: 'Nenhuma',
        preexisting_conditions: '',
        previous_surgeries: '',
        pregnancy_status: 'no',
        sleep_quality: 5,
        stress_level: 7,
        diet_notes: '',
        physical_activity: '',
        pain_intensity: 6,
        auricular_sensitivity: 'Leve',
        previous_auriculotherapy: 'Não',
        treatment_goals: 'Conforto',
        professional_notes: '',
      },
      prof.id,
      prof.role
    );
    expect(anam.version).toBe(1);

    const appt = await auriRepository.saveAppointment(
      {
        patient_id: patient.id,
        title: 'Sessão inicial',
        starts_at: new Date().toISOString(),
        duration_minutes: 45,
      },
      prof.id,
      prof.role
    );
    expect(appt.status).toBe('scheduled');

    const session = await auriRepository.createSession(
      {
        patient_id: patient.id,
        appointment_id: appt.id,
        protocol_id: '60000000-0000-0000-0000-000000000003',
        current_complaint: 'Tensão escapular',
        laterality: 'right',
        selectedPoints: [
          { point_id: '50000000-0000-0000-0000-000000000001', laterality: 'right', perspective: 'anterior', material_type: 'sphere' },
          { point_id: '50000000-0000-0000-0000-000000000010', laterality: 'right', perspective: 'anterior', material_type: 'crystal' },
        ],
        initial: { pain_eva: 7, stress_score: 7, sleep_quality: 5, wellbeing_score: 5 },
        final: { pain_eva: 4, stress_score: 5, sleep_quality: 6, wellbeing_score: 7 },
        guidance_given: 'Higienizar suavemente.',
        patient_reported_response: 'Relatou relaxamento.',
        adverse_events: 'Nenhum.',
        professional_notes: 'Fluxo de teste completo.',
        return_days: 7,
      },
      prof.id,
      prof.role
    );

    expect(session.status).toBe('completed');
    expect(session.points.length).toBe(2);

    const evolutions = await auriRepository.getEvolutionsByPatient(patient.id, prof.role);
    expect(evolutions.length).toBe(1);
    expect(evolutions[0].pain_eva).toBe(4);

    const logs = await auriRepository.getAuditLogs(20);
    expect(logs.some((l) => l.action === 'SESSION_COMPLETED')).toBe(true);
    expect(logs.some((l) => l.action === 'PATIENT_CREATED')).toBe(true);

    // Garante que estudante continua bloqueado de ver esse paciente
    const studentView = await auriRepository.getPatients('student');
    expect(studentView.length).toBe(0);
  });
});
