import React from 'react';
import { View } from 'react-native';
import { Chip } from '@/components/ui';
import { SVG_VERSION } from '@/data/atlasLocations';
import type { EarPerspective } from '@/types/domain';
import { EarMap } from './EarMap';
import { HistoricEar } from './HistoricEar';
import type { EarAtlasProps } from './types';

/** Escolhe o desenho pela versão gravada nas coordenadas. */
export const EarAtlasSvg: React.FC<EarAtlasProps> = props => {
  const version = props.points
    .flatMap(p => p.coordinates)
    .find(c => c.laterality === props.side && c.perspective === props.perspective)?.svg_version ?? SVG_VERSION;
  return version === SVG_VERSION ? <EarMap {...props} /> : <HistoricEar {...props} version={version} />;
};

// O editor e a prévia de protocolo devem oferecer as mesmas vistas que o atlas.
export function ProtocolEar(props: Omit<EarAtlasProps, 'perspective'>) {
  const [view, setView] = React.useState<EarPerspective>('anterior');
  const hasFront = props.points.some(p => p.coordinates.some(c => c.perspective === 'anterior'));
  const hasBack = props.points.some(p => p.coordinates.some(c => c.perspective === 'posterior'));
  const perspective = !hasBack ? 'anterior' : !hasFront ? 'posterior' : view;
  return (
    <>
      {hasFront && hasBack && <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="Anterior" active={view === 'anterior'} onPress={() => setView('anterior')} />
        <Chip label="Posterior" active={view === 'posterior'} onPress={() => setView('posterior')} />
      </View>}
      <EarAtlasSvg key={perspective + props.side} {...props} perspective={perspective} />
    </>
  );
}
