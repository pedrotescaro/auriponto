import AsyncStorage from '@react-native-async-storage/async-storage';
import { SVG_VERSION } from '@/data/atlasLocations';
import { CONDITION_LIST_REFERENCE_ID, SOURCE_TERMS } from '@/data/conditionProtocols';
import { AURICULAR_POINTS, INITIAL_PROTOCOLS, PROTOCOL_CATEGORIES } from '@/data/educationalSeed';
import { __reloadRepositoryForTests, __resetRepositoryForTests, auriRepository, EDU_CACHE_KEY } from '@/services/repositories/auriRepository';

jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null), setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined), getAllKeys: jest.fn().mockResolvedValue([]),
  multiRemove: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null), setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined), WHEN_UNLOCKED_THIS_DEVICE_ONLY: 0,
}));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' }, digestStringAsync: jest.fn().mockResolvedValue('h'),
  getRandomBytesAsync: jest.fn().mockResolvedValue(new Uint8Array(32)),
}));

const imported = INITIAL_PROTOCOLS.filter(p => p.reference_ids.includes(CONDITION_LIST_REFERENCE_ID));
const byName = (name: string) => imported.find(p => p.name === name)!;
const codes = (name: string) => byName(name).points.map(pp => AURICULAR_POINTS.find(p => p.id === pp.point_id)!.code);

describe('protocolos por condição', () => {
  beforeEach(() => __resetRepositoryForTests());

  test('a lista inteira entrou, com identificadores únicos', () => {
    expect(imported).toHaveLength(105);
    expect(new Set(imported.map(p => p.id)).size).toBe(105);
    expect(new Set(imported.map(p => p.name)).size).toBe(105);
    for (const p of imported) expect(PROTOCOL_CATEGORIES.some(c => c.id === p.category_id)).toBe(true);
  });

  test('cada ponto existe no mapa atual, nas duas orelhas, uma vez por protocolo', () => {
    for (const protocol of imported) {
      const ids = protocol.points.map(p => p.point_id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThan(0);
      for (const pp of protocol.points) {
        const point = AURICULAR_POINTS.find(p => p.id === pp.point_id)!;
        expect(point.reference_system_code).toBe(protocol.reference_system_code);
        expect(point.location_description.length).toBeGreaterThan(10);
        expect(pp.source_terms!.length).toBeGreaterThan(0);
        for (const side of ['left', 'right'])
          expect(point.coordinates.some(c => c.svg_version === SVG_VERSION && c.laterality === side)).toBe(true);
      }
    }
  });

  test('nome antigo ou aproximado sempre vem explicado, e nada finge estar revisado', () => {
    for (const term of Object.values(SOURCE_TERMS)) if (term.basis !== 'current') expect(term.note).toBeTruthy();
    expect(imported.every(p => p.review_status === 'pending_review')).toBe(true);
  });

  test('segue a lista original', () => {
    expect(codes('Acne')).toEqual(['CO14', 'CO18', 'AT4']);
    expect(codes('Hipertireoidismo')).toEqual(['AH13', 'CO18', 'TF4']);
    expect(codes('Hipertensão')).toEqual(['TF1', 'AH6a', 'TF4', 'CO15', 'TG2']);
    expect(byName('Dermatite alérgica').free_terms?.map(t => t.label)).toEqual(['Zona de correspondência']);
    // Dois nomes na mesma área viram um ponto só.
    expect(byName('Artrite escapuloumeral').points[0].source_terms?.map(t => t.label)).toEqual(['Articulação do ombro', 'Ombro']);
    expect(byName('Angina de peito').medical_alert).toMatch(/emergência/);
  });

  test('quem já usava o app recebe os protocolos sem perder o que editou', async () => {
    const edited = { ...INITIAL_PROTOCOLS[0], name: 'Meu protocolo', current_version: 2 };
    const reviewed = { ...byName('Acne'), review_status: 'verified' as const, reviewed_by_name: 'Revisor' };
    const outdated = { ...byName('Asma'), description: 'texto antigo' };
    const saved = JSON.stringify({ protocols: [edited, reviewed, outdated], protocolVersions: [], references: [] });
    jest.mocked(AsyncStorage.getItem).mockImplementation(async key => key === EDU_CACHE_KEY ? saved : null);
    __reloadRepositoryForTests();
    const list = await auriRepository.getProtocols();
    expect(list).toHaveLength(INITIAL_PROTOCOLS.length);
    expect(list.find(p => p.id === edited.id)?.name).toBe('Meu protocolo');
    expect(list.find(p => p.name === 'Acne')?.review_status).toBe('verified');
    expect(list.find(p => p.name === 'Asma')?.description).not.toBe('texto antigo');
    expect((await auriRepository.getReferences()).some(r => r.id === CONDITION_LIST_REFERENCE_ID)).toBe(true);
  });

  test('cópia de protocolo mantém nomes da lista e aviso médico', async () => {
    const copy = await auriRepository.duplicateProtocol(byName('Angina de peito').id, '80000000-0000-0000-0000-000000000001', 'professional');
    expect(copy.medical_alert).toMatch(/emergência/);
    expect(copy.points[0].source_terms?.[0].label).toBe('SNV');
  });
});
