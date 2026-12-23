import { V3_ANCHORS } from '@/components/atlas/geometry/earV3';
import { INTRO_CORE } from './introMotion';

const GROUPS = 8;

const points = Object.entries(V3_ANCHORS)
  .filter(([code]) => !/^(P|R)/.test(code))
  .map(([, [x, y]]) => ({ x, y, far: Math.hypot(x - INTRO_CORE.x, y - INTRO_CORE.y) }))
  .sort((a, b) => a.far - b.far);

const size = Math.ceil(points.length / GROUPS);
/** Os pontos reais da face anterior, do centro para fora. */
export const introRings = Array.from({ length: GROUPS }, (_, i) => points.slice(i * size, (i + 1) * size));
