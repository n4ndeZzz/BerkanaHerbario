// Genera el mapa grabado del Neotrópico (Natural Earth 1:110m, dominio público, vía world-atlas).
// Salida: src/assets/mapa-neotropico.json con los trazados SVG ya proyectados.
// Uso: node scripts/build-map.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { feature, mesh } from 'topojson-client';
import { geoNaturalEarth1, geoPath, geoGraticule, geoCentroid } from 'd3-geo';

const W = 600, H = 820;
const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json', 'utf8'));
const countries = feature(topo, topo.objects.countries);

// Caja de las Américas tropicales y templadas (de México a Tierra del Fuego).
// Anillo en sentido horario: d3-geo toma como interior el lado derecho del recorrido.
const frame = {
  type: 'Feature',
  geometry: { type: 'Polygon', coordinates: [[[-118, 33], [-32, 33], [-32, -56], [-118, -56], [-118, 33]]] },
};
const projection = geoNaturalEarth1().rotate([75, 0]).fitExtent([[20, 20], [W - 20, H - 20]], frame);
projection.clipExtent([[0, 0], [W, H]]);
const path = geoPath(projection).digits(1);

// Países del continente americano dentro del encuadre (excluye EE. UU./Canadá al norte del borde)
const americas = countries.features.filter((f) => {
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  const [lon, lat] = geoCentroid(f);
  return Number.isFinite(x0) && lon < -30 && lon > -125 && lat < 40 && x1 > 0 && y1 > 0 && x0 < W && y0 < H;
});
const colombia = countries.features.find((f) => f.properties.name === 'Colombia');
// Costa (contorno de tierra firme e islas) y fronteras internas por separado, como en un grabado
const landTopo = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = path(feature(landTopo, landTopo.objects.land));
const fronteras = path(mesh(topo, topo.objects.countries, (a, b) => a !== b));

const lineAt = (lat) => path({ type: 'LineString', coordinates: Array.from({ length: 61 }, (_, i) => [-125 + i * 1.6, lat]) });
const graticule = path(geoGraticule().extent([[-120, -60], [-30, 35]]).step([15, 15])());

const out = {
  viewBox: `0 0 ${W} ${H}`,
  land,
  fronteras,
  colombia: path(colombia),
  graticule,
  ecuador: lineAt(0),
  cancer: lineAt(23.44),
  capricornio: lineAt(-23.44),
  yCancer: +projection([-75, 23.44])[1].toFixed(1),
  yEcuador: +projection([-75, 0])[1].toFixed(1),
  yCapricornio: +projection([-75, -23.44])[1].toFixed(1),
  colombiaCentro: projection([-73.5, 4.5]).map((n) => +n.toFixed(1)),
  tarazaPunto: projection([-75.4, 7.58]).map((n) => +n.toFixed(1)), // Tarazá, Antioquia (aprox.)
  // Lámina «Origen y viaje» (cap. IV): Amazonía, Orinoquía y Santarém (Brasil), aprox.
  amazonia: projection([-63, -4.5]).map((n) => +n.toFixed(1)),
  orinoquia: projection([-67, 6.5]).map((n) => +n.toFixed(1)),
  santarem: projection([-54.7, -2.44]).map((n) => +n.toFixed(1)),
};
mkdirSync('src/assets', { recursive: true });
writeFileSync('src/assets/mapa-neotropico.json', JSON.stringify(out));
console.log('✓ mapa-neotropico.json', (JSON.stringify(out).length / 1024).toFixed(0), 'KB ·', americas.length, 'países');
