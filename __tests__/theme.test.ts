import fs from 'node:fs';
import path from 'node:path';
import { layoutFor, peekGap, pickLabels } from '@/theme/layout';
import { darkColors as dark, lightColors as light } from '@/theme/tokens';
import { contrast, over } from './support/contrast';

const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx$/.test(e.name) ? [path.join(dir, e.name)] : []);

describe('modo escuro', () => {
  it('usa a paleta grafite combinada', () => {
    expect(dark).toMatchObject({
      background: '#0E0E10', surface: '#18181B', headerBg: '#18181B', tabBarBg: '#18181B', control: '#222226',
      neutralFill: '#2C2C31', border: '#2E2E33', text: '#F4F4F5', textSecondary: '#B4B4BB', textMuted: '#8E8E96',
      disabled: '#6E6E78', accent: '#B5F03C', onAccent: '#111113', success: '#6FCF97', warning: '#F2B84B', danger: '#FF7A7A', info: '#7DB4FF',
    });
  });

  it('não tem verde em nenhuma cor além do limão, do sucesso e do texto da abertura', () => {
    for (const [name, value] of Object.entries(dark)) {
      if (['onIntroMuted', 'success', 'successSoft'].includes(name) || value === '#B5F03C') continue;
      if (!value.startsWith('#') && !value.startsWith('rgba')) continue;
      const [r, g, b] = value.startsWith('#') ? [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) : value.match(/[\d.]+/g)!.map(Number);
      expect([name, value, g > r + 4 && g > b + 4]).toEqual([name, value, false]);
    }
  });

  it('usa um limão só', () => {
    expect(new Set([dark.lime, dark.limePressed, dark.accent, dark.action])).toEqual(new Set(['#B5F03C']));
  });
});

it('textos têm 4,5:1 e controles 3:1 nos dois temas', () => {
  for (const c of [dark, light]) {
    for (const back of [c.background, c.surface, c.control, c.surfaceMuted]) {
      for (const front of [c.text, c.heading, c.textSecondary, c.textMuted]) expect([front, back, contrast(front, back) >= 4.5]).toEqual([front, back, true]);
    }
    for (const [front, back] of [[c.onAccent, c.accent], [c.onAction, c.action], [c.onLime, c.lime], [c.onHeader, c.headerBg], [c.onHeaderMuted, c.headerBg], [c.onNeutralFill, c.neutralFill]]) {
      expect([front, back, contrast(front, back) >= 4.5]).toEqual([front, back, true]);
    }
    for (const [front, soft] of [[c.success, c.successSoft], [c.warning, c.warningSoft], [c.danger, c.dangerSoft], [c.info, c.infoSoft]]) {
      const back = over(soft, c.surface);
      expect([front, back, contrast(front, back) >= 4.5]).toEqual([front, back, true]);
    }
    for (const control of [c.controlOn, c.focusRing, c.favorite]) expect([control, contrast(control, c.surface) >= 3]).toEqual([control, true]);
  }
});

it('componentes e telas não têm cor solta', () => {
  // O mapa histórico é um desenho congelado, e as bandeiras têm cores próprias.
  const loose = [...files('src/components'), ...files('app')].filter(f => !/(HistoricEar|Flag)\.tsx$/.test(f))
    .flatMap(f => (fs.readFileSync(f, 'utf8').match(/['"](#[0-9a-fA-F]{3,8}|rgba?\([^'"]+\))['"]/g) ?? []).map(m => path.basename(f) + ' ' + m));
  expect(loose).toEqual([]);
});

describe('faixas de largura', () => {
  it('segue as margens combinadas', () => {
    expect([320, 359, 360, 599, 600, 1023, 1024].map(w => layoutFor(w, 900).gutter)).toEqual([12, 12, 16, 16, 24, 24, 24]);
    expect([599, 600, 1023, 1024].map(w => [layoutFor(w, 900).isTablet, layoutFor(w, 900).isDesktop]))
      .toEqual([[false, false], [true, false], [true, false], [true, true]]);
    expect(layoutFor(1600, 900).contentMaxWidth).toBe(1200);
  });

  it('sempre deixa um chip cortado quando a fileira continua', () => {
    const widths = [62, 148, 58, 128, 76, 116];
    for (const viewport of [320, 360, 390, 430]) {
      const gap = peekGap(widths, viewport, 16);
      let x = 16;
      const cut = widths.some(w => { const partial = x < viewport - 12 && x + w > viewport + 8; x += w + gap; return partial; });
      expect([viewport, cut]).toEqual([viewport, true]);
    }
  });

  it('mostra menos datas quando não cabem, sem sair das margens', () => {
    const labels = (width: number) => Array.from({ length: 6 }, (_, i) => ({ x: 8 + (i * (width - 16)) / 5, width: 34 }));
    for (const width of [180, 260, 340, 700]) {
      const shown = pickLabels(labels(width), 0, width);
      expect(shown[shown.length - 1].index).toBe(5);
      for (const [i, box] of shown.entries()) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        if (i) expect(box.x).toBeGreaterThan(shown[i - 1].x + shown[i - 1].width);
      }
    }
    expect(pickLabels(labels(180), 0, 180).length).toBeLessThan(6);
  });
});
