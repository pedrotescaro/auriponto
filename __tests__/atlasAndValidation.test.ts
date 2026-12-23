import { AURICULAR_POINTS, AURICULAR_REGIONS, PROTOCOL_CATEGORIES } from '@/data/educationalSeed';
import { patientSchema, protocolSchema } from '@/services/validation/schemas';

describe('Atlas Anatômico e Validações Zod', () => {
  test('possui todas as 10 regiões anatômicas e 17 categorias de protocolos', () => {
    expect(AURICULAR_REGIONS.length).toBe(10);
    expect(PROTOCOL_CATEGORIES.length).toBe(17);
  });

  test('coordenadas estão normalizadas em [0,1] e espelhadas exatamente entre direita e esquerda', () => {
    for (const pt of AURICULAR_POINTS) {
      const right = pt.coordinates.find((c) => c.laterality === 'right');
      const left = pt.coordinates.find((c) => c.laterality === 'left');
      expect(right).toBeDefined();
      expect(left).toBeDefined();
      if (right && left) {
        expect(right.x).toBeGreaterThanOrEqual(0);
        expect(right.x).toBeLessThanOrEqual(1);
        expect(right.y).toBeGreaterThanOrEqual(0);
        expect(right.y).toBeLessThanOrEqual(1);
        expect(left.x).toBeCloseTo(1 - right.x, 3);
        expect(left.y).toBeCloseTo(right.y, 4);
      }
    }
  });

  test('mantém Escola Chinesa e Escola Francesa estritamente separadas', () => {
    const chinese = AURICULAR_POINTS.filter((p) => p.reference_system_code === 'chinese_gbt13734');
    const french = AURICULAR_POINTS.filter((p) => p.reference_system_code === 'french_nogier');
    expect(chinese.length).toBeGreaterThan(0);
    expect(french.length).toBeGreaterThan(0);
    for (const pt of french) {
      expect(pt.code.startsWith('FR-')).toBe(true);
    }
    for (const pt of chinese) {
      expect(pt.code.startsWith('FR-')).toBe(false);
    }
  });

  test('valida schemas Zod de paciente e protocolo', () => {
    expect(patientSchema.safeParse({ full_name: 'AB', status: 'active' }).success).toBe(false);
    expect(
      patientSchema.safeParse({
        full_name: 'Maria Exemplo Fictício',
        email: 'maria@exemplo.invalido',
        status: 'monitoring',
      }).success
    ).toBe(true);

    expect(
      protocolSchema.safeParse({
        name: 'Protocolo Teste',
        description: 'Descrição mínima válida',
        therapeutic_objective: 'Apoio complementar',
        category_id: '30000000-0000-0000-0000-000000000010',
        reference_system_code: 'chinese_gbt13734',
        materialsText: 'Sementes',
        change_summary: 'Versão inicial',
      }).success
    ).toBe(true);
  });
});
