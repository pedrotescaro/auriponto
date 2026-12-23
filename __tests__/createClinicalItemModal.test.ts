import fs from 'fs';
import path from 'path';
import { darkColors, lightColors } from '@/theme/tokens';
import { contrast } from './support/contrast';

const MODAL_PATH = path.resolve(__dirname, '../src/components/modals/CreateClinicalItemModal.tsx');

describe('CreateClinicalItemModal — Regras de Layout, Superfície e Padding', () => {
  test('o campo se separa do diálogo e o foco aparece nos dois temas', () => {
    for (const colors of [lightColors, darkColors]) {
      expect(colors.dialogSurface).toBeDefined();
      expect(colors.control).toBeDefined();
      expect(colors.dialogSurface).not.toBe(colors.control);
      expect(contrast(colors.focusRing, colors.dialogSurface)).toBeGreaterThanOrEqual(3);
      expect(contrast(colors.focusRing, colors.control)).toBeGreaterThanOrEqual(3);
    }
  });

  test('aplica regras exatas de maxWidth, padding de botões, inputs, textarea e chevron', () => {
    const src = fs.readFileSync(MODAL_PATH, 'utf8');
    expect(src).toContain('maxWidth: 672');
    expect(src).toContain('paddingLeft: 16');
    expect(src).toContain('paddingRight: 16');
    expect(src).toContain('paddingTop: 10');
    expect(src).toContain('paddingBottom: 10');
    expect(src).toContain('paddingHorizontal: 12');
    expect(src).toContain('paddingVertical: 10');
    expect(src).toContain('paddingRight: 12');
    expect(src).toContain('padding: 14');
    expect(src).toContain("borderStyle: 'dashed'");
    expect(src).toContain('colors.control');
    expect(src).toContain('colors.dialogSurface');
    expect(src).toContain('colors.focusRing');
    expect(src).toContain('accessibilityRole="radiogroup"');
    expect(src).toContain('accessibilityRole="radio"');
  });
});
