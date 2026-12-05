// Capítulos aún no construidos: estructura y anclas para el menú (se reemplazan uno a uno en la Fase 2).
import es from '../content/es.json';

const papel: Record<string, string> = {
  manifiesto: 'papel--marfil',
  neotropico: '',
  caucho: 'papel--selva',
  proceso: 'papel--marfil',
  botella: 'papel--ambar',
  maceracion: '',
  historia: 'papel--marfil',
  cocteles: 'papel--crema',
  contacto: '',
};

type Capitulo = (typeof es.capitulos)[number];

/** Marcador de un capítulo aún no construido: conserva el ancla del índice. */
export function renderPendiente(c: Capitulo): string {
  return `
    <section id="${c.id}" class="capitulo capitulo--pendiente pliego ${papel[c.id] ?? ''}" data-manchas="0.8" aria-labelledby="${c.id}-titulo">
      <span class="numeral" aria-hidden="true">${c.numero}</span>
      <h2 id="${c.id}-titulo">${c.titulo}</h2>
      <p class="rotulo">${es.enPreparacion}</p>
    </section>`;
}
