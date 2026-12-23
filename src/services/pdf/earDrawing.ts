import { earGeometry, labelLayout, mapLabels, zoneShape } from '@/components/atlas/earSvgPaths';
import { SVG_VERSION } from '@/data/atlasLocations';
import { snapshotViews } from '@/data/snapshotViews';
import type { EarPerspective, EarSide, SessionPointSnapshot } from '@/types/domain';
import { EAR_RELIEF } from './earRelief';
import { escapeHtml } from './escapeHtml';

const LIME = '#B5F04A';
const INK = '#14281F';

/** A mesma orelha do atlas: relevo, zonas em verde e códigos nas margens. */
function currentEar(side: EarSide, view: EarPerspective, group: SessionPointSnapshot[]) {
  const flip = side === 'left' ? 'translate(400 0) scale(-1 1)' : '';
  const markers = group.map(p => ({ code: p.point_code_snapshot, x: p.x_snapshot * 400, y: p.y_snapshot * 600, selected: true }));
  const labels = mapLabels(markers, side, SVG_VERSION);
  const zones = group.flatMap(p => zoneShape(p.point_code_snapshot, SVG_VERSION) ?? []);
  return `<svg width="300" height="338" viewBox="-66 0 532 600" xmlns="http://www.w3.org/2000/svg">
    <g transform="${flip}">
      <image href="${EAR_RELIEF[view]}" x="0" y="0" width="400" height="600" preserveAspectRatio="none"/>
      ${zones.map(({ d, kind }) => kind === 'area'
        ? `<path d="${d}" fill="${LIME}" fill-opacity="0.78" stroke="#FFFFFF" stroke-opacity="0.8" stroke-width="1"/>`
        : `<path d="${d}" fill="none" stroke="${LIME}" stroke-opacity="0.78" stroke-width="9" stroke-linecap="round"/>`).join('')}
    </g>
    ${markers.map(m => {
      const at = labels.get(m.code);
      return `${at ? `<path d="M${m.x} ${m.y}L${at.endX} ${at.labelY}" stroke="${INK}" stroke-opacity="0.7" stroke-width="1.2"/>` : ''}
        <circle cx="${m.x}" cy="${m.y}" r="6" fill="${INK}" stroke="#FFFFFF" stroke-width="2"/>`;
    }).join('')}
    ${markers.map(m => {
      const at = labels.get(m.code);
      return at ? `<rect x="${at.labelX - 43}" y="${at.labelY - 18}" width="86" height="36" rx="13" fill="${LIME}"/>
        <text x="${at.labelX}" y="${at.labelY + 6.5}" text-anchor="middle" font-size="${Math.min(19, 124 / m.code.length)}" font-weight="800" fill="${INK}">${escapeHtml(m.code)}</text>` : '';
    }).join('')}
  </svg>`;
}

/** Registros de um mapa antigo conservam o desenho em que foram marcados. */
function historicEar(side: EarSide, view: EarPerspective, version: string, group: SessionPointSnapshot[]) {
  const anatomy = earGeometry(version);
  const front = view === 'anterior';
  const shapes = front
    ? anatomy.ANTERIOR_REGION_PATHS.map(r => r.d).concat(anatomy.HELIX_ROOT_PATH)
    : [anatomy.POSTERIOR_GROOVE_PATH];
  const zones = group.flatMap(p => zoneShape(p.point_code_snapshot, version) ?? []);
  return `<svg width="300" height="330" viewBox="-72 0 544 600" xmlns="http://www.w3.org/2000/svg">
    <g transform="${side === 'left' ? 'translate(400 0) scale(-1 1)' : ''}" stroke="#A97A63" stroke-width="2" fill="none">
      <path d="${front ? anatomy.EAR_ANTERIOR_OUTLINE : anatomy.EAR_POSTERIOR_OUTLINE}" fill="#EBCDBD"/>
      ${shapes.map(d => `<path d="${d}"/>`).join('')}
      ${zones.map(({ d }) => `<path d="${d}" stroke="${LIME}" stroke-opacity="0.7" stroke-width="20" stroke-linecap="round"/>`).join('')}
    </g>
    ${group.map(p => {
      const x = p.x_snapshot * 400;
      const y = p.y_snapshot * 600;
      const { labelX, labelY, endX } = labelLayout(p.point_code_snapshot, side, x, y, version);
      return `<line x1="${x}" y1="${y}" x2="${endX}" y2="${labelY}" stroke="${INK}" stroke-opacity="0.7" stroke-width="1.2"/>
        <circle cx="${x}" cy="${y}" r="7" fill="${INK}" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="${labelX - 43}" y="${labelY - 18}" width="86" height="36" rx="13" fill="${LIME}"/>
        <text x="${labelX}" y="${labelY + 6.5}" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}">${escapeHtml(p.point_code_snapshot)}</text>`;
    }).join('')}
  </svg>`;
}

/** Uma figura por orelha, vista e versão do mapa. */
export function earFigures(points: SessionPointSnapshot[]): string {
  return snapshotViews(points).map(({ side, view, version, group }) => {
    const now = version === SVG_VERSION;
    return `<figure>${now ? currentEar(side, view, group) : historicEar(side, view, version, group)}
      <figcaption>${side === 'right' ? 'Direita' : 'Esquerda'} · ${view === 'anterior' ? 'Anterior' : 'Posterior'}${now ? '' : ' · Mapa histórico'}</figcaption></figure>`;
  }).join('') || '<p>Nenhum ponto registrado.</p>';
}
