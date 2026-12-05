// Minimapa del mundo para los especímenes del capítulo VII (Natural Earth 1:110m vía world-atlas).
// Salida: src/assets/mapa-mundo.json con la tierra proyectada y los lugares de procedencia.
// Uso: node scripts/build-world.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoPath } from 'd3-geo';

const W = 320, H = 170;
const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
// Mundo completo en Natural Earth (la tierra a 1:110m pesa poco a este tamaño)
const projection = geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' }).clipExtent([[0, 0], [W, H]]);
const path = geoPath(projection).digits(0);
const p = (lon, lat) => projection([lon, lat]).map((n) => +n.toFixed(1));

const out = {
  viewBox: `0 0 ${W} ${H}`,
  land: path(land),
  lugares: {
    andes: p(-77, -6),          // Andes del norte y centro (uchuva)
    chile: p(-73, -37),         // Fragaria chiloensis
    virginia: p(-77, 38),       // Fragaria virginiana (este de Norteamérica)
    bretana: p(-3, 48),         // Bretaña: el cruce, hacia 1750
    europa: p(20, 47),          // Prunus avium: Europa – Asia occidental
    asiaOcc: p(45, 39),
    srilanka: p(80.7, 7.8),     // Cinnamomum verum
    taraza: p(-75.4, 7.58),     // de donde sale la miel
  },
};
mkdirSync('src/assets', { recursive: true });
writeFileSync('src/assets/mapa-mundo.json', JSON.stringify(out));
console.log('✓ mapa-mundo.json', (JSON.stringify(out).length / 1024).toFixed(0), 'KB');
