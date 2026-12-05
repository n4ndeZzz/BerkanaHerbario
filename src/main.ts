// Punto de entrada — Berkana · «El herbario del Neotrópico»

import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/type.css';
import './styles/paper.css';
import './styles/components.css';
import './styles/preloader.css';
import './styles/chapters/portada.css';
import './styles/chapters/manifiesto.css';
import './styles/chapters/neotropico.css';
import './styles/chapters/caucho.css';
import './styles/chapters/proceso.css';
import './styles/chapters/maceracion.css';
import './styles/chapters/historia.css';
import './styles/chapters/cocteles.css';
import './styles/chapters/contacto.css';
import './styles/chapters/botella.css';

import { applyEnvironmentClasses } from './core/reduced-motion';
import { initScroll, ScrollTrigger, stopScroll, startScroll } from './core/scroll';
import { initPreloader } from './core/preloader';
import { initMenu } from './core/menu';
import { applyStains } from './components/paper';
import { renderPortada, introPortada } from './chapters/01-portada';
import { renderPendiente } from './chapters/pendientes';
import es from './content/es.json';
import { renderManifiesto, initManifiesto } from './chapters/02-manifiesto';
import { renderNeotropico, initNeotropico } from './chapters/03-neotropico';
import { renderCaucho, initCaucho } from './chapters/04-caucho';
import { renderProceso, initProceso } from './chapters/05-proceso';
import { renderBotella, initBotella } from './chapters/06-botella';
import { renderMaceracion, initMaceracion } from './chapters/07-maceracion';
import { renderHistoria, initHistoria } from './chapters/08-historia';
import { renderCocteles, initCocteles } from './chapters/09-cocteles';
import { renderContacto, initContacto } from './chapters/10-contacto';
import { renderPie } from './chapters/11-pie';

const base = import.meta.env.BASE_URL;

applyEnvironmentClasses();

const main = document.getElementById('contenido')!;
// Capítulos en el orden del índice: los construidos y, para el resto, su marcador
const capitulos: Record<string, () => string> = { portada: renderPortada, manifiesto: renderManifiesto, neotropico: renderNeotropico, caucho: renderCaucho, proceso: renderProceso, botella: renderBotella, maceracion: renderMaceracion, historia: renderHistoria, cocteles: renderCocteles, contacto: renderContacto };
main.innerHTML = es.capitulos.map((c) => capitulos[c.id]?.() ?? renderPendiente(c)).join('');
document.getElementById('pie')!.innerHTML = renderPie();
applyStains();
initMenu();
initScroll();
stopScroll();

// Las animaciones dividen los títulos en renglones: hay que medir con las fuentes de la etiqueta ya
// cargadas (con la de respaldo, la caligrafía se parte palabra por palabra).
const fuentes = Promise.all(
  ['400 1em "Blosta"', '400 1em "Blosta Script"', '300 1em "Aileron"', 'italic 300 1em "Aileron"', '400 1em "Aileron"', 'italic 400 1em "Aileron"', '600 1em "Aileron"']
    .map((f) => document.fonts.load(f)),
).then(() => document.fonts.ready).catch(() => undefined);

initPreloader([
  `${base}textures/papel-arrugas.webp`,
  `${base}textures/papel-grano.webp`,
  `${base}textures/grano-fino.png`,
], { alSalir: introPortada }).then(() => fuentes).then(() => {
  startScroll();
  initManifiesto();
  initNeotropico();
  initCaucho();
  initProceso();
  initBotella();
  initMaceracion();
  initHistoria();
  initCocteles();
  initContacto();
  ScrollTrigger.refresh();
});
