// Escena 3D de la botella (Three.js). Se carga de forma diferida desde el capítulo VI.
// Vidrio y líquido son mallas separadas; las etiquetas son segmentos de cilindro con la textura
// rasterizada del PDF; el cierre (cápsula, cuadrito y tope dorados) vive en su propia función.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CONFIG, perfilExterior, perfilInterior, radioInteriorEn, type Pt2 } from './botella-config';

const S = CONFIG.escala;
const v2 = (p: Pt2): THREE.Vector2 => new THREE.Vector2(p[0] * S, p[1] * S);

export interface Ancla { id: string; pos: THREE.Vector3; normal: THREE.Vector3 }
export interface OpcionesEscena {
  base: string;               // BASE_URL de Vite
  reducido: boolean;          // prefers-reduced-motion: sin auto-rotación ni partículas
  movil: boolean;
  alCambiarAnclas?: (anclas: { id: string; x: number; y: number; visible: boolean }[]) => void;
  alPrimerCuadro?: () => void;
}
export interface Botella3D {
  frente: () => void;
  trasera: () => void;
  girar: (d: number) => void;
  zoom: (d: number) => void;
  pausar: (p: boolean) => void;
  destruir: () => void;
}

/* ── Materiales ─────────────────────────────────────────────────────────── */

/** Líquido: ámbar más profundo en los bordes y la base (más espesor), luz que lo atraviesa por detrás,
 *  un velo de turbidez muy leve y reflejo de ventana. Sombreado propio para que funcione sobre un
 *  lienzo transparente (la transmisión física necesitaría un fondo opaco detrás). */
function materialLiquido(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uClaro: { value: new THREE.Color(CONFIG.colores.liquidoClaro) },
      uMedio: { value: new THREE.Color(CONFIG.colores.liquidoMedio) },
      uProfundo: { value: new THREE.Color(CONFIG.colores.liquidoProfundo) },
      uAlto: { value: CONFIG.alto * S },
      uTiempo: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vP = position;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uClaro; uniform vec3 uMedio; uniform vec3 uProfundo; uniform float uAlto; uniform float uTiempo;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float ruido(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float suave(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        float a = mix(mix(ruido(i), ruido(i + vec3(1,0,0)), f.x), mix(ruido(i + vec3(0,1,0)), ruido(i + vec3(1,1,0)), f.x), f.y);
        float b = mix(mix(ruido(i + vec3(0,0,1)), ruido(i + vec3(1,0,1)), f.x), mix(ruido(i + vec3(0,1,1)), ruido(i + vec3(1,1,1)), f.x), f.y);
        return mix(a, b, f.z);
      }
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float ndv = abs(dot(n, v));
        float espesor = 1.0 - ndv;                           // bordes: más camino óptico
        float altura = clamp(vP.y / uAlto, 0.0, 1.0);
        // centro dorado, cuerpo ámbar y bordes casi pardos; la base algo más oscura
        float k = clamp(espesor * 1.05 + (1.0 - smoothstep(0.0, 0.5, altura)) * 0.25, 0.0, 1.0);
        vec3 col = k < 0.5 ? mix(uClaro, uMedio, k * 2.0) : mix(uMedio, uProfundo, (k - 0.5) * 2.0);
        // contraluz: la luz atraviesa el centro y lo enciende
        col += vec3(0.56, 0.27, 0.09) * pow(ndv, 4.0) * 0.32;
        // sombreado lateral suave (luz de relleno desde la derecha)
        col *= 0.82 + 0.28 * clamp(dot(n, normalize(vec3(0.6, 0.3, 0.8))), 0.0, 1.0);
        // velo de turbidez: manchas muy suaves que se mueven lentamente
        float velo = suave(vP * 18.0 + vec3(0.0, uTiempo * 0.05, 0.0));
        col = mix(col, col * 1.08 + vec3(0.04, 0.025, 0.0), velo * 0.14);
        // reflejo de ventana: franja vertical fría a un lado
        float franja = smoothstep(0.86, 0.95, n.x * 0.8 + n.z * 0.6) * smoothstep(1.0, 0.9, n.x * 0.8 + n.z * 0.6);
        col += vec3(1.0, 0.97, 0.9) * franja * 0.35;
        // translúcido: deja ver el papel por el centro y se cierra en los bordes (más camino óptico)
        float alfa = mix(0.46, 0.9, smoothstep(0.08, 0.9, espesor)) + franja * 0.1;
        gl_FragColor = vec4(col, clamp(alfa, 0.0, 0.97));
        #include <colorspace_fragment>
        // alfa premultiplicado: el fondo pasa en (1 - alfa) y el líquido suma su propia luz ámbar,
        // así el centro se ve claro y luminoso (como a contraluz) en vez de apagarse contra el papel
        gl_FragColor.rgb *= max(gl_FragColor.a, 0.3);
      }`,
    transparent: true,
    premultipliedAlpha: true,
    toneMapped: false,
  });
}

/** Capa de reflejos del vidrio: solo especular (difuso negro) sumada encima, para que las ventanas
 *  y el entorno brillen en el vidrio sin aclarar el ámbar. */
function materialReflejos(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0x000000, metalness: 0, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02,
    envMapIntensity: 1.1, transparent: true, depthWrite: false,
    // suma luz sin tocar el alfa del lienzo: con la mezcla aditiva estándar el alfa quedaba en 1 y
    // la botella entera se volvía opaca sobre el papel
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
}

/** Vidrio flint: casi incoloro, reflejos de entorno y laca; transparencia con opacidad (no transmisión)
 *  para que el líquido se vea a través sobre el papel. */
function materialVidrio(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(CONFIG.colores.vidrioTinte),
    metalness: 0,
    roughness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    ior: 1.5,
    specularIntensity: 1,
    envMapIntensity: 1.6,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

/* ── Geometría ──────────────────────────────────────────────────────────── */

function vidrio(seg: number): THREE.Mesh {
  const perfil = [...perfilExterior(), ...perfilInterior()].map(v2);
  const geo = new THREE.LatheGeometry(perfil, seg);
  const m = new THREE.Mesh(geo, materialVidrio());
  m.renderOrder = 3;
  const reflejos = new THREE.Mesh(new THREE.LatheGeometry(perfilExterior().map(v2), seg), materialReflejos());
  reflejos.renderOrder = 6;
  m.add(reflejos);
  return m;
}

function liquido(seg: number, mat: THREE.ShaderMaterial): { cuerpo: THREE.Mesh; superficie: THREE.Mesh; nivel: number } {
  const H = CONFIG.alto, nivel = H * CONFIG.nivel;
  const interior = perfilInterior().slice().reverse().filter(([, y]) => y < nivel);
  const rN = radioInteriorEn(nivel) - 0.3;
  // menisco: el líquido trepa un poco por la pared; el centro queda apenas más bajo
  const perfil: Pt2[] = [
    ...interior.map(([r, y]) => [Math.max(0, r - 0.3), y + 0.3] as Pt2),
    [rN, nivel + 0.7], [rN * 0.75, nivel + 0.12], [rN * 0.35, nivel], [0, nivel],
  ];
  const cuerpo = new THREE.Mesh(new THREE.LatheGeometry(perfil.map(v2), seg), mat);
  cuerpo.renderOrder = 1;
  // superficie que oscila (chapoteo): disco con ondas desplazadas en el vértice
  const geo = new THREE.CircleGeometry(rN * S * 0.98, 48, 0, Math.PI * 2);
  geo.rotateX(-Math.PI / 2);
  const superficie = new THREE.Mesh(geo, mat);
  superficie.position.y = (nivel + 0.08) * S;
  superficie.renderOrder = 2;
  return { cuerpo, superficie, nivel };
}

/** Etiqueta envuelta en un segmento de cilindro, centrada en el ángulo dado (0 = frente, +Z). */
function etiqueta(tex: THREE.Texture, relieve: THREE.Texture | null, angulo: number): THREE.Mesh {
  const { ancho, alto, base, separacion } = CONFIG.etiqueta;
  const r = CONFIG.radio + separacion;
  const theta = ancho / r;
  const geo = new THREE.CylinderGeometry(r * S, r * S, alto * S, 96, 1, true, angulo - theta / 2, theta);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.86, metalness: 0,
    bumpMap: relieve ?? undefined, bumpScale: 0.6,
    envMapIntensity: 0.35,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = (base + alto / 2) * S;
  m.renderOrder = 4;
  // dorso: con el líquido translúcido se ve el revés de la etiqueta opuesta (papel, la tinta apenas
  // traspasa), como en la botella real
  const dorso = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: tex, color: 0xf2ece0, roughness: 0.95, metalness: 0, side: THREE.BackSide,
    transparent: true, opacity: 0.9, envMapIntensity: 0.2,
  }));
  dorso.renderOrder = 0;
  m.add(dorso);
  return m;
}

/** Cierre: cápsula termoencogible negra (con arrugas finas), cuadrito dorado al frente y tope dorado. */
function cierre(seg: number, arrugas: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const H = CONFIG.alto, { desde, holgura, cuadrito } = CONFIG.capsula;
  const y0 = H * desde;
  const ext = perfilExterior().filter(([, y]) => y >= y0 - 0.5);
  const perfil: Pt2[] = [[ext[0][0] + holgura, y0], ...ext.map(([r, y]) => [r + holgura, Math.min(y, H) + (y >= H - 0.01 ? holgura : 0)] as Pt2)];
  const rTop = perfil[perfil.length - 1][0];
  perfil.push([rTop * 0.92, H + holgura], [0, H + holgura]);
  const capsula = new THREE.Mesh(
    new THREE.LatheGeometry(perfil.map(v2), seg),
    new THREE.MeshPhysicalMaterial({ color: CONFIG.colores.capsula, roughness: 0.62, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.5, envMapIntensity: 0.18, bumpMap: arrugas, bumpScale: 1.2 }),
  );
  capsula.renderOrder = 5;
  g.add(capsula);
  const oro = new THREE.MeshStandardMaterial({ color: CONFIG.colores.oro, metalness: 0.85, roughness: 0.32, envMapIntensity: 1.3 });
  // tope dorado: disco sobre la boca
  const tope = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.9 * S, rTop * 0.9 * S, 0.5 * S, 48), oro);
  tope.position.y = (H + holgura + 0.25) * S;
  g.add(tope);
  // cuadrito dorado al frente (ligeramente curvado sobre la cápsula)
  const yq = H * cuadrito.y;
  const rq = (perfilExterior().find(([, y]) => y >= yq)?.[0] ?? CONFIG.radioCuello) + holgura + 0.15;
  const ang = cuadrito.lado / rq;
  const cuad = new THREE.Mesh(new THREE.CylinderGeometry(rq * S, rq * S, cuadrito.lado * S, 12, 1, true, -ang / 2, ang), oro);
  cuad.position.y = yq * S;
  g.add(cuad);
  return g;
}

/* ── Texturas generadas ─────────────────────────────────────────────────── */

function texturaCanvas(w: number, h: number, pintar: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  pintar(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Arrugas verticales finas de la cápsula termoencogible. */
const texturaArrugas = (): THREE.CanvasTexture => texturaCanvas(256, 128, (c) => {
  c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 256, w = 1 + Math.random() * 3;
    c.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)';
    c.fillRect(x, 0, w, 128);
  }
});

/** Sombra de contacto: disco con degradado radial. */
const texturaSombra = (): THREE.CanvasTexture => texturaCanvas(256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(40,24,8,.55)'); g.addColorStop(0.45, 'rgba(40,24,8,.28)'); g.addColorStop(1, 'rgba(40,24,8,0)');
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
});

/* ── Escena ─────────────────────────────────────────────────────────────── */

export async function crearBotella(lienzo: HTMLCanvasElement, op: OpcionesEscena): Promise<Botella3D> {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, op.movil ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x000000, 0);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = new RoomEnvironment();
  // rendijas de ventana: paneles emisivos altos y estrechos que dejan reflejos verticales en el vidrio
  const ventana = new THREE.MeshBasicMaterial({ color: 0xffffff });
  ventana.color.setScalar(9);
  for (const [x, z, ry] of [[-4.6, 2.2, Math.PI / 2], [-4.6, -0.6, Math.PI / 2], [4.6, 1.2, -Math.PI / 2]] as const) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 6), ventana);
    panel.position.set(x, 1.6, z); panel.rotation.y = ry;
    entorno.add(panel);
  }
  escena.environment = pmrem.fromScene(entorno, 0.03).texture;
  entorno.traverse((o) => { if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose(); });

  // luces: recorte cálido desde atrás y relleno suave
  const rim = new THREE.DirectionalLight(0xffc57a, 2.2); rim.position.set(-2.5, 4, -4); escena.add(rim);
  const relleno = new THREE.DirectionalLight(0xfff4e2, 0.7); relleno.position.set(3, 2, 4); escena.add(relleno);

  const seg = op.movil ? 72 : 128;
  const botella = new THREE.Group();
  const matLiq = materialLiquido();
  const liq = liquido(seg, matLiq);
  botella.add(liq.cuerpo, liq.superficie, vidrio(seg));

  const carga = new THREE.TextureLoader();
  const cargar = (url: string): Promise<THREE.Texture> => carga.loadAsync(url);
  const [frontal, trasera, grano] = await Promise.all([
    cargar(`${op.base}textures/etiqueta-frontal.webp`),
    cargar(`${op.base}textures/etiqueta-trasera.webp`),
    cargar(`${op.base}textures/papel-grano.webp`).catch(() => null),
  ]);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  for (const t of [frontal, trasera]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; }
  if (grano) { grano.wrapS = grano.wrapT = THREE.RepeatWrapping; grano.repeat.set(2, 3); }
  botella.add(etiqueta(frontal, grano, 0), etiqueta(trasera, grano, Math.PI));
  botella.add(cierre(seg, texturaArrugas()));
  botella.position.y = -CONFIG.alto * S / 2;
  const pivote = new THREE.Group();
  pivote.add(botella);
  escena.add(pivote);

  // sombra de contacto en el «piso» (sin caja visible)
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -CONFIG.alto * S / 2 - 0.002;
  escena.add(sombra);

  // partículas de polvo ámbar, muy tenues
  let polvo: THREE.Points | null = null;
  if (!op.reducido) {
    const n = op.movil ? 40 : 80;
    const pos = new Float32Array(n * 3), fase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 2.4; pos[i * 3 + 1] = (Math.random() - 0.5) * 3.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
      fase[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('fase', new THREE.BufferAttribute(fase, 1));
    polvo = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: { uTiempo: { value: 0 }, uDpr: { value: dpr } },
      vertexShader: /* glsl */ `
        attribute float fase; uniform float uTiempo; uniform float uDpr; varying float vA;
        void main() {
          vec3 p = position;
          p.y += mod(uTiempo * 0.025 + fase, 3.6) - 1.8 - position.y * 0.0;
          p.x += sin(uTiempo * 0.2 + fase) * 0.06;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (2.0 + 2.0 * fract(fase)) * uDpr * (4.0 / -mv.z);
          vA = 0.5 + 0.5 * sin(uTiempo * 0.6 + fase * 3.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(1.0, 0.78, 0.4, (1.0 - d * 2.0) * 0.35 * vA); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    escena.add(polvo);
  }

  // anclas de los rótulos (coordenadas de la botella, mm)
  const H = CONFIG.alto, R = CONFIG.radio;
  const anclas: Ancla[] = [
    { id: 'capsula', pos: new THREE.Vector3(0, H * 0.9, CONFIG.radioCuello + 1), normal: new THREE.Vector3(0, 0, 1) },
    { id: 'etiqueta', pos: new THREE.Vector3(R * 0.5, CONFIG.etiqueta.base + CONFIG.etiqueta.alto * 0.86, R * 0.87), normal: new THREE.Vector3(0.5, 0, 0.87) },
    { id: 'liquido', pos: new THREE.Vector3(-R * 0.95, H * 0.42, R * 0.3), normal: new THREE.Vector3(-0.95, 0, 0.3) },
    { id: 'trasera', pos: new THREE.Vector3(0, CONFIG.etiqueta.base + CONFIG.etiqueta.alto * 0.5, -R), normal: new THREE.Vector3(0, 0, -1) },
  ].map((a) => ({ ...a, pos: a.pos.multiplyScalar(S) }));

  // cámara
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  const DIST = 8.3;
  let distBase = DIST;
  let dist = DIST, distObj = DIST;
  const ajustar = (): void => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // en lienzos estrechos se aleja la cámara para que la botella siga entera
    const k = Math.max(1, 0.6 / camara.aspect);
    const antes = distBase;
    distBase = DIST * k;
    distObj = THREE.MathUtils.clamp(distObj * (distBase / antes), distBase * 0.45, distBase * 1.15);
    dist = distObj;
    camara.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(ajustar);
  ro.observe(lienzo);
  ajustar();

  // estado de interacción
  let rotY = -0.35, rotX = 0.04, velY = 0, velX = 0;
  let ultimaInteraccion = performance.now() - 10000;
  let objetivoY: number | null = null;
  let arrastrando = false, px = 0, py = 0, pt = 0;
  // chapoteo: muelle amortiguado excitado por la velocidad angular
  let olaX = 0, olaZ = 0, vOlaX = 0, vOlaZ = 0;
  const punteros = new Map<number, { x: number; y: number }>();
  let pellizco0 = 0;

  const marcar = (): void => { ultimaInteraccion = performance.now(); objetivoY = null; };
  lienzo.addEventListener('pointerdown', (e) => {
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      pellizco0 = Math.hypot(a.x - b.x, a.y - b.y);
      return;
    }
    arrastrando = true; px = e.clientX; py = e.clientY; pt = performance.now();
    lienzo.setPointerCapture(e.pointerId);
    marcar();
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (punteros.has(e.pointerId)) punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pellizco0) distObj = THREE.MathUtils.clamp(distObj * (pellizco0 / d), distBase * 0.45, distBase * 1.15);
      pellizco0 = d;
      return;
    }
    if (!arrastrando) return;
    const ahora = performance.now(), dt = Math.max(1, ahora - pt);
    const dx = e.clientX - px, dy = e.clientY - py;
    rotY += dx * 0.009; rotX = THREE.MathUtils.clamp(rotX + dy * 0.004, -0.16, 0.2);
    velY = (dx * 0.009) / dt * 16; velX = (dy * 0.004) / dt * 16;
    px = e.clientX; py = e.clientY; pt = ahora;
    marcar();
  });
  const soltar = (e: PointerEvent): void => { punteros.delete(e.pointerId); if (punteros.size < 2) pellizco0 = 0; arrastrando = false; };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('wheel', (e) => {
    // la rueda solo hace zoom con el lienzo enfocado (si no, la página sigue su scroll)
    if (document.activeElement !== lienzo) return;
    e.preventDefault();
    distObj = THREE.MathUtils.clamp(distObj * (1 + Math.sign(e.deltaY) * 0.08), distBase * 0.45, distBase * 1.15);
    ultimaInteraccion = performance.now();
  }, { passive: false });

  const irA = (ang: number): void => {
    // camino más corto hasta el ángulo pedido
    const vueltas = Math.round((rotY - ang) / (Math.PI * 2));
    objetivoY = ang + vueltas * Math.PI * 2;
    velY = 0; ultimaInteraccion = performance.now();
    distObj = distBase; rotX = 0;
  };
  lienzo.addEventListener('dblclick', () => irA(0));

  let pausado = false, primero = true, raf = 0, t0 = performance.now(), tAnt = t0;
  let lentos = 0, degradado = 0;
  const proy = new THREE.Vector3(), normalMundo = new THREE.Vector3(), haciaCam = new THREE.Vector3();

  const cuadro = (ahora: number): void => {
    raf = requestAnimationFrame(cuadro);
    if (pausado) { tAnt = ahora; return; }
    const dt = Math.min(0.05, (ahora - tAnt) / 1000); tAnt = ahora;

    // rendimiento: si los cuadros tardan mucho, baja la resolución y luego simplifica el vidrio
    if (dt > 0.034) lentos++; else lentos = Math.max(0, lentos - 1);
    if (lentos > 90 && degradado < 2) {
      lentos = 0; degradado++;
      if (degradado === 1) { dpr = Math.max(1, dpr * 0.7); renderer.setPixelRatio(dpr); ajustar(); }
      else { (botella.children[2] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>).material.clearcoat = 0; polvo && (polvo.visible = false); }
    }

    const quieto = performance.now() - ultimaInteraccion > 3500;
    if (objetivoY !== null) {
      rotY += (objetivoY - rotY) * Math.min(1, dt * 5);
      if (Math.abs(objetivoY - rotY) < 0.001) objetivoY = null;
    } else if (!arrastrando) {
      rotY += velY; velY *= Math.pow(0.04, dt);
      rotX += velX; velX *= Math.pow(0.02, dt);
      rotX = THREE.MathUtils.clamp(rotX, -0.16, 0.2);
      if (quieto && !op.reducido) { rotY += dt * 0.22; rotX += (0.04 - rotX) * dt; }
    }
    dist += (distObj - dist) * Math.min(1, dt * 6);

    // chapoteo
    const exc = (arrastrando ? velY : velY * 0.5);
    vOlaZ += (-olaZ * 60 - vOlaZ * 4.2 + exc * 22) * dt;
    vOlaX += (-olaX * 60 - vOlaX * 4.2 + velX * 30) * dt;
    olaZ += vOlaZ * dt; olaX += vOlaX * dt;
    liq.superficie.rotation.z = THREE.MathUtils.clamp(olaZ, -0.14, 0.14);
    liq.superficie.rotation.x = THREE.MathUtils.clamp(olaX, -0.14, 0.14);

    pivote.rotation.set(rotX, rotY, 0);
    camara.position.set(0, 0, dist);
    // al acercarse, la mirada baja hacia la etiqueta frontal
    const cerca = THREE.MathUtils.clamp((distBase - dist) / (distBase * 0.55), 0, 1);
    camara.lookAt(0, -0.42 * cerca, 0);
    camara.position.y = 0.12 - 0.42 * cerca;

    const t = (ahora - t0) / 1000;
    matLiq.uniforms.uTiempo.value = t;
    if (polvo) (polvo.material as THREE.ShaderMaterial).uniforms.uTiempo.value = t;

    renderer.render(escena, camara);

    // proyección de anclas a la pantalla para los rótulos de herbario
    if (op.alCambiarAnclas) {
      botella.updateMatrixWorld();
      camara.getWorldPosition(haciaCam);
      const w = lienzo.clientWidth, h = lienzo.clientHeight;
      op.alCambiarAnclas(anclas.map((a) => {
        proy.copy(a.pos).applyMatrix4(botella.matrixWorld);
        normalMundo.copy(a.normal).applyQuaternion(pivote.quaternion);
        const visible = normalMundo.dot(haciaCam.clone().sub(proy).normalize()) > 0.25;
        proy.project(camara);
        const x = (proy.x * 0.5 + 0.5) * w, y = (-proy.y * 0.5 + 0.5) * h;
        return { id: a.id, x, y, visible: visible && x > 8 && x < w - 8 && y > 24 && y < h - 24 };
      }));
    }
    if (primero) { primero = false; op.alPrimerCuadro?.(); }
  };
  raf = requestAnimationFrame(cuadro);

  return {
    frente: () => irA(0),
    trasera: () => irA(Math.PI),
    girar: (d) => { rotY += d; velY = 0; marcar(); },
    zoom: (d) => { distObj = THREE.MathUtils.clamp(distObj * (1 + d), distBase * 0.45, distBase * 1.15); ultimaInteraccion = performance.now(); },
    pausar: (p) => { pausado = p; },
    destruir: () => {
      cancelAnimationFrame(raf); ro.disconnect();
      escena.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((x) => { Object.values(x).forEach((v) => (v as THREE.Texture)?.isTexture && (v as THREE.Texture).dispose()); x.dispose(); });
      });
      pmrem.dispose(); renderer.dispose();
    },
  };
}
