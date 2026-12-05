// Botón píldora: texto + disco circular con ícono (hover: el disco rota y se expande).
import { icon, type IconName } from './icons';

interface PillOpts { text: string; icon: IconName; href?: string; variant?: 'clara' | 'fantasma'; attrs?: string }

export function pill({ text, icon: ic, href, variant, attrs = '' }: PillOpts): string {
  const cls = `pildora${variant ? ` pildora--${variant}` : ''}`;
  const inner = `<span class="pildora__texto">${text}</span><span class="pildora__disco">${icon(ic)}</span>`;
  return href
    ? `<a class="${cls}" href="${href}" ${attrs}>${inner}</a>`
    : `<button type="button" class="${cls}" ${attrs}>${inner}</button>`;
}
