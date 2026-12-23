import { AURICULAR_POINTS, INITIAL_PROTOCOLS } from '../src/data/educationalSeed';
import { findProtocols, placePoint, pointNames, shortPlace } from '../src/data/protocolSearch';

const catalog = new Map(AURICULAR_POINTS.map((p) => [p.id, p]));
const search = (q: string) => findProtocols(INITIAL_PROTOCOLS, catalog, q).map((p) => p.name);

it('acha a condição sem acento e sem maiúscula', () => {
  expect(search('alopecia')[0]).toMatch(/^Alop[eé]cia/);
  expect(search('ACNE')[0]).toBe('Acne');
});

it('acha protocolos pelo nome de um ponto', () => {
  const found = findProtocols(INITIAL_PROTOCOLS, catalog, 'occipital');
  expect(found.length).toBeGreaterThan(3);
  expect(search('nada parecido com isto')).toEqual([]);
});

it('todo protocolo mostra nome e lugar de cada ponto', () => {
  for (const protocol of INITIAL_PROTOCOLS) {
    expect(pointNames(protocol, catalog).length).toBeGreaterThan(0);
    for (const pp of protocol.points) {
      const row = placePoint(catalog.get(pp.point_id)!, pp.source_terms);
      expect(row.title).not.toBe('');
      expect(shortPlace(row.place).length).toBeGreaterThan(10);
    }
  }
});
