// Extrae del PDF de la etiqueta los assets que usa el sitio:
//  · public/textures/etiqueta-{frontal,trasera}.webp  (texturas para la botella 3D)
//  · public/svg/wordmark.svg                           (caligrafía «Berkana», vectorial)
//  · public/svg/monograma.svg                          (sello «B» de la trasera)
//  · public/textures/papel-arrugas.webp, papel-grano.webp (texturas de papel de la etiqueta)
//  · public/img/valquiria.webp, public/img/bosque-grabado.webp (ilustraciones de la etiqueta)
// Uso: node scripts/extract-label.mjs
import * as mupdf from 'mupdf';
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SRC = 'assets-fuente/Reordenada_Etiqueta Berkana Semiseca.pdf';
for (const d of ['public/textures', 'public/svg', 'public/img', 'src/assets/svg', '.cache/label']) mkdirSync(d, { recursive: true });

const doc = mupdf.Document.openDocument(readFileSync(SRC), 'application/pdf');
const RGB = mupdf.ColorSpace.DeviceRGB;
const DPI = 600;

function pageSvg(page) {
  const buf = new mupdf.Buffer();
  const w = new mupdf.DocumentWriter(buf, 'svg', 'text=path');
  const dev = w.beginPage(page.getBounds());
  page.run(dev, mupdf.Matrix.identity);
  w.endPage();
  w.close();
  return buf.asString();
}

/** Devuelve los <path> de nivel de dibujo cuyos índices se indiquen, con relleno de tinta. */
function pickPaths(svg, indices) {
  const all = [...svg.matchAll(/<path([^>]*)\/>/g)].map((m) => m[1]);
  return indices
    .map((i) => {
      const a = all[i];
      const d = a.match(/ d="([^"]*)"/)[1];
      const t = a.match(/transform="([^"]*)"/);
      return `<path${t ? ` transform="${t[1]}"` : ''} d="${d}"/>`;
    })
    .join('\n  ');
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ── Página 1: frontal ─────────────────────────────────────────────
const front = doc.loadPage(0);
const back = doc.loadPage(1);

for (const [name, page] of [['frontal', front], ['trasera', back]]) {
  const s = DPI / 72;
  const pix = page.toPixmap(mupdf.Matrix.scale(s, s), RGB, false, true);
  const png = Buffer.from(pix.asPNG());
  writeFileSync(`.cache/label/${name}.png`, png);
  // Textura 3D: 1280×2048 (proporción 75×120 mm = 0,625)
  await sharp(png).resize(1280, 2048).webp({ quality: 90 }).toFile(`public/textures/etiqueta-${name}.webp`);
  // Versión estática (fallback sin WebGL / Open Graph)
  await sharp(png).resize(640, 1024).webp({ quality: 82 }).toFile(`public/img/etiqueta-${name}-640.webp`);
}

// Wordmark: en el SVG de mupdf los trazos visibles de la caligrafía son los paths 29–35
// (15–21 están en un grupo con opacity=0 y 22–28 son contornos auxiliares de Illustrator).
// Caja de la caligrafía en la página: x 10.5–203.1, y 8.1–81.0 pt.
const frontSvg = pageSvg(front);
writeFileSync(
  'public/svg/wordmark.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="9.5 7 195 75" role="img" aria-label="Berkana">
  <g fill="currentColor">
  ${pickPaths(frontSvg, range(29, 35))}
  </g>
</svg>
`,
);

// Monograma (sello «B» con ornamento) de la trasera: paths 140–152, caja x 115–134, y 293–315 pt.
const backSvg = pageSvg(back);
writeFileSync(
  'public/svg/monograma.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="114 292 21 24" role="img" aria-label="Monograma de Berkana">
  <g fill="currentColor">
  ${pickPaths(backSvg, range(140, 152))}
  </g>
</svg>
`,
);

// ── Imágenes incrustadas ──────────────────────────────────────────
function images(page) {
  const out = [];
  page.toStructuredText('preserve-images').walk({
    onImageBlock(bbox, _m, img) {
      out.push({ bbox, pix: img.toPixmap().convertToColorSpace(RGB) });
    },
  });
  return out;
}
const fImgs = images(front);
// [0] valquiria (1254²), [1] papel arrugado (1920×1386), [2] grano (2000²)
const png = (p) => Buffer.from(p.asPNG());
// Texturas de papel: se normalizan (media ≈ 238/255) para que, multiplicadas sobre una base
// ≈ #F1EEDD (la del PDF), den el tono real de la etiqueta (≈ #D2D0C3). Para que se repitan
// sin costuras se usa «desplazar media tesela y fundir»: en los bordes manda la copia
// desplazada (continua al repetirse) y en el centro la original (continua donde la copia
// tiene su costura). Se hace primero en X y luego en Y.
async function seamlessTexture(buf, out, width, targetMean = 238, contrast = 0.8) {
  const { channels } = await sharp(buf).grayscale().stats();
  const mean = channels[0].mean;
  const { data, info } = await sharp(buf).grayscale().linear(contrast, targetMean - mean * contrast).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const blendAxis = (src, axis) => {
    const dst = new Float32Array(w * h);
    const n = axis === 'x' ? w : h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = (axis === 'x' ? x : y) / (n - 1);
        const a = Math.pow(Math.sin(Math.PI * t), 2); // 0 en bordes, 1 en el centro
        const sx = axis === 'x' ? (x + (w >> 1)) % w : x;
        const sy = axis === 'y' ? (y + (h >> 1)) % h : y;
        dst[y * w + x] = src[y * w + x] * a + src[sy * w + sx] * (1 - a);
      }
    }
    return dst;
  };
  const fx = blendAxis(Float32Array.from(data), 'x');
  const fy = blendAxis(fx, 'y');
  const outBuf = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) outBuf[i] = Math.max(0, Math.min(255, Math.round(fy[i])));
  await sharp(outBuf, { raw: { width: w, height: h, channels: 1 } }).resize(width).webp({ quality: 74 }).toFile(out);
}
await seamlessTexture(png(fImgs[1].pix), 'public/textures/papel-arrugas.webp', 1920, 238, 0.85);
await seamlessTexture(png(fImgs[2].pix), 'public/textures/papel-grano.webp', 1024, 240, 0.7);

// Valquiria y bosque: recortes del raster de la página (ya compuestos con su máscara).
// Se usan con mix-blend-mode: multiply sobre papel; el fondo se blanquea.
async function cutout(name, page, [x0, y0, x1, y1], out, width) {
  const raster = readFileSync(`.cache/label/${name}.png`);
  const s = DPI / 72;
  const region = { left: Math.round(x0 * s), top: Math.round(y0 * s), width: Math.round((x1 - x0) * s), height: Math.round((y1 - y0) * s) };
  // Luminancia → alfa: lo oscuro queda opaco, el papel desaparece.
  const { data, info } = await sharp(raster).extract(region).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const a = Math.max(0, Math.min(255, ((185 - l) / 145) * 255)); // papel ≈ 210 → 0 (sin moteado)
    rgba[j] = data[i]; rgba[j + 1] = data[i + 1]; rgba[j + 2] = data[i + 2]; rgba[j + 3] = a;
  }
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .resize(width)
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(out);
}
// Valquiria: imagen original (estatua de bronce) + su máscara suave, que mupdf deja en el SVG (mask_2).
{
  const m = frontSvg.match(/<mask id="mask_2">[\s\S]*?xlink:href="data:image\/png;base64,([^"]+)"/);
  const mask = await sharp(Buffer.from(m[1].replace(/\s/g, ''), 'base64')).toColourspace('b-w').raw().toBuffer();
  const rgb = await sharp(png(fImgs[0].pix)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = rgb.info;
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    rgba[i * 4] = rgb.data[i * 3]; rgba[i * 4 + 1] = rgb.data[i * 3 + 1]; rgba[i * 4 + 2] = rgb.data[i * 3 + 2];
    rgba[i * 4 + 3] = mask[i];
  }
  await sharp(rgba, { raw: { width, height, channels: 4 } }).trim().resize(900).webp({ quality: 80, alphaQuality: 85 }).toFile('public/img/valquiria.webp');
}
await cutout('trasera', back, [37, 32, 176, 111], 'public/img/bosque-grabado.webp', 1200);

// Copias importables desde el código (SVG en línea: se puede animar y heredar color)
for (const n of ['wordmark', 'monograma']) writeFileSync(`src/assets/svg/${n}.svg`, readFileSync(`public/svg/${n}.svg`));

console.log('Assets de la etiqueta generados en public/ y src/assets/svg/.');
