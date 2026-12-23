import { ATLAS_LOCATIONS } from '@/data/atlasLocations';
import { V3_GROOVE, V3_ZONES } from './geometry/earV3';

type Pt = readonly [number, number];

/** Aceita os comandos usados na geometria: M, L, C e Z. */
export function flatten(d: string): Pt[][] {
  const lines: Pt[][] = [];
  const tokens = d.match(/[MLCZ]|-?\d+(?:\.\d+)?/g) ?? [];
  let line: Pt[] = [];
  let at: Pt = [0, 0];
  let command = '';
  for (let i = 0; i < tokens.length;) {
    if (/[MLCZ]/.test(tokens[i])) {
      command = tokens[i++];
      if (command === 'M') lines.push(line = []);
      continue;
    }
    if (command === 'C') {
      const [ax, ay, bx, by, x, y] = tokens.slice(i, i += 6).map(Number);
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        const u = 1 - t;
        line.push([
          u ** 3 * at[0] + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * x,
          u ** 3 * at[1] + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * y,
        ]);
      }
      at = [x, y];
    } else {
      at = [Number(tokens[i]), Number(tokens[i + 1])];
      i += 2;
      line.push(at);
    }
  }
  return lines;
}

export function inside(polygon: Pt[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

export function lineDistance(line: Pt[], x: number, y: number) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const length = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length));
    best = Math.min(best, Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y));
  }
  return best;
}

const polygons = new Map<string, Pt[]>();
export function zonePolygon(code: string): Pt[] | null {
  if (!V3_ZONES[code]) return null;
  if (!polygons.has(code)) polygons.set(code, flatten(V3_ZONES[code])[0]);
  return polygons.get(code)!;
}

export function bounds(d: string) {
  const all = flatten(d).flat();
  const xs = all.map(p => p[0]);
  const ys = all.map(p => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

let groove: Pt[][] | null = null;

/**
 * Ponto tocado, em coordenadas da orelha direita. `reach` é o alcance do dedo na
 * mesma escala. Marcas pequenas vencem a zona em volta, zonas vencem o vizinho.
 */
export function pointAt(codes: string[], x: number, y: number, reach: number): string | null {
  const distance = (code: string) => {
    const { x: px, y: py } = ATLAS_LOCATIONS[code];
    return Math.hypot(px - x, py - y);
  };
  const nearest = (list: string[]) => list.reduce<string | null>(
    (best, code) => best === null || distance(code) < distance(best) ? code : best, null);

  const known = codes.filter(code => ATLAS_LOCATIONS[code]);
  const marks = known.filter(code => !V3_ZONES[code] && code !== 'Ps');
  const mark = nearest(marks);
  if (mark && distance(mark) <= Math.min(reach, 8)) return mark;

  const zones = known.filter(code => {
    const polygon = zonePolygon(code);
    return polygon && inside(polygon, x, y);
  });
  if (known.includes('Ps')) {
    groove ??= flatten(V3_GROOVE);
    if (Math.min(...groove.map(line => lineDistance(line, x, y))) <= 8) return 'Ps';
  }
  if (zones.length) return nearest(zones);

  const closest = nearest(known);
  return closest && distance(closest) <= reach * 1.6 ? closest : null;
}
