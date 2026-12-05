// Optimiza fotos de assets-fuente/ → public/img/ (WebP + AVIF, varios anchos para srcset).
// Uso: node scripts/optimize-images.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('public/img', { recursive: true });

const jobs = [
  { src: 'assets-fuente/cocteles/Brisa coctec.png', out: 'coctel-brisa', widths: [480, 800, 1122] },
  { src: 'assets-fuente/cocteles/Claro.png', out: 'coctel-claro', widths: [480, 800, 1122] },
  { src: 'assets-fuente/cocteles/Dosel.png', out: 'coctel-dosel', widths: [480, 800, 1122] },
  { src: 'assets-fuente/cocteles/Fogón coctel.png', out: 'coctel-fogon', widths: [480, 800, 1122] },
  { src: 'assets-fuente/nevera.jpeg', out: 'foto-nevera', widths: [640, 1200] },
  { src: 'assets-fuente/Berkana.jpeg', out: 'foto-botella-mano', widths: [640, 1200] },
];

for (const j of jobs) {
  for (const w of j.widths) {
    const base = sharp(j.src).rotate().resize({ width: w, withoutEnlargement: true });
    await base.clone().webp({ quality: 80 }).toFile(`public/img/${j.out}-${w}.webp`);
    await base.clone().avif({ quality: 55 }).toFile(`public/img/${j.out}-${w}.avif`);
  }
  console.log('✓', j.out);
}
