// Configuración única de la botella 3D. Medidas en milímetros (ESTIMADAS a partir de las fotos y del
// catálogo del envase: 750 ml, vidrio flint, boca corcho B.30). Cambiar aquí se propaga a la escena.
import producto from '../content/producto.json';

const b = producto.botella;

export const CONFIG = {
  alto: b.alturaMm,                // 336
  radio: b.diametroMm / 2,         // 37
  // proporciones verticales (fracción de la altura), promediadas entre la foto en mano y el catálogo
  inicioHombro: 0.655,
  baseCuello: 0.755,
  radioCuello: 15,                 // exterior del cuello
  radioBoca: 9.25,                 // interior (corcho B.30 ≈ 18,5 mm)
  vidrio: 3,                       // grosor de pared
  fondo: 9,                        // grosor del fondo
  punt: 3.5,                       // hundimiento del fondo
  nivel: 0.745,                    // nivel de llenado (fracción de la altura): justo bajo el cuello
  capsula: { desde: 0.815, holgura: 0.7, cuadrito: { y: 0.94, lado: 6 } },
  etiqueta: { ancho: b.etiquetaMm.ancho, alto: b.etiquetaMm.alto, base: b.etiquetaMm.baseDesdeFondo, separacion: 0.35 },
  escala: 0.01,                    // mm → unidades de escena
  colores: {
    liquidoClaro: '#E0981F',
    liquidoMedio: '#B45E0B',
    liquidoProfundo: '#682A05',
    vidrioTinte: '#eef3ea',
    capsula: '#121110',
    oro: '#C79A3B',
  },
} as const;

export type Pt2 = [number, number];

/** Curva de Bézier cúbica muestreada. */
function bezier(p0: Pt2, p1: Pt2, p2: Pt2, p3: Pt2, n: number): Pt2[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ] as Pt2;
  });
}

/** Perfil exterior (radio, altura) de abajo arriba, sin el labio. */
export function perfilExterior(): Pt2[] {
  const { alto: H, radio: R, inicioHombro, baseCuello, radioCuello: rN, punt } = CONFIG;
  const yH = H * inicioHombro, yC = H * baseCuello;
  return [
    [0, punt], [R * 0.5, punt * 0.35], [R - 5, 0], [R - 1.6, 0.9], [R - 0.3, 3.5], [R, 6],
    [R, yH],
    ...bezier([R, yH], [R, yH + (yC - yH) * 0.55], [rN + 2, yC - (yC - yH) * 0.25], [rN, yC], 18),
    [rN, H - 10],
    // labio (anillo de la boca)
    [rN + 1.6, H - 9.4], [rN + 1.9, H - 5], [rN + 1.4, H - 0.8], [rN + 0.4, H],
  ];
}

/** Perfil interior, de arriba abajo (para cerrar el sólido del vidrio). */
export function perfilInterior(): Pt2[] {
  const { alto: H, radio: R, inicioHombro, baseCuello, radioBoca: rB, vidrio: t, fondo, punt } = CONFIG;
  const yH = H * inicioHombro, yC = H * baseCuello;
  const Ri = R - t;
  return [
    [rB, H],
    [rB, yC + 4],
    ...bezier([rB, yC + 4], [rB + 2, yC - (yC - yH) * 0.2], [Ri, yH + (yC - yH) * 0.5], [Ri, yH - 2], 18),
    [Ri, fondo + 3], [Ri - 2, fondo + 0.4], [Ri - 6, fondo], [Ri * 0.5, fondo + punt * 0.3], [0, fondo + punt * 0.45],
  ];
}

/** Radio interior a una altura dada (interpolando el perfil interior). */
export function radioInteriorEn(y: number): number {
  const p = perfilInterior();
  for (let i = 0; i < p.length - 1; i++) {
    const [r0, y0] = p[i], [r1, y1] = p[i + 1];
    if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) {
      const t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return CONFIG.radioBoca;
}
