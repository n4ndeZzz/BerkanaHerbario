# Créditos y licencias

## Material de la marca (Berkana)
Archivos originales en `assets-fuente/`, entregados por el dueño. Las versiones optimizadas están en `public/` y `src/assets/` y se generan con `npm run assets`.
- **Etiqueta frontal y trasera** (`Reordenada_Etiqueta Berkana Semiseca.pdf`): de ahí salen el wordmark «Berkana» (vectores), el monograma «B», las texturas de etiqueta para la botella 3D, las texturas de papel y las ilustraciones (valquiria y bosque grabado).
  - `TODO(confirmar)` Origen y licencia de la **fotografía de la estatua de la valquiria**, del **grabado del bosque** y de las **texturas de papel** que trae el PDF. Si alguno es material de stock, conviene registrar la licencia aquí.
- **Carta de cócteles** (`Berkana_Carta_Cocteles.pdf`) y **fotografías de los cócteles** (`cocteles/`).
- **Fotografías de la botella** (`Berkana.jpeg`, `nevera.jpeg`) y **ficha técnica de la botella** (`botellas e info.png`).

## Ilustraciones del sitio
- **Lámina «Hoja trifoliolada de *Hevea brasiliensis*»**: dibujada por código para este sitio (`src/illustrations/hevea-hoja.ts`). Sin material de terceros.
- **Lámina «*Hevea brasiliensis*, de la copa a la raíz»** y los **dibujos de la lupa** (flores, fruto, corteza): dibujados por código para este sitio (`src/illustrations/hevea-arbol.ts`, `hevea-detalles.ts`). La lupa de «Origen y viaje» reutiliza el mapa de Natural Earth.
- **Láminas de uchuva, fresa, cereza y canela** (`src/illustrations/especimenes.ts`) y **minimapas de procedencia**: dibujados por código; el mapa del mundo usa Natural Earth 1:110m (`scripts/build-world.mjs`).
- **Viñetas de la historia** (vasija de Jiahu con arroz, árbol de *médʰu*, ánfora, la olla Óðrerir con las tinajas Són y Boðn, vaso de Pacbitun con *Lonchocarpus*, abeja sin aguijón): dibujadas por código con el kit de grabado (`src/illustrations/historia.ts`, `grabado.ts`). Los nombres Óðrerir, Són y Boðn vienen del *Skáldskaparmál* de Snorri: la olla y las dos tinajas donde los enanos guardaron la sangre de Kvasir.
- **Láminas de cristalería de la carta** (copa de vino blanco, copa balón, vaso rocks y taza de cerámica): dibujadas por código a partir de las fotos de la marca (`src/illustrations/cristaleria.ts`).
- **Mapa del Neotrópico** (`scripts/build-map.mjs`): datos de [Natural Earth](https://www.naturalearthdata.com/) 1:110m, de dominio público, vía el paquete [world-atlas](https://github.com/topojson/world-atlas) (licencia ISC). Proyectado con d3-geo y grabado por código.
- Esquema grabado del valle de Aburrá (Fig. 20, capítulo X): dibujado para este sitio; esquema sin escala, sin datos cartográficos de terceros.

## Tipografías (las de la etiqueta, entregadas por el dueño en `fuentex.zip`; autoalojadas en `src/assets/fuentes/`)
- **Blosta** y **Blosta Script**: títulos en mayúsculas de display y la frase caligráfica de cada título (como «Berkana» en la etiqueta). Archivos WOFF2 tal como vienen en el paquete. Licencia de uso web confirmada por el dueño.
- **Aileron** (Sora Sagano, Dot Colon): entradas, cuerpo, pies de figura, rótulos y textos de las láminas. Pesos Light, Regular y SemiBold con sus cursivas, convertidos a WOFF y recortados al juego latino. Dot Colon la publica como dominio público (CC0).

## Fuentes de datos

### Capítulo III — Neotrópico
- Extensión del Neotrópico (de las tierras bajas tropicales de México, por Centroamérica y las Antillas, a Suramérica) y el árbol de caucho entre sus plantas notables: [Encyclopaedia Britannica, «Neotropical region»](https://www.britannica.com/science/Neotropical-region) y [«Neotropical kingdom»](https://britannica.com/science/Neotropical-kingdom).
- «Más selva húmeda tropical que cualquier otro reino»: [Wikipedia, «Neotropical realm»](https://en.wikipedia.org/wiki/Neotropical_realm). El texto de la etiqueta trasera de la marca dice lo mismo.
- ≈ 27.860 especies de plantas y líquenes; 1.º en orquídeas y 3.º en palmas: [MinAmbiente, «Colombia, segundo país con mayor diversidad de plantas del planeta» (16 de mayo de 2019)](https://www.minambiente.gov.co/bosques-biodiversidad-y-servicios-ecosistemicos/colombia-segundo-pais-con-mayor-diversidad-de-plantas-del-planeta/), con datos del *Catálogo de plantas y líquenes de Colombia* (Bernal, Gradstein y Celis, eds., 2019). El [prólogo del catálogo](https://catalogoplantasdecolombia.unal.edu.co/en/cover-letter/) habla de «28.000» especies.

### Capítulo IV — El árbol de caucho
- Fruto en cápsula de tres semillas que se abre de forma explosiva; flores masculinas y femeninas separadas en la inflorescencia; látex como fuente del caucho natural: [Wikipedia, «Hevea brasiliensis»](https://en.wikipedia.org/wiki/Hevea_brasiliensis).
- Semillas lanzadas **hasta unos 15 m** (y llevadas lejos por los ríos amazónicos): [«Poor seed dispersal, seed germination and seedling survival explain why rubber trees (*Hevea brasiliensis*) do not expand into natural forests in Xishuangbanna», *Forest Ecology and Management* (2015)](https://www.sciencedirect.com/science/article/abs/pii/S0378112715004910); [ScienceDirect Topics, «Hevea»](https://www.sciencedirect.com/topics/agricultural-and-biological-sciences/hevea) («más de 15 m»).
- Área nativa (Bolivia, Brasil, Colombia, Perú, Venezuela): [ICRAF, Agroforestree Database, «Hevea brasiliensis» (PDF)](https://apps.worldagroforestry.org/treedb2/AFTPDFS/Hevea_brasiliensis.PDF).
- 1876, semillas de Santarém llevadas a Kew: [Wikipedia, «Henry Wickham (explorer)»](https://en.wikipedia.org/wiki/Henry_Wickham_(explorer)).
- Etimología de *Hevea* (voz indígena sudamericana; esp. *jebe*): [Merriam-Webster, «hevea»](https://www.merriam-webster.com/dictionary/hevea); [Wiktionary, «Hevea»](https://en.wiktionary.com/wiki/Hevea).
- Miel de nectarios extraflorales en el ápice del pecíolo de hojas jóvenes: [Kerala Agricultural University, «Beekeeping in rubber plantations»](https://celkau.in/crops/Plantation%20Crops/Rubber/beekeeping_in_rubber_plantations.aspx); [Honey Bee Suite, «The secret of extrafloral nectaries»](https://www.honeybeesuite.com/the-secret-of-extrafloral-nectaries/).
- Miel de caucho clara, suave y que cristaliza con facilidad (Vietnam): [Nhà thuốc Long Châu, «Đặc điểm của các loại mật ong phổ biến»](https://nhathuoclongchau.com.vn/bai-viet/dac-diem-cua-cac-loai-mat-ong-pho-bien-va-luu-y-khi-dung.html).
- Clima de Tarazá (Af, selva tropical): [Wikipedia, «Tarazá»](https://en.wikipedia.org/wiki/Taraz%C3%A1). Aptitud del municipio para el caucho: [UPRA vía Finagro, zonas aptas por municipio (PDF)](https://finagro.com.co/sites/default/files/2022-04/zonas_aptas_upra_por_municipio_0.pdf).

### Capítulo VII — Especímenes de otras latitudes
- Fresa de jardín: llegada de *F. chiloensis* a Francia con Frézier (1714) y cruce con *F. virginiana* en Bretaña hacia 1750: [Wikipedia, «Strawberry»](https://en.wikipedia.org/wiki/Strawberry); [RHS, «A transatlantic tango: the story of the strawberry»](https://www.rhs.org.uk/advice/grow-your-own/features/history-of-the-strawberry); [University of Minnesota, «A spy, a botanist, and a strawberry»](https://fruit.umn.edu/spy-botanist-strawberry).
- Uchuva, nativa de los Andes (Perú, Ecuador, Colombia): [Wikipedia, «Physalis peruviana»](https://en.wikipedia.org/wiki/Physalis_peruviana); [FAO EcoCrop](https://ecocrop.apps.fao.org/ecocrop/srv/en/cropView?id=1686).
- Cerezo dulce, nativo de Europa, Asia occidental y norte de África: [Kew, Plants of the World Online, *Prunus avium*](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:30093848-2); [EUFORGEN](https://euforgen.org/species/prunus-avium).
- Canelo, nativo de Sri Lanka: [Wikipedia, «Cinnamomum verum»](https://en.wikipedia.org/wiki/Cinnamomum_verum).

### Capítulo VIII — Historia de la hidromiel
- Jiahu: [McGovern y col., «Fermented beverages of pre- and proto-historic China», *PNAS* 101 (2004)](https://pmc.ncbi.nlm.nih.gov/articles/PMC539767/).
- Raíz *médʰu*: [Etymonline, «mead»](https://www.etymonline.com/word/Mead); [Wiktionary, *médʰu*](https://en.wiktionary.org/wiki/Reconstruction:Proto-Indo-European/m%C3%A9d%CA%B0u).
- Plinio, *hydromeli*: [*Historia natural*, libro XIV (Perseus)](https://www.perseus.tufts.edu/hopper/text?doc=Plin.+Nat.+14).
- Hidromiel de la poesía: [Wikipedia, «Mead of poetry»](https://en.wikipedia.org/wiki/Mead_of_poetry) (de Snorri Sturluson, *Skáldskaparmál*).
- *Balché* en Pacbitun: [«Dedication, Termination and Balché: Ritual Drinks in an Ulúa Marble Vase from the Ancient Maya City of Pacbitun, Belize», *Archaeology of Food and Foodways*](https://journal.equinoxpub.com/AFF/article/view/20708); fecha 800–850 d. C.: [tDAR, «Balché Consumption among the Ancient Maya»](https://core.tdar.org/document/498737/balche-consumption-among-the-ancient-maya-bees-honey-and-ritual-practice).
- Xtabentún: [Wikipedia, «Xtabentún (liqueur)»](https://en.wikipedia.org/wiki/Xtabent%C3%BAn_(liqueur)).
- Abejas sin aguijón y *xunán kab*: [Wikipedia, «Stingless bee»](https://en.wikipedia.org/wiki/Stingless_bee); [Wikipedia, «Melipona beecheii»](https://en.wikipedia.org/wiki/Melipona_beecheii).

### Capítulo X — Dónde conseguirla
- Datos de 1030 Café: su página pública de enlaces (https://tr.ee/dxiHqpcBeP) y su perfil https://www.instagram.com/cafe1030_/ (consultados el 4 dic. 2026).
