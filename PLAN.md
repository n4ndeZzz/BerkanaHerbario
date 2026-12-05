# PLAN.md — Sitio web Berkana · «El herbario del Neotrópico»

> Fase 0: auditoría y plan. **No se ha escrito código.** Este documento espera aprobación antes de empezar la Fase 1.
> Rama: `feat/sitio-web` (creada desde `main` @ `d4dcf69`). Sin push.

---

## 1. Auditoría del repositorio

| Elemento | Estado |
|---|---|
| Ramas | `main` (local + `origin/main`). Ahora también `feat/sitio-web`. |
| Commits | 2: `e972818 Update README…` y `d4dcf69 Delete README.md`. El README fue borrado; no hay contenido previo. |
| `package.json`, stack, `.gitignore` | **No existen.** Repo vacío → se usa el stack del brief (Vite + TypeScript vanilla) sin conflicto. |
| Sin seguimiento | `BRIEF_SITIO_BERKANA.md`, `assets-fuente/` (≈ 8,6 MB). |

### Herramientas disponibles en la máquina
- Node 22.20 · npm 10.9 · Python 3.13 con Pillow 12 y OpenCV 5.
- **No hay** `pdftoppm`, PyMuPDF, Inkscape, ImageMagick ni potrace.
- **Playwright no está instalado.**

Cómo lo resuelvo sin salirme del repo (regla 0.1):
- Rasterizar el PDF y extraer vectores: paquete npm `mupdf` (WASM) como `devDependency`, ejecutado con un script en `scripts/`. No hace falta instalar nada global.
- Optimizar imágenes: `sharp` como `devDependency` (WebP/AVIF, `srcset`).
- Playwright: `devDependency` y navegadores descargados **dentro del repo** con `PLAYWRIGHT_BROWSERS_PATH=./.cache/ms-playwright` (en `.gitignore`). Por defecto se instalarían en `%LOCALAPPDATA%`, es decir, fuera del repo, y por eso lo cambio.

---

## 2. Auditoría de assets (`assets-fuente/`)

| Archivo | Qué es | Observaciones |
|---|---|---|
| `Berkana.jpeg` (3024×4032) | Botella en mano, luz baja | Buena referencia de **silueta**: botella alta tipo Bordeaux/«flint», vidrio transparente, hombro redondeado, cuello largo, cápsula negra con un pequeño cuadro dorado. Cámara de aire visible en el cuello. La base se ve plana; **no se aprecia si tiene *punt***. |
| `nevera.jpeg` (2160×3840) | 4 botellas en la puerta de la nevera | Es la mejor referencia de **color del líquido**: ámbar cobrizo con velo leve. Nivel de llenado: a la altura del cuello, justo bajo la cápsula. |
| `Berkana_Carta_Cocteles.pdf` (1 pág.) | Carta: Brisa, Claro, Dosel, Fogón | Fondo crema degradado, filetes oro viejo, nombres en script y textos en serif tipo Cormorant. Dice **«Hidromiel del trópico»**, **«semiseca 11,5 %»** y «Prohibida su venta a menores de edad». |
| `cocteles/*.png` (4 × 1122×1402, ≈ 1,9 MB c/u) | Fotos de estudio de los cócteles | Uso directo en el Cap. IX tras convertir a WebP/AVIF (≈ 120–200 KB c/u). Al fondo aparece la botella desenfocada. |

### Colores muestreados (provisionales)
| Muestra | Hex | Comentario |
|---|---|---|
| Líquido, nevera (contraluz) | `#BD763F` / `#B86326` | Más cobrizo que el `--ambar #D98E2B` del brief |
| Líquido, en mano (luz baja) | `#5B4826` → `#39270E` | Sombras profundas, útil para `attenuationColor` en bordes y base |
| Papel de la etiqueta (nevera) | `#C9BCAC` | Más cálido y gris que `--papel-salvia #C8CABB`; falta muestrearlo en el PDF |
| Cápsula | `#171612` | ≈ `--tinta` |
| Fondo de la carta | ≈ `#F3E9D2` → `#EADFC8` | Coincide con `--crema` |

→ **Propuesta:** dejar los tokens del brief y ajustar `--ambar` hacia `#C47A34` y `--ambar-profundo` hacia `#8E4E17` cuando muestree el PDF de la etiqueta. Si `--papel-salvia` cambia, también lo hago con ese muestreo, no con las fotos (tienen balance de blancos distinto).

### ⚠️ Discrepancias detectadas (necesito tu decisión)
1. **Falta el PDF de la etiqueta** `Reordenada_Etiqueta_Berkana_Semiseca.pdf`. Es crítico: de ahí salen el wordmark SVG, las texturas 3D de las etiquetas frontal y trasera, el grabado del bosque y el muestreo del papel salvia.
2. **La etiqueta de las fotos no coincide con el brief:**
   - Las fotos dicen *«Hidromiel del trópico»*, *«Hecho con miel de hevea brasiliensis»*, *«Elaborado en Barbosa, Antioquia»* y *«Semiseca 11,5 %»*.
   - El brief dice *«Hidromiel del Neotrópico»* y *12 %*.
   - La ilustración frontal de las fotos es una **estatua de guerrero con casco alado**, que choca con «cero clichés vikingos».
   - Supongo que «Reordenada» es una **versión nueva** de la etiqueta, distinta de la embotellada. ¿Es así? ¿Qué versión se modela en 3D y cuál se cita en el sitio?
3. Los nombres de las fotos no son los del brief (`botella-*.jpg`). No es problema, solo lo anoto.

---

## 3. Stack (confirmado por el repo vacío)

- **Vite + TypeScript** vanilla modular, `base` configurable por variable de entorno (`VITE_BASE`) para GitHub Pages, Netlify o Vercel. Despliegue sin configurar.
- **Runtime:** `three`, `gsap` (+ `ScrollTrigger`, gratuito), `lenis`, `@fontsource/cormorant-garamond`, `@fontsource/im-fell-english`, `@fontsource/im-fell-dw-pica` y `@fontsource/jost` (rótulos; alternativa `barlow-condensed`). Todas OFL.
- **Sin** `lottie-web` por ahora: los trazos SVG + GSAP cubren lo mismo con menos peso.
- **Dev:** `typescript`, `vite`, `sharp`, `mupdf`, `@playwright/test`, `lighthouse` (vía script local).
- Split text propio (no el plugin de pago).

## 4. Estructura

```
/assets-fuente/            originales (no se sirven, no se tocan)
/scripts/                  extract-label.mjs, optimize-images.mjs, screenshots.mjs
/public/
  img/ (cocteles webp/avif, fotos), textures/ (papel, grano, arrugas, etiquetas),
  svg/ (wordmark, láminas), og/ (imagen Open Graph), favicon.svg
/src/
  main.ts
  styles/ tokens.css · paper.css · type.css · components.css · chapters/*.css
  core/ scroll.ts · motion.ts · reduced-motion.ts · preloader.ts · menu.ts · reading-mode.ts · i18n.ts
  components/ tape.ts · seal.ts · tag.ts · pill.ts · marquee.ts · magnifier.ts · drag-canvas.ts · ink-blob.ts · sap-thread.ts
  illustrations/ hevea-hoja.ts, hevea-rama.ts, … (una lámina por archivo, SVG generado por código)
  chapters/ 00-preloader … 10-contacto, 11-pie
  three/ scene.ts · bottle.ts · liquid.ts · labels.ts · cap.ts · hotspots.ts · quality.ts
  content/ es.json · producto.json
/tests/visual.spec.ts      capturas 1440×900 y 390×844 + consola limpia
/capturas/                 (gitignored) salida de Playwright
CONTENIDO_PENDIENTE.md · CREDITOS.md · README.md · PLAN.md
```

`producto.json` (fuente única): `nombre`, `categoria: "Semiseca"`, `abv: 12` con `TODO(confirmar)`, `lote`, `origen`, `maceracion`, `contacto[]`, `capacidad: null` y `cierre: null`.

---

## 5. Enfoque técnico por bloques clave

- **Papel:** si el parche del PDF sirve, lo recorto y lo vuelvo teselable (*offset* + mezcla de bordes con Pillow/sharp). Si no, uso `feTurbulence`. El grano va en una tira PNG de 4 cuadros animada con `steps()`, a 3–4 fps. Las arrugas son un PNG de normales/sombras pre-renderizado (más barato que `feDiffuseLighting` en vivo). Las manchas se generan con semilla fija. Todas las capas se apagan con reduced-motion y en dispositivos débiles (`hardwareConcurrency`/`deviceMemory`).
- **Wordmark:** con `mupdf` extraigo la página como SVG.
  - Si el script es texto con una fuente embebida, `mupdf` igual exporta los contornos de los glifos como paths.
  - Plan B: vectorizar con OpenCV (contornos + simplificación) desde un raster a 600 dpi.
  - Plan C: usar una script similar y avisarte.
- **Scroll:** Lenis sincronizado con el ticker de GSAP. Las secciones horizontales y de ascenso usan `ScrollTrigger` con `pin` y `scrub`. En móvil se mantiene el mismo mecanismo, con rieles más cortos. Prefiero `pinType: transform` solo si iOS lo exige.
- **Mesa del naturalista:** lienzo con arrastre por Pointer Events, inercia propia (fricción exponencial), límites elásticos, flechas del teclado y `touch-action` controlado para no secuestrar el scroll vertical: el arrastre se activa tras un gesto horizontal o con un botón «Explorar la mesa».
- **Botella 3D:** silueta `LatheGeometry` basada en `Berkana.jpeg` (calibro las proporciones con medidas en píxeles mientras no tenga las reales). Cápsula negra como módulo aislado. Uso `RoomEnvironment` + `PMREM`. Calidad adaptativa (DPR y transmisión) según FPS medido.

---

## 6. Assets faltantes (pídotelos)

**Bloqueantes:**
- [ ] `Reordenada_Etiqueta_Berkana_Semiseca.pdf` (pág. 1 frontal, pág. 2 trasera).

**Importantes para la botella 3D (Fase 3):**
- [ ] Fotos de la botella de **frente, perfil, base y cuello/cierre**, con fondo neutro y buena luz.
- [ ] **Medidas reales:** altura total, diámetro del cuerpo, alto del hombro, largo del cuello y ancho/alto de cada etiqueta.
- [ ] **Capacidad (ml)** y **tipo de cierre** (¿corcho con cápsula termoencogible? ¿cera? ¿tapa rosca forrada?).

**Opcionales:**
- [ ] Monograma «B» en vector si existe. Si no, lo derivo de la «B» del wordmark.
- [ ] Nombre de la fuente script de la etiqueta y de la carta (parecen la misma familia).
- [ ] Redes sociales, puntos de venta, envíos y precios (o confirmar que quedan como `TODO`).

---

## 7. Datos a re-verificar antes de publicar (sección 12)

Los verifico en la web durante la Fase 2, capítulo por capítulo, y registro los enlaces en `CREDITOS.md`. Los que me parecen más frágiles:
- Distancia de dispersión de semillas de *Hevea* («~33 m»): veré si la fuente primaria dice eso o una cifra menor.
- Colombia ≈ 29.769 especies: año y fuente del Catálogo de Plantas y Líquenes de Colombia.
- 1.º en orquídeas y 3.º en palmas: fuente y año.
- «Miel de caucho clara, suave, cristaliza con facilidad»: fuente vietnamita concreta.
- Pacbitun / balché / *Lonchocarpus violaceus* (800–850 d. C.): artículo de origen.
- Texto legal vigente (Ley 30 de 1986, art. 16, y Ley 124 de 1994) y su aplicación a publicidad web.

---

## 8. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Falta el PDF de la etiqueta | Alto: wordmark, texturas 3D, paleta | Fase 1 arranca con placeholders aislados (el wordmark va en un único componente) y los reemplazo en cuanto llegue. |
| Etiqueta con casco alado vs «cero clichés vikingos» | Medio, de marca | Decisión tuya. El sitio no reutiliza esa ilustración salvo que me lo pidas; la botella 3D muestra la etiqueta tal cual sea. |
| 13+ láminas grabadas hechas por código | **El mayor esfuerzo y el mayor riesgo de calidad** | Construyo una librería de primitivas de grabado (trama cruzada procedural recortada por máscara, contornos con grosor variable). Donde haya grabados de dominio público de calidad (BHL, Wikimedia, p. ej. Köhler para canela o fresa), los propongo con licencia registrada en `CREDITOS.md`. |
| Rendimiento móvil (texturas + GSAP + WebGL con transmisión) | Alto | Capas apagables, botella con carga diferida y render pausado fuera de pantalla, calidad adaptativa por FPS, presupuesto ≤ 3 MB para el Cap. VI y Lighthouse en la Fase 4. |
| `pin` + Lenis en iOS Safari (saltos, barra de direcciones) | Medio | `ScrollTrigger.normalizeScroll` si hace falta, alturas con `svh` y pruebas en viewport 390×844. |
| Mesa arrastrable vs scroll táctil | Medio | Activación explícita y `touch-action: pan-y` hasta activarla. |
| Discrepancia 12 % vs 11,5 % | Bajo | Variable única `producto.abv` = 12 % con `TODO(confirmar)`, como pide el brief. |
| Datos sin verificar | Medio | No se publica nada sin fuente; los pendientes van a `CONTENIDO_PENDIENTE.md`. |

---

## 9. Estimación por fase y capítulo

Esfuerzo relativo: S ≈ 1–2 h · M ≈ 3–5 h · L ≈ 6–10 h de trabajo de agente, incluida la verificación con capturas.

| Fase / bloque | Talla |
|---|---|
| **F1** Scaffold, tokens, tipografía y scripts de assets | M |
| **F1** Papel (6 variantes), grano, arrugas y manchas | M |
| **F1** Kit: cinta, sello, etiqueta, píldora, marquesina, mancha «B» | M |
| **F1** Scroll (Lenis + GSAP), menú y preloader | M |
| **F1** Cap. I Portada | M |
| **F2** Cap. II Manifiesto | S |
| **F2** Cap. III Neotrópico (mapa grabado + contadores) | M |
| **F2** Cap. IV Árbol de caucho (lámina gigante + 6 hotspots + lupa) | **L** |
| **F2** Cap. V Del nectario a la botella (riel horizontal + ascenso) | **L** |
| **F2** Cap. VII Mesa del naturalista (4 especímenes + mini-mapas) | **L** |
| **F2** Cap. VIII Historia (línea de tiempo horizontal, 6 hitos) | M–L |
| **F2** Cap. IX Cócteles (carrusel con inclinación) | M |
| **F2** Cap. X Contacto + pie + aviso legal | S–M |
| **F3** Cap. VI Botella 3D + iteración contra fotos (⛔ checkpoint) | **L+** |
| **F4** Pulido: transiciones, hilo de savia, modo lectura, a11y, SEO, Lighthouse | L |
| **F5** README, `CONTENIDO_PENDIENTE.md`, `CREDITOS.md` | S |

Las láminas SVG están repartidas en los capítulos de arriba. En conjunto equivalen a otra L larga.

---

## 10. Preguntas para aprobar la Fase 0

1. **PDF de la etiqueta:** ¿puedes copiarlo a `assets-fuente/`? (Mientras tanto, la Fase 1 avanza con placeholders.)
2. **Versión de etiqueta:** la de las fotos dice «del trópico», 11,5 % y lleva el guerrero alado. ¿La «Reordenada» es distinta? ¿El sitio dice «Hidromiel del **Neo**trópico» aunque la botella actual diga «del trópico»?
3. **Aviso legal y verificación de edad:** propongo incluir ambos: un modal sobrio tipo pliego («¿Eres mayor de edad?») y la leyenda en el pie. El texto exacto lo verifico en la Fase 4. ¿De acuerdo?
4. **¿Versionar `assets-fuente/` en git?** Son ≈ 8,6 MB de originales. Propuesta por defecto: **sí** versionar las fotos y los PDF (son la fuente de verdad) y **no** el brief, salvo que quieras. ¿O prefieres mantener `assets-fuente/` fuera de git con `.gitignore`?
5. **Guiño nórdico:** con la estatua alada ya en la etiqueta, propongo que el sitio se limite a la etiqueta lateral del Manifiesto (runa del abedul) y al hito de la *Prose Edda* en la línea de tiempo, nada más. ¿OK?
6. **Herramientas locales:** ¿OK con instalar `mupdf`, `sharp` y Playwright como devDependencies, y los navegadores de Playwright en `./.cache/` dentro del repo (~300 MB, ignorado por git)?

Cuando me des el OK (y respuestas o defaults a lo anterior), arranco la **Fase 1**.

---

## 11. Respuestas recibidas (2026-12-03) y hallazgos nuevos

**Decisiones:**
1. Etiquetas definitivas: `assets-fuente/Reordenada_Etiqueta Berkana Semiseca.pdf` ✅
2. El sitio dice **«Hidromiel del Neotrópico»** ✅
3. Aviso legal en el pie + verificación de mayoría de edad: **sí** ✅
4. Se versionan `assets-fuente/` (fotos y PDF). El brief queda fuera de git (`.gitignore`) ✅
5. Lo nórdico **sí cabe como guiño recurrente**. La etiqueta lleva una **valquiria con casco alado** y eso es parte de la marca. Ajuste de criterio: el sitio puede tener guiños nórdicos (la valquiria, la runa, el Hidromiel de la Poesía), pero la narrativa no gira solo en torno a lo nórdico: el eje sigue siendo el Neotrópico, la botánica y la historia de la bebida. Se mantiene evitar la estética de «disfraz vikingo» genérica (hachas, tipografías rúnicas, cuernos de beber).
6. Herramientas locales: **pendiente** de tu respuesta (te lo expliqué en el chat).

**Lo que leí del PDF de la etiqueta** (estructura interna, sin renderizar):
- 2 páginas (frontal y trasera). **Cada una mide 212,6 × 340,2 pt = 75 × 120 mm**: ese es el tamaño real de la etiqueta.
- Hecho en Illustrator 29. Fuentes embebidas: **Aileron** (Regular, SemiBold, Bold, Italic, Bold/Black Italic), una sans libre.
- No hay una fuente script embebida, así que el wordmark «Berkana» está **trazado en vectores** y se puede extraer como SVG limpio.
- 6 imágenes raster dentro: probablemente la valquiria, el grabado y la textura de papel.

**Ficha de la botella** (`botellas e info.png`):
- 750 ml, vidrio flint transparente.
- Boca para **corcho B.30**, con tapón sintético 29×12/20.
- Silueta de la botella tipo «Oslo» alta y recta, de hombro redondeado y cuello largo; coincide con las fotos.

**Siguen faltando:**
- **Altura total y diámetro del cuerpo** de la botella: la ficha no los trae (la captura está cortada arriba). Sin ellos, estimo las proporciones a partir de la etiqueta (75 mm de ancho) medida sobre las fotos y lo marco como `TODO(confirmar)`.
- Confirmar si sobre el corcho va una **cápsula termoencogible negra**: en las fotos el cuello es negro con un cuadrito dorado.

