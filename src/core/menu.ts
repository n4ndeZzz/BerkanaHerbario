// Menú: botón hamburguesa → pliego de papel que se despliega con los capítulos como etiquetas colgando.
import es from '../content/es.json';
import { gsap, scrollTo, stopScroll, startScroll } from './scroll';
import { motion } from './reduced-motion';
import { inkBlobSVG, animateInkBlob } from '../components/ink-blob';

export function initMenu(): void {
  const header = document.querySelector<HTMLElement>('.cabecera')!;
  header.innerHTML = `
    <a class="cabecera__inicio mancha" href="#portada" aria-label="${es.ui.inicio}" style="--mancha-tam:58px">
      ${inkBlobSVG()}
      <span class="mancha__b" aria-hidden="true"><svg viewBox="0 0 40 40"><text x="20" y="20" text-anchor="middle" dominant-baseline="central" font-family="Blosta, sans-serif" font-weight="400" font-size="24" fill="currentColor">B</text></svg></span>
    </a>
    <button class="boton-menu" type="button" aria-expanded="false" aria-controls="menu">
      <span class="rotulo">Índice</span>
      <span class="boton-menu__lineas" aria-hidden="true"><i></i><i></i></span>
      <span class="sr-only">${es.ui.menuAbrir}</span>
    </button>`;
  animateInkBlob(header.querySelector('.mancha')!);

  const menu = document.getElementById('menu')!;
  menu.innerHTML = `
    <div class="menu__velo" data-cerrar></div>
    <nav class="menu__pliego pliego papel--marfil" aria-label="${es.ui.menuTitulo}">
      <p class="rotulo menu__titulo">${es.ui.menuTitulo}</p>
      <ol class="menu__lista">
        ${es.capitulos.map((c, i) => `<li class="menu__item" style="--i:${i}"><a class="menu__enlace" href="#${c.id}"><span class="numeral">${c.numero}</span><span class="menu__texto">${c.titulo}</span></a></li>`).join('')}
      </ol>
      <div class="menu__pie">
        <span class="pie">Cuaderno de campo · Barbosa, Antioquia</span>
      </div>
    </nav>`;

  const btn = header.querySelector<HTMLButtonElement>('.boton-menu')!;
  const btnLabel = btn.querySelector<HTMLElement>('.sr-only')!;
  const pliego = menu.querySelector<HTMLElement>('.menu__pliego')!;
  const items = [...menu.querySelectorAll<HTMLElement>('.menu__item')];
  const velo = menu.querySelector<HTMLElement>('.menu__velo')!;
  let open = false;
  let tl: gsap.core.Timeline | null = null;

  const focusables = (): HTMLElement[] => [btn, ...menu.querySelectorAll<HTMLElement>('a, button')];

  function openMenu(): void {
    open = true;
    btn.setAttribute('aria-expanded', 'true');
    btnLabel.textContent = es.ui.menuCerrar;
    menu.classList.add('abierto');
    menu.classList.remove('cerrando');
    stopScroll();
    tl?.kill();
    if (motion.reduced) {
      gsap.set([velo, pliego, items], { clearProps: 'all' });
    } else {
      tl = gsap.timeline()
        .fromTo(velo, { opacity: 0 }, { opacity: 1, duration: 0.4 })
        .fromTo(pliego, { clipPath: 'inset(0 0 100% 0)', rotateX: -18, transformPerspective: 1200 }, { clipPath: 'inset(0 0 0% 0)', rotateX: 0, duration: 0.9, ease: 'expo.out' }, 0)
        .fromTo(items, { rotate: -14, y: -18, opacity: 0 }, { rotate: 0, y: 0, opacity: 1, duration: 1.1, ease: 'elastic.out(1, 0.45)', stagger: 0.05 }, 0.2);
    }
    focusables()[1]?.focus({ preventScroll: true });
  }

  function closeMenu(returnFocus = true): void {
    if (!open) return;
    open = false;
    btn.setAttribute('aria-expanded', 'false');
    btnLabel.textContent = es.ui.menuAbrir;
    startScroll();
    tl?.kill();
    const done = (): void => { menu.classList.remove('abierto', 'cerrando'); };
    if (motion.reduced) done();
    else {
      menu.classList.add('cerrando');
      tl = gsap.timeline({ onComplete: done })
        .to(items, { y: -12, opacity: 0, duration: 0.25, stagger: 0.02 })
        .to(pliego, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'power3.in' }, 0.1)
        .to(velo, { opacity: 0, duration: 0.4 }, 0.2);
    }
    if (returnFocus) btn.focus({ preventScroll: true });
  }

  btn.addEventListener('click', () => (open ? closeMenu() : openMenu()));
  velo.addEventListener('click', () => closeMenu());
  menu.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href')!;
    closeMenu(false);
    scrollTo(id);
    const target = document.querySelector<HTMLElement>(id);
    if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  });
  header.querySelector('.cabecera__inicio')!.addEventListener('click', (e) => { e.preventDefault(); scrollTo('#portada'); });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') closeMenu();
    if (e.key === 'Tab') { // trampa de foco
      const f = focusables();
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}
