import type { SessionPointSnapshot } from '@/types/domain';

export function snapshotViews(points: SessionPointSnapshot[]) {
  const groups = new Map<string, SessionPointSnapshot[]>();
  for (const point of points) {
    const key = [point.laterality, point.perspective, point.svg_version_snapshot, point.reference_system_snapshot].join('/');
    const group = groups.get(key) ?? [];
    group.push(point);
    groups.set(key, group);
  }
  return Array.from(groups, ([key, group]) => ({
    key,
    side: group[0].laterality,
    view: group[0].perspective,
    version: group[0].svg_version_snapshot,
    group,
  }));
}
