jest.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (x: number) => x } }));

import { buildScene, lockup, poseAt, skipFrom, span, type Box, type Pose, type Scene, type Target, type Words } from '@/components/brand/introMotion';
import { introFull, introShort, introTiming } from '@/theme/motion';

const box = (x: number, y: number, width: number, height: number): Box => ({ x, y, width, height });

/** Cabeçalho do login como ele é montado: símbolo e nome lado a lado, subtítulo embaixo. */
function login(width: number, height: number, mark: number, nameW: number, nameH: number) {
  const left = (width - mark - 10 - nameW) / 2;
  const target: Target = {
    header: box(0, 0, width, 34 + mark + 60),
    mark: box(left, 34, mark, mark),
    name: box(left + mark + 10, 34 + (mark - nameH) / 2, nameW, nameH),
    tagline: box((width - 223.5) / 2, 34 + mark + 9, 223.5, 22),
  };
  const scene = buildScene(width, height, introFull);
  const words: Words = { nameW: scene.nameSize * 4.19, nameH: scene.nameSize * 1.28, tagW: 223.5, tagH: scene.tagSize * 1.46 };
  return { scene, target, words };
}

const home: Target = { header: box(0, 0, 390, 340), mark: box(16, 28, 36, 36), name: null, tagline: null };
const phones = [[320, 568], [360, 740], [390, 844], [430, 932], [844, 390]].map(([w, h]) => login(w, h, 62, 159, 48.6));
const tablets = [[768, 1024], [1024, 768], [1280, 900]].map(([w, h]) => login(w, h, 76, 195, 59.7));
const all = [...phones, ...tablets];

/** Tinta do símbolo e a letra do nome, sem as sobras da linha. */
const ink = (scene: Scene, words: Words, p: Pose) => {
  const size = p.markS * scene.logo;
  const mark = { l: p.markX - size * 0.338, r: p.markX + size * 0.322, t: p.markY - size * 0.461, b: p.markY + size * 0.44 };
  const w = words.nameW * p.nameS;
  const h = words.nameH * p.nameS;
  const name = { l: p.nameX - w / 2, r: p.nameX + w / 2, t: p.nameY - h * 0.33, b: p.nameY + h * 0.38 };
  return { mark, name };
};
const cross = (a: ReturnType<typeof ink>['mark'], b: ReturnType<typeof ink>['name']) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

describe('abertura', () => {
  it('dura o combinado', () => {
    expect(introFull.collapse[1]).toBe(2200);
    expect(introShort.collapse[1]).toBeLessThanOrEqual(1200);
    expect(introTiming.skip).toBeLessThanOrEqual(350);
    expect(introTiming.reducedFade).toBeLessThanOrEqual(150);
  });

  it('nunca cruza o símbolo com o nome', () => {
    for (const { scene, target, words } of all) {
      for (let now = 1300; now <= 2200; now += 5) {
        const { mark, name } = ink(scene, words, poseAt(scene, now, null, 0, target, words));
        expect([scene.width, now, cross(mark, name)]).toEqual([scene.width, now, false]);
      }
    }
  });

  it('termina exatamente em cima do cabeçalho', () => {
    for (const { scene, target, words } of all) {
      const end = poseAt(scene, 2200, null, 0, target, words);
      const { mark, name, tagline } = target;
      expect(end.markX).toBeCloseTo(mark!.x + mark!.width / 2, 3);
      expect(end.markY).toBeCloseTo(mark!.y + mark!.height / 2, 3);
      expect(end.markS * scene.logo).toBeCloseTo(mark!.width, 3);
      expect(end.nameX).toBeCloseTo(name!.x + name!.width / 2, 3);
      expect(end.nameY).toBeCloseTo(name!.y + name!.height / 2, 3);
      expect(end.tagY).toBeCloseTo(tagline!.y + tagline!.height / 2, 3);
      expect(end.collapse).toBe(1);
    }
  });

  it('mantém o mesmo ponto aceso e sem saltos do começo ao fim', () => {
    for (const { scene, target, words } of all) {
      let last = poseAt(scene, 250, null, 0, target, words);
      for (let now = 258; now <= 2200; now += 8) {
        const next = poseAt(scene, now, null, 0, target, words);
        expect(next.dotO).toBe(1);
        expect(Math.hypot(next.dotX - last.dotX, next.dotY - last.dotY)).toBeLessThan(scene.height * 0.03);
        last = next;
      }
    }
  });

  it('ao pular, parte de onde estava e mostra o logo inteiro', () => {
    for (const { scene, target, words } of all) {
      for (let tap = 20; tap < 2200; tap += 45) {
        const before = poseAt(scene, tap, null, 0, target, words);
        const skip = skipFrom(scene, tap, target, words);
        const first = poseAt(scene, tap, skip, 0, target, words);
        expect(Math.hypot(first.dotX - before.dotX, first.dotY - before.dotY)).toBeLessThan(1);
        for (let ms = introTiming.skipFade; ms <= introTiming.skip; ms += 27) {
          const pose = poseAt(scene, tap, skip, ms, target, words);
          expect([tap, ms, pose.markO, pose.nameO]).toEqual([tap, ms, 1, 1]);
          const { mark, name } = ink(scene, words, pose);
          expect([scene.width, tap, ms, cross(mark, name)]).toEqual([scene.width, tap, ms, false]);
        }
        const end = poseAt(scene, tap, skip, introTiming.skip, target, words);
        expect(end.markX).toBeCloseTo(target.mark!.x + target.mark!.width / 2, 3);
        expect(end.dotO).toBeCloseTo(1, 1);
      }
    }
  });

  it('com sessão aberta, começa no logo e só o símbolo pousa', () => {
    const scene = buildScene(390, 844, introShort);
    const words: Words = { nameW: 176, nameH: 54, tagW: 223, tagH: 22 };
    const middle = poseAt(scene, 500, null, 0, home, words);
    expect(middle.earO).toBe(0);
    expect([middle.markO, middle.nameO]).toEqual([1, 1]);
    expect(middle.markY).toBeCloseTo(lockup(scene, words).y, 3);
    // O número de atendimentos começa em y = 96. O símbolo já saiu de cima quando ele acende.
    for (let now = introShort.collapse[0]; now <= introShort.collapse[1]; now += 4) {
      const pose = poseAt(scene, now, null, 0, home, words);
      if (pose.collapse > introTiming.contentAt + 0.06) expect(pose.markY + pose.markS * scene.logo * 0.44).toBeLessThan(96);
    }
    const end = poseAt(scene, introShort.collapse[1], null, 0, home, words);
    expect([end.markO, end.nameO, end.tagO]).toEqual([1, 0, 0]);
    expect(end.markX).toBeCloseTo(34, 3);
  });

  it('começa o conteúdo do cabeçalho na metade do recolhimento', () => {
    expect(introTiming.contentAt).toBe(0.5);
    expect(span(1900, introFull.collapse)).toBe(0.5);
  });
});
