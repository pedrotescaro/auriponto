import { breakpoints } from './tokens';

const WIDE = 1280;

/** Decisões de layout que dependem só do tamanho da janela. */
export function layoutFor(width: number, height: number) {
  const isDesktop = width >= breakpoints.desktop;
  const isTablet = width >= breakpoints.tablet;
  const compact = width < breakpoints.regular;
  const isWide = width >= WIDE;
  return {
    isDesktop,
    isTablet,
    /** Computador com espaço para o menu lateral com nomes ao lado dos ícones. */
    isWide,
    /** Largura do menu lateral. Zero onde a barra fica embaixo. */
    sideMenu: isWide ? 244 : isDesktop ? 100 : 0,
    compact,
    /** Pouca altura: celular na horizontal. */
    short: height < 480,
    gutter: compact ? 12 : isTablet ? 24 : 16,
    gap: compact ? 8 : isTablet ? 16 : 12,
    contentMaxWidth: 1200,
    readingMaxWidth: 760,
  };
}

const MIN_SHOWN = 26;
const MIN_HIDDEN = 18;

/**
 * Espaço entre chips que deixa o último visível cortado pela borda.
 * Sem isso a fileira pode terminar certinha na margem e parecer completa.
 */
export function peekGap(widths: number[], viewport: number, pad: number, base = 8) {
  const total = widths.reduce((sum, w) => sum + w, 0) + base * Math.max(0, widths.length - 1) + pad * 2;
  if (!viewport || widths.some(w => !w) || total <= viewport) return base;
  let best = { gap: base, score: -Infinity };
  // Do espaço normal para fora: aperta até 4 ou abre até 14, o que resolver primeiro.
  const gaps = Array.from({ length: 19 }, (_, i) => base - 4 + i).sort((a, b) => Math.abs(a - base) - Math.abs(b - base));
  for (const gap of gaps) {
    let x = pad;
    for (const w of widths) {
      if (x + w > viewport) {
        const shown = viewport - x;
        const hidden = x + w - viewport;
        const score = Math.min(shown - MIN_SHOWN, hidden - MIN_HIDDEN, 0);
        if (score > best.score) best = { gap, score };
        break;
      }
      x += w + gap;
    }
    if (best.score === 0) break;
  }
  return best.gap;
}

/**
 * Rótulos de um eixo: dentro das margens e sem encostar um no outro. Em tela
 * estreita entram menos, sempre com o último, que é a data mais recente.
 */
export function pickLabels(labels: { x: number; width: number }[], left: number, right: number, gap = 8) {
  const boxes = labels.map(({ x, width }, index) => ({ index, width, x: Math.max(left, Math.min(right - width, x - width / 2)) }));
  for (let step = 1; step <= boxes.length; step += 1) {
    const shown = boxes.filter(({ index }) => (boxes.length - 1 - index) % step === 0);
    if (shown.every((box, i) => i === 0 || box.x >= shown[i - 1].x + shown[i - 1].width + gap)) return shown;
  }
  return [];
}
