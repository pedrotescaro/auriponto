const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgb: number[]) => rgb
  .map(v => v / 255)
  .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

/** Cor sólida resultante de um `rgba(...)` sobre um fundo. */
export function over(color: string, background: string): string {
  if (color.startsWith('#')) return color;
  const [r, g, b, a] = color.match(/[\d.]+/g)!.map(Number);
  const back = channels(background);
  return '#' + [r, g, b].map((v, i) => Math.round(v * a + back[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(channels(a)), luminance(channels(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
