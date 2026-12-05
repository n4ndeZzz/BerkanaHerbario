// Etiqueta de espécimen: papel con ojal y cordel; al pasar el puntero se balancea.
interface TagOpts { title: string; detail?: string; rot?: number; cordel?: number; cordelRot?: number; className?: string; style?: string }

export function specimenTag({ title, detail, rot = -4, cordel = 70, cordelRot = 18, className = '', style = '' }: TagOpts): string {
  return `<div class="especimen ${className}" style="--rot:${rot}deg;--cordel:${cordel}px;--cordel-rot:${cordelRot}deg;${style}">
    <span class="especimen__cordel" aria-hidden="true"></span>
    <span class="especimen__titulo">${title}</span>
    ${detail ? `<span class="especimen__detalle">${detail}</span>` : ''}
  </div>`;
}
