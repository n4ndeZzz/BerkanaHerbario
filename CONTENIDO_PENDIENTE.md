# Contenido pendiente — Berkana

Todo lo que aquí aparece con `TODO(confirmar)` **no se ha inventado**: el sitio deja la estructura lista y espera el dato de la marca. Se actualiza en cada fase.

## Producto (`src/content/producto.json`)
- ✅ **% alcohol: 12 %.** Medido por la marca (dic. 2026). Es el único valor que usa el sitio, desde la variable `abv`. Nota: la **carta de cócteles en PDF** aún dice 11,5 %; conviene actualizarla.
- ✅ **Categoría «semiseca»:** estado «semi» certificado por un maestro cervecero y un enólogo mediante mediciones y pruebas. El sitio no publica cifras de dulzor (no se han entregado).
- `TODO(confirmar)` **Medidas de la botella:** **estimadas a partir de las fotos**: altura ≈ 336 mm y diámetro ≈ 74 mm. Están deducidas de las proporciones de la foto de producto (alto/diámetro ≈ 4,54), de la capacidad de 750 ml y del ancho real de la etiqueta (75 mm, leído del PDF). Base de la etiqueta a ≈ 60 mm del fondo.
- Cierre (confirmado por el dueño): corcho B.30 (tapón sintético 29×12/20) con **cápsula termoencogible negra**, un **cuadrito dorado** y el **tope dorado**.
- Estabilidad del lote: **no** publicar «sin sedimento», «filtrada», «estable» ni «cristalina». El líquido real es algo turbio.

## Marca
- `TODO(confirmar)` Historia fundacional (quiénes, desde cuándo, por qué).
- `TODO(confirmar)` Proceso exacto: proporciones del mosto, tiempos, levadura y reposo. No se publicarán cifras sin confirmación.
- Redes sociales propias de Berkana: llegarán más adelante (decisión del dueño, 4 dic. 2026); el sitio no las muestra por ahora.
- ✅ Precios, pedido mínimo y envíos **no se publican**: se conversan directamente por chat (decisión del dueño, 4 dic. 2026).

## Carta de cócteles (Capítulo IX)
- Textos tomados de `Berkana_Carta_Cocteles.pdf`, con tres ajustes: el % sale de `producto.abv` (12 %, no el 11,5 % del PDF); «El insignia de Berkana» pasó a «El cóctel insignia de Berkana»; y se mantiene «Hidromiel del Neotrópico» (el PDF dice «Hidromiel del trópico»).
- La carta y la receta de Claro dicen «twist de naranja»; el brief decía solo «twist». Se usa el texto del PDF.
- `TODO(confirmar)` Medidas y preparación de cada cóctel (no se publican: la carta impresa no las trae).

## Botella 3D (Capítulo VI)
- Silueta en `src/three/botella-config.ts` (un solo objeto): proporciones **promediadas** entre la foto en mano y la del catálogo del envase. Inicio del hombro al 65,5 % de la altura, base del cuello al 75,5 % y cápsula desde el 81,5 %. Cuello exterior de ≈ 30 mm y boca de 18,5 mm (corcho B.30). Nivel de llenado al 74,5 %. `TODO(confirmar)` con medidas reales.
- Etiquetas: texturas del PDF (frontal y trasera, 75 × 120 mm, base a 60 mm del fondo).
- Color del líquido calibrado a ojo frente a la foto en mano: dorado en el centro, ámbar en el cuerpo y pardo en los bordes, con un velo de turbidez leve.

## Dónde conseguirla (Capítulo X)
- ✅ **Distribuidor principal: 1030 Café** (confirmado por el dueño, 4 dic. 2026). Datos tomados de su página de enlaces (`tr.ee/dxiHqpcBeP`): «Café de origen & encuentro»; Centro Comercial Plaza Beillín · Av. 40 Diagonal 55A #41, Hermosa Provincia, Bello, Antioquia; Instagram `@cafe1030_`; enlace de mapa. La página se presenta como «1030 CAFÉ»; el sitio escribe «1030 Café». No se publican horarios porque la página de enlaces no los trae.
- Pedidos directos: los dos números de la etiqueta (WhatsApp y llamada). ✅ Número principal: **321 813 45 47** (decisión del dueño, 4 dic. 2026): va primero en la lista y recibe la nota del formulario.
- El esquema del valle (Fig. 20) es ilustrativo y sin escala: el río Medellín corre hacia el norte por Bello, Copacabana y Girardota hasta Barbosa.

## Legal
- Leyenda de alcohol: el sitio usa, provisionalmente, *«El exceso de alcohol es perjudicial para la salud. Prohíbase el expendio de bebidas embriagantes a menores de edad.»* `TODO(verificar)`: texto vigente exacto y su obligatoriedad en publicidad web (Fase 4).
- Verificación de mayoría de edad: **incluida** en el preloader (decisión del dueño). La respuesta se recuerda en el navegador del visitante.

## Créditos de imágenes de la etiqueta
- `TODO(confirmar)` Origen y licencia de la **fotografía de la estatua de la valquiria**, del **grabado del bosque** y de las **texturas de papel** incluidas en el PDF de la etiqueta. Ver `CREDITOS.md`.

## Datos a re-verificar antes de publicar (Fase 2)
- ✅ Flora de Colombia: **≈ 27.860 especies de plantas y líquenes** (MinAmbiente, 2019). El brief proponía 29.769, pero esa cifra no tiene fecha ni fuente verificable; el dueño aprobó usar 27.860 (3 dic. 2026). 1.º en orquídeas y 3.º en palmas confirmados en la misma fuente.
- ✅ **Dispersión de semillas de *Hevea*:** el brief decía «hasta ~33 m», pero ninguna fuente lo respalda (los ~30 m corresponden a otra euforbiácea, el jabillo, *Hura crepitans*). El sitio dice **«hasta unos 15 metros»**, la cifra de la literatura científica. Ver `CREDITOS.md`.
- ✅ **Etimología de *Hevea*:** las fuentes coinciden en que viene de una voz indígena sudamericana, pero no en la lengua exacta (Wiktionary dice quechua *hyeve*; Merriam-Webster la remite al español *jebe*, «de origen amerindio»). El sitio no nombra la lengua: dice «una voz indígena sudamericana… en español sobrevive como *jebe*».
- ✅ **Nectarios extraflorales y refoliación:** la miel viene de glándulas en el ápice del pecíolo de las hojas jóvenes, durante la renovación del follaje (fuentes apícolas de India y Vietnam).
- ✅ **Introducción en Asia, 1876:** semillas de Santarém (Brasil) germinadas en Kew; las plántulas fueron enviadas a Asia ese mismo año.
- ✅ «La miel de caucho es clara, suave y cristaliza con facilidad»: una farmacia vietnamita (Long Châu) la describe como amarillo claro, de dulzor suave, y fácil de cristalizar por su alto contenido de glucosa. El sitio lo presenta como característica general, no como garantía del lote.
- `TODO(confirmar)` **Altitud de Tarazá (~125 m s. n. m.):** no la encontré en una fuente verificable, así que el sitio no la publica. El clima Af (selva tropical) sí está confirmado.
- ✅ **Origen de la miel:** de **árboles de caucho silvestres** de Tarazá (confirmado por el dueño, 3 dic. 2026).
- ✅ **Fresa de jardín:** el brief decía «inicios del s. XVIII», pero el cruce *F. chiloensis* × *F. virginiana* ocurrió en Bretaña **hacia 1750**; lo de inicios de siglo es la llegada de la fresa chilena a Francia (1714). El sitio dice ambas cosas, cada una en su fecha.
- ✅ Uchuva (*Physalis peruviana*): nativa de los Andes de Suramérica. Cereza (*Prunus avium*): Europa, Asia occidental y norte de África. Canela (*Cinnamomum verum*): Sri Lanka.
- ✅ **Cereza y canela de la maceración:** cereza dulce (*Prunus avium*) **en almíbar** y **canela de Ceilán** (*Cinnamomum verum*), confirmado por el dueño (3 dic. 2026).
- ✅ ***Balché* en Pacbitun:** residuos en un vaso de mármol estilo Ulúa (estudio de residuos absorbidos, 2022). La fecha **800–850 d. C.** (Clásico Terminal) viene de un resumen de ponencia de la SAA; el patio donde apareció se usó entre 600 y 900 d. C. *Lonchocarpus violaceus* es la especie que da el estudio; otras fuentes dicen *L. longistylus*.
- ✅ **Xtabentún:** el sitio dice solo «un licor de anís y miel». Las fuentes no coinciden en si se hace con miel de *Melipona*, así que no se afirma.
- ✅ **Jiahu:** bebida de arroz, miel y fruta (espino o uva), hacia 7000–6600 a. C. (McGovern y col., *PNAS*, 2004).
- ✅ **Plinio:** la *hydromeli* aparece en *Historia natural*, libro XIV, cap. 20. El hito «Edad del Bronce» del brief se rotuló «Prehistoria», porque la raíz *médʰu* es protoindoeuropea y no pude fechar con fuente la llegada de la bebida a Europa.

## Tipografías
- ✅ El sitio usa solo las fuentes de la etiqueta (`fuentex.zip`): Blosta, Blosta Script y Aileron.
- ✅ **Licencia web de Blosta:** confirmada por el dueño. Aileron es CC0, sin restricciones.

