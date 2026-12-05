// Genera texturas procedurales ligeras (semilla fija, deterministas):
//  · public/textures/grano-fino.png — tira de 4 cuadros de ruido (256×256 c/u) para el grano animado por pasos
// Uso: node scripts/generate-textures.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

mkdirSync('public/textures', { recursive: true });

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const T = 256, FRAMES = 4;
const W = T * FRAMES;
const buf = Buffer.alloc(W * T * 2); // gris + alfa
const rnd = mulberry32(2611);
for (let y = 0; y < T; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 2;
    const r = rnd();
    // Grano: mayoría transparente, motas oscuras finas, algunas fibras claras
    const dark = r < 0.18;
    buf[i] = dark ? 40 + rnd() * 60 : 235;
    buf[i + 1] = dark ? 30 + rnd() * 70 : r > 0.985 ? 60 : 0;
  }
}
await sharp(buf, { raw: { width: W, height: T, channels: 2 } }).png({ compressionLevel: 9 }).toFile('public/textures/grano-fino.png');
console.log('✓ grano-fino.png');
