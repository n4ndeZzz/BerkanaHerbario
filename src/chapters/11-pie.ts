// Pie de página: colofón de libro, contacto breve, créditos y leyenda legal.
// La leyenda reproduce las frases de la Ley 30 de 1986 (art. 16) y la Ley 124 de 1994 (art. 4);
// su obligatoriedad exacta en publicidad web queda por verificar en la Fase 4 (CONTENIDO_PENDIENTE).
import es from '../content/es.json';
import producto from '../content/producto.json';

export function renderPie(): string {
  const d = es.contacto.distribuidor;
  const anio = new Date().getFullYear();
  return `
    <div class="pie-pagina__colofon">
      <p class="pie-pagina__marca">${producto.nombre}</p>
      <p class="rotulo">${producto.descriptor} · ${producto.categoria} · ${String(producto.abv).replace('.', ',')}&nbsp;% vol. · ${producto.volumenMl}&nbsp;ml</p>
      <p class="pie">Impreso en ${producto.origen}.</p>
    </div>
    <ul class="pie-pagina__datos">
      <li><span class="rotulo">Contacto</span> ${producto.contacto.map((t) => `<a href="tel:${t.e164}">${t.etiqueta}</a>`).join(' · ')}</li>
      <li><span class="rotulo">${d.etiqueta}</span> <a href="${d.instagram}" target="_blank" rel="noopener">${d.nombre}</a>, ${d.ciudad}</li>
    </ul>
    <p class="pie pie-pagina__creditos">Láminas dibujadas para este cuaderno. Tipografías de la etiqueta: Blosta, Blosta Script y Aileron. © ${anio} ${producto.nombre}.</p>
    <p class="pie-pagina__legal rotulo">El exceso de alcohol es perjudicial para la salud. Prohíbase el expendio de bebidas embriagantes a menores de edad.</p>`;
}
