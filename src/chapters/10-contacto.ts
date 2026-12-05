// Capítulo X — Dónde conseguirla: la última página del cuaderno.
// A la izquierda, el esquema grabado del valle (Bello ↔ Barbosa); a la derecha, la ficha del
// distribuidor principal (1030 Café), los números de la etiqueta y una nota que abre WhatsApp
// con el mensaje ya escrito (sin backend: nada se guarda).
import es from '../content/es.json';
import producto from '../content/producto.json';
import { gsap } from '../core/scroll';
import { motion } from '../core/reduced-motion';
import { drawTimeline, revealLines } from '../core/motion';
import { tape } from '../components/tape';
import { icon } from '../components/icons';
import { laminaRuta } from '../illustrations/ruta';

const principal = producto.contacto.find((t) => 'principal' in t && t.principal) ?? producto.contacto[0];
// el número principal va primero en la lista de pedidos directos
const telefonos = [principal, ...producto.contacto.filter((t) => t !== principal)];
const wa = (e164: string, texto = ''): string => `https://wa.me/${e164.replace(/\D/g, '')}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

export function renderContacto(): string {
  const c = es.contacto;
  const d = c.distribuidor;
  const ext = 'target="_blank" rel="noopener"';
  return `
  <section id="contacto" class="capitulo contacto pliego" data-manchas="0.7" aria-labelledby="contacto-titulo">
    <div class="contacto__rejilla">
      <figure class="contacto__lamina">
        <div class="contacto__esquema">${laminaRuta(c.esquema, { distribuidor: d.nombre, origen: 'donde nace|Berkana' })}</div>
        <figcaption class="pie"><span class="fig">Fig. 20</span> — ${c.pieEsquema}.</figcaption>
      </figure>

      <div class="contacto__texto">
        <p class="rotulo contacto__rotulo">${c.rotulo}</p>
        <h2 id="contacto-titulo" class="contacto__titulo">${c.titulo}</h2>
        <p class="contacto__entrada">${c.entrada}</p>

        <article class="contacto__ficha" aria-labelledby="contacto-distribuidor">
          ${tape({ rot: -4, width: 92, height: 24, style: 'top:-11px;left:2.2rem' })}
          <p class="rotulo contacto__etiqueta">${d.etiqueta}</p>
          <h3 id="contacto-distribuidor" class="contacto__nombre">${d.nombre}</h3>
          <p class="contacto__lema">${d.lema}</p>
          <address class="contacto__direccion">${d.direccion}<br>${d.ciudad}</address>
          <ul class="contacto__enlaces">
            <li><a href="${d.instagram}" ${ext}>${d.verInstagram} <span class="contacto__usuario">${d.usuario}</span></a></li>
            <li><a href="${d.enlaces}" ${ext}>${d.verEnlaces}</a></li>
            <li><a href="${d.mapa}" ${ext}>${d.verMapa}</a></li>
          </ul>
        </article>

        <div class="contacto__directo">
          <p class="rotulo contacto__etiqueta">${c.directo.etiqueta}</p>
          <p class="contacto__nota">${c.directo.texto}</p>
          <ul class="contacto__telefonos">
            ${telefonos.map((t) => `
            <li>
              <span class="contacto__numero">${t.etiqueta}${t === principal ? ` <span class="rotulo contacto__principal">${c.directo.principal}</span>` : ''}</span>
              <a class="contacto__accion" href="${wa(t.e164)}" ${ext} aria-label="${c.directo.whatsapp}: ${t.etiqueta}">${c.directo.whatsapp}</a>
              <a class="contacto__accion" href="tel:${t.e164}" aria-label="${c.directo.llamar}: ${t.etiqueta}">${icon('telefono')}${c.directo.llamar}</a>
            </li>`).join('')}
          </ul>
        </div>

        <form class="contacto__formulario" novalidate>
          <p class="contacto__form-titulo">${c.formulario.titulo}</p>
          <label><span class="rotulo">${c.formulario.nombre}</span><input name="nombre" autocomplete="name" required></label>
          <label><span class="rotulo">${c.formulario.ciudad}</span><input name="ciudad" autocomplete="address-level2"></label>
          <label class="contacto__campo-ancho"><span class="rotulo">${c.formulario.mensaje}</span><textarea name="mensaje" rows="3" placeholder="${c.formulario.mensajeEjemplo}" required></textarea></label>
          <div class="contacto__enviar">
            <button type="submit" class="contacto__boton">${c.formulario.enviar}${icon('flechaDer')}</button>
            <p class="pie">${c.formulario.texto}</p>
          </div>
        </form>
      </div>
    </div>
  </section>`;
}

export function initContacto(): void {
  const root = document.getElementById('contacto')!;
  const f = es.contacto.formulario;
  const form = root.querySelector<HTMLFormElement>('.contacto__formulario')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(form);
    const nombre = String(datos.get('nombre') ?? '').trim();
    const ciudad = String(datos.get('ciudad') ?? '').trim();
    const mensaje = String(datos.get('mensaje') ?? '').trim();
    const primero = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(!nombre ? '[name=nombre]' : '[name=mensaje]');
    if (!nombre || !mensaje) { primero?.focus(); primero?.setAttribute('aria-invalid', 'true'); return; }
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const saludo = f.saludo.replace('{nombre}', nombre).replace('{ciudad}', ciudad ? f.deCiudad.replace('{ciudad}', ciudad) : '');
    window.open(wa(principal.e164, `${saludo}\n\n${mensaje}`), '_blank', 'noopener');
  });

  const svg = root.querySelector<SVGSVGElement>('.ruta-svg')!;
  const dibujo = drawTimeline(svg, { duration: 2.6 });
  if (motion.reduced) { dibujo.progress(1); return; }
  revealLines(root.querySelector<HTMLElement>('.contacto__titulo')!);
  const io = new IntersectionObserver((ent) => {
    if (!ent.some((x) => x.isIntersecting)) return;
    dibujo.play();
    io.disconnect();
  }, { threshold: 0.3 });
  io.observe(svg);
  gsap.from(root.querySelectorAll('.contacto__ficha, .contacto__directo, .contacto__formulario'), {
    y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12,
    scrollTrigger: { trigger: root.querySelector('.contacto__texto'), start: 'top 75%', once: true },
  });
}
