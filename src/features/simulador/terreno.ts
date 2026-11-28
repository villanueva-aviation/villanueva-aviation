// Terreno 3D de la vista sintética: baja mosaicos Terrarium por anillos alrededor del helicóptero,
// los convierte en mallas y responde la altura del suelo. Coordenadas locales en metros:
// x al este, y arriba, z al sur (−norte), alrededor de un origen que se recentra cada 20 km.
import * as THREE from "three";
import type { AeropuertoSim } from "./datos.ts";
import { anchoDe, esPad, marcasPista, NUMERO, papiBlancas } from "./pistas.ts";
import { alrededor, anillos, limitesMosaico, metrosTerrarium, urlMosaico, type Calidad, type Mosaico } from "./mosaicos.ts";

const M_POR_FT = 0.3048;
const RAD = Math.PI / 180;
const MAX_MOSAICOS = 64;
const REINTENTO_MS = 60_000;
const RECENTRAR_M = 20_000;
const MAX_PISTAS = 32;

type Pieza = { m: Mosaico; alturas: Float32Array | null; malla: THREE.Mesh | null; fallo: number; cargando: boolean };

const VERTEX = /* glsl */ `
  varying float vAlt;
  varying vec3 vNormal;
  varying float vDist;
  varying vec2 vXZ;
  void main() {
    vAlt = position.y;
    vXZ = (modelMatrix * vec4(position, 1.0)).xz;
    vNormal = normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDist = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAGMENT = /* glsl */ `
  uniform float altAvion;
  uniform float avisos;
  uniform vec3 niebla;
  uniform float densidad;
  // Pistas: (centro x, centro z, eje x, eje z) y (medio largo, medio ancho). El terreno no se pinta encima:
  // así la pista se ve a su altura aunque el mosaico quede unos metros arriba.
  uniform vec4 pistas[${MAX_PISTAS * 2}];
  uniform int nPistas;
  varying float vAlt;
  varying vec3 vNormal;
  varying float vDist;
  varying vec2 vXZ;
  void main() {
    for (int i = 0; i < ${MAX_PISTAS}; i++) {
      if (i >= nPistas) break;
      vec4 a = pistas[2 * i];
      vec2 m = pistas[2 * i + 1].xy;
      vec2 d = vXZ - a.xy;
      if (abs(dot(d, a.zw)) < m.x && abs(dot(d, vec2(-a.w, a.z))) < m.y) discard;
    }
    vec3 c = vec3(0.24, 0.42, 0.20);
    c = mix(c, vec3(0.55, 0.48, 0.30), smoothstep(1200.0, 2200.0, vAlt));
    c = mix(c, vec3(0.50, 0.50, 0.50), smoothstep(2600.0, 3300.0, vAlt));
    c = mix(c, vec3(0.95, 0.95, 0.97), smoothstep(3800.0, 4300.0, vAlt));
    if (vAlt < 1.0) c = vec3(0.12, 0.25, 0.45);
    // Terreno cerca o por encima del helicóptero.
    if (avisos > 0.5) {
      if (vAlt > altAvion) c = mix(c, vec3(0.85, 0.10, 0.10), 0.75);
      else if (vAlt > altAvion - 304.8) c = mix(c, vec3(0.90, 0.75, 0.10), 0.6);
    }
    float luz = 0.35 + 0.65 * max(dot(normalize(vNormal), normalize(vec3(0.4, 0.8, 0.3))), 0.0);
    c *= luz;
    float f = 1.0 - exp(-pow(vDist * densidad, 2.0));
    gl_FragColor = vec4(mix(c, niebla, clamp(f, 0.0, 1.0)), 1.0);
  }
`;

export class Terreno {
  private escena: THREE.Scene;
  private grupo = new THREE.Group();
  private piezas = new Map<string, Pieza>();
  private materiales = new Map<number, THREE.ShaderMaterial>();
  readonly uniforms = {
    altAvion: { value: 0 },
    avisos: { value: 0 }, // 1 = colores de terreno cercano; apagados cerca del suelo (despegue y aterrizaje)
    niebla: { value: new THREE.Color(0.62, 0.74, 0.86) },
    densidad: { value: 1 / 120_000 },
    pistas: { value: Array.from({ length: MAX_PISTAS * 2 }, () => new THREE.Vector4()) },
    nPistas: { value: 0 },
  };
  private origen: { lat: number; lon: number } | null = null;
  private pistasGrupo: THREE.Group | null = null;
  private cerca: AeropuertoSim[] = [];
  private clavePistas = "";
  private papis: { puntos: THREE.Points; x: number; z: number; y: number }[] = [];
  private plano: THREE.Mesh;
  private liberado = false;

  constructor(escena: THREE.Scene) {
    this.escena = escena;
    escena.add(this.grupo);
    // Suelo plano de respaldo: se ve solo donde todavía no hay mosaico (o sin internet).
    this.plano = new THREE.Mesh(new THREE.PlaneGeometry(600_000, 600_000).rotateX(-Math.PI / 2), this.material(0));
    escena.add(this.plano);
  }

  private material(z: number): THREE.ShaderMaterial {
    let m = this.materiales.get(z);
    if (!m) {
      // Los anillos gruesos quedan "detrás" de los finos donde se enciman.
      m = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, polygonOffset: true, polygonOffsetFactor: 14 - z, polygonOffsetUnits: (14 - z) * 4 });
      this.materiales.set(z, m);
    }
    return m;
  }

  private local(lat: number, lon: number): { x: number; z: number } {
    const o = this.origen!;
    return { x: (lon - o.lon) * 111_320 * Math.cos(o.lat * RAD), z: -(lat - o.lat) * 110_540 };
  }

  actualizar(lat: number, lon: number, altFt: number, calidad: Calidad): void {
    this.uniforms.altAvion.value = altFt * M_POR_FT;
    if (!this.origen) this.recentrar(lat, lon);
    else {
      const p = this.local(lat, lon);
      if (Math.hypot(p.x, p.z) > RECENTRAR_M) this.recentrar(lat, lon);
    }
    const quiero = new Set<string>();
    for (const a of anillos(calidad)) {
      for (const m of alrededor(lat, lon, a.z, a.radio)) {
        const k = `${m.z}/${m.x}/${m.y}/${a.segmentos}`;
        quiero.add(k);
        const p = this.piezas.get(k);
        if (p) {
          this.piezas.delete(k);
          this.piezas.set(k, p); // LRU: al final = usado hace poco
          if (!p.alturas && !p.cargando && Date.now() - p.fallo > REINTENTO_MS) void this.cargar(k, p, a.segmentos);
        } else {
          const nueva: Pieza = { m, alturas: null, malla: null, fallo: 0, cargando: false };
          this.piezas.set(k, nueva);
          void this.cargar(k, nueva, a.segmentos);
        }
      }
    }
    for (const [k, p] of this.piezas) if (p.malla) p.malla.visible = quiero.has(k);
    while (this.piezas.size > MAX_MOSAICOS) {
      const [k, p] = this.piezas.entries().next().value!;
      if (quiero.has(k)) break;
      this.quitar(k, p);
    }
    const debajo = this.alturaEn(lat, lon);
    this.plano.visible = debajo === null;
    this.uniforms.avisos.value = altFt - (debajo ?? this.cerca[0]?.elevFt ?? 0) > 500 ? 1 : 0;
    this.plano.position.y = (this.cerca[0]?.elevFt ?? 0) * M_POR_FT;
    const centro = this.local(lat, lon);
    this.plano.position.x = centro.x;
    this.plano.position.z = centro.z;
  }

  private recentrar(lat: number, lon: number) {
    this.origen = { lat, lon };
    for (const p of this.piezas.values()) if (p.malla) this.colocar(p.malla, p.m);
    if (this.cerca.length) this.dibujarPistas();
  }

  private colocar(malla: THREE.Mesh, m: Mosaico) {
    const l = limitesMosaico(m);
    const p = this.local(l.norte, l.oeste);
    malla.position.set(p.x, 0, p.z);
  }

  private async cargar(k: string, p: Pieza, segmentos: number) {
    p.cargando = true;
    try {
      const r = await fetch(urlMosaico(p.m));
      if (!r.ok) throw new Error(String(r.status));
      const bmp = await createImageBitmap(await r.blob());
      const lienzo = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = lienzo.getContext("2d")!;
      ctx.drawImage(bmp, 0, 0);
      const px = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
      // Si el mosaico salió del caché o la vista se cerró mientras bajaba, no se dibuja.
      if (this.liberado || this.piezas.get(k) !== p) return;
      const alturas = new Float32Array(256 * 256);
      for (let i = 0; i < alturas.length; i++) alturas[i] = Math.max(0, metrosTerrarium(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]));
      p.alturas = alturas;
      p.malla = this.malla(p.m, alturas, segmentos);
      this.colocar(p.malla, p.m);
      this.grupo.add(p.malla);
    } catch {
      p.fallo = Date.now();
    } finally {
      p.cargando = false;
    }
  }

  private malla(m: Mosaico, alturas: Float32Array, s: number): THREE.Mesh {
    const l = limitesMosaico(m);
    const o = this.origen!;
    const ancho = (l.este - l.oeste) * 111_320 * Math.cos(o.lat * RAD);
    const pos = new Float32Array((s + 1) * (s + 1) * 3);
    let i = 0;
    for (let fila = 0; fila <= s; fila++) {
      // Mercator: las filas de píxeles van parejas en y de Mercator, no en latitud.
      const lat = limitesMosaico({ z: m.z + 8, x: 0, y: (m.y << 8) + (fila / s) * 256 }).norte;
      const zLocal = -(lat - l.norte) * 110_540;
      const py = Math.min(255, Math.round((fila / s) * 255));
      for (let col = 0; col <= s; col++) {
        const pxX = Math.min(255, Math.round((col / s) * 255));
        pos[i++] = (col / s) * ancho;
        pos[i++] = alturas[py * 256 + pxX];
        pos[i++] = zLocal;
      }
    }
    const idx: number[] = [];
    for (let f = 0; f < s; f++)
      for (let c = 0; c < s; c++) {
        const a = f * (s + 1) + c;
        idx.push(a, a + s + 1, a + 1, a + 1, a + s + 1, a + s + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return new THREE.Mesh(g, this.material(m.z));
  }

  /** Altura del suelo en pies con el mosaico más fino que haya, o null si no hay ninguno cargado. */
  alturaEn(lat: number, lon: number): number | null {
    let mejor: { z: number; h: number } | null = null;
    for (const p of this.piezas.values()) {
      if (!p.alturas || (mejor && p.m.z <= mejor.z)) continue;
      const l = limitesMosaico(p.m);
      if (lon < l.oeste || lon >= l.este || lat > l.norte || lat <= l.sur) continue;
      const n = 2 ** p.m.z;
      const fx = (((lon + 180) / 360) * n - p.m.x) * 256;
      const latR = lat * RAD;
      const fy = (((1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2) * n - p.m.y) * 256;
      const x = Math.min(254, Math.max(0, Math.floor(fx)));
      const y = Math.min(254, Math.max(0, Math.floor(fy)));
      const tx = fx - x;
      const ty = fy - y;
      const a = p.alturas;
      const h =
        (a[y * 256 + x] * (1 - tx) + a[y * 256 + x + 1] * tx) * (1 - ty) +
        (a[(y + 1) * 256 + x] * (1 - tx) + a[(y + 1) * 256 + x + 1] * tx) * ty;
      mejor = { z: p.m.z, h };
    }
    return mejor ? mejor.h / M_POR_FT : null;
  }

  /** Pistas marcadas de los aeropuertos cercanos (el más cercano primero); solo redibuja si cambia la lista. */
  pistas(lista: AeropuertoSim[]): void {
    // Clave sin orden: el orden por distancia cambia al volar y no hace falta redibujar por eso.
    this.cerca = lista;
    if (claveDe(lista) === this.clavePistas) return;
    if (this.origen) this.dibujarPistas();
  }

  private quitarPistas() {
    this.papis = [];
    this.uniforms.nPistas.value = 0;
    if (!this.pistasGrupo) return;
    this.escena.remove(this.pistasGrupo);
    this.pistasGrupo.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.MeshBasicMaterial | undefined;
      mat?.map?.dispose();
      mat?.dispose();
    });
    this.pistasGrupo = null;
  }

  private dibujarPistas() {
    this.quitarPistas();
    this.clavePistas = claveDe(this.cerca);
    const grupo = new THREE.Group();
    const asfalto: number[] = [];
    const pintura: number[] = [];
    const luces: number[] = [];
    const heli: THREE.Vector3[] = [];
    let n = 0;
    for (const aero of this.cerca) {
      const y = aero.elevFt * M_POR_FT + 0.5;
      const reales = aero.pistas.filter((p) => !esPad(p));
      if (aero.helipuerto || !reales.length) {
        const c = this.local(aero.lat, aero.lon);
        heli.push(new THREE.Vector3(c.x, y, c.z));
      }
      for (const p of reales) {
        const a = this.local(p.latA, p.lonA);
        const b = this.local(p.latB, p.lonB);
        const largoM = Math.hypot(b.x - a.x, b.z - a.z);
        if (largoM < 1) continue;
        const ancho = anchoDe(p);
        const largoFt = largoM / M_POR_FT;
        const u = { x: (b.x - a.x) / largoM, z: (b.z - a.z) / largoM };
        rect(asfalto, a, u, y, 0, largoFt, -ancho / 2, ancho / 2);
        if (n < MAX_PISTAS) {
          // Un poco más chico que el asfalto: en la orilla manda el asfalto, nunca un hueco.
          this.uniforms.pistas.value[2 * n].set((a.x + b.x) / 2, (a.z + b.z) / 2, u.x, u.z);
          this.uniforms.pistas.value[2 * n + 1].set(largoM / 2 - 0.3, (ancho / 2) * M_POR_FT - 0.3, 0, 0);
          n++;
        }
        const marcas = marcasPista(largoFt, ancho);
        for (const [ident, o, d] of [[p.a, a, u], [p.b, b, { x: -u.x, z: -u.z }]] as const) {
          const conLetra = /[LRC]$/i.test(ident);
          for (const m of marcas) {
            // Con letra el número ocupa el doble: la central empieza después.
            if (conLetra && m.x === 0 && m.y < NUMERO.y + 2 * NUMERO.alto + 20) continue;
            rect(pintura, o, d, y, m.y, m.y + m.largo, m.x - m.ancho / 2, m.x + m.ancho / 2);
          }
          grupo.add(numero(ident, o, d, y, conLetra));
          if (largoFt >= 5000) for (let f = 100; f <= 1400; f += 100) luces.push(o.x - d.x * f * M_POR_FT, y + 1, o.z - d.z * f * M_POR_FT);
          if (largoFt >= 3000) this.papi(grupo, o, d, y, ancho);
        }
      }
    }
    this.uniforms.nPistas.value = n;
    const suelo = (color: number, f: number) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f * 4 });
    grupo.add(malla(asfalto, suelo(0x3a3d42, -4)));
    grupo.add(malla(pintura, suelo(0xf0f0f0, -6)));
    if (luces.length) {
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(luces, 3));
      grupo.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false })));
    }
    for (const c of heli) {
      const h = new THREE.Mesh(new THREE.CircleGeometry(12, 24).rotateX(-Math.PI / 2), suelo(0x555a60, -4));
      h.position.copy(c);
      grupo.add(h);
    }
    this.pistasGrupo = grupo;
    this.escena.add(grupo);
  }

  /** PAPI a la izquierda, a la altura de la visada: 4 luces de tamaño fijo en pantalla (se ven de lejos). */
  private papi(grupo: THREE.Group, o: Punto, d: Punto, y: number, ancho: number) {
    const izq = { x: d.z, z: -d.x };
    const pos: number[] = [];
    // De afuera hacia la pista: la de afuera tiene el ajuste más bajo (es la primera en verse blanca).
    for (let i = 3; i >= 0; i--) {
      const lado = (ancho / 2 + 50 + i * 30) * M_POR_FT;
      pos.push(o.x + d.x * 1020 * M_POR_FT + izq.x * lado, y + 1.5, o.z + d.z * 1020 * M_POR_FT + izq.z * lado);
    }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Array(12).fill(1), 3));
    const puntos = new THREE.Points(g, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true }));
    grupo.add(puntos);
    this.papis.push({ puntos, x: pos[3], z: pos[5], y: y + 1.5 });
  }

  /** Colorea cada PAPI según el ángulo desde el avión: rojas abajo, blancas arriba. */
  actualizarPapi(lat: number, lon: number, altFt: number): void {
    if (!this.origen || !this.papis.length) return;
    const p = this.local(lat, lon);
    const alt = altFt * M_POR_FT;
    for (const l of this.papis) {
      const dist = Math.hypot(p.x - l.x, p.z - l.z);
      if (dist > 11_000) continue;
      const blancas = papiBlancas(Math.atan2(alt - l.y, Math.max(dist, 1)) / RAD);
      const c = l.puntos.geometry.getAttribute("color") as THREE.BufferAttribute;
      for (let i = 0; i < 4; i++) c.setXYZ(i, 1, i < blancas ? 1 : 0.15, i < blancas ? 1 : 0.12);
      c.needsUpdate = true;
    }
  }

  /** Posición de cámara en metros locales para un punto. */
  aLocal(lat: number, lon: number, altFt: number): THREE.Vector3 {
    if (!this.origen) this.recentrar(lat, lon);
    const p = this.local(lat, lon);
    return new THREE.Vector3(p.x, altFt * M_POR_FT, p.z);
  }

  private quitar(k: string, p: Pieza) {
    if (p.malla) {
      this.grupo.remove(p.malla);
      p.malla.geometry.dispose();
    }
    this.piezas.delete(k);
  }

  liberar(): void {
    this.liberado = true;
    for (const [k, p] of this.piezas) this.quitar(k, p);
    this.quitarPistas();
    this.plano.geometry.dispose();
    for (const m of this.materiales.values()) m.dispose();
    this.escena.remove(this.grupo, this.plano);
  }
}

type Punto = { x: number; z: number };

/** Rectángulo en el suelo: de `y0` a `y1` pies a lo largo de `d` desde `o`, de `x0` a `x1` pies a la derecha. */
function rect(pos: number[], o: Punto, d: Punto, y: number, y0: number, y1: number, x0: number, x1: number) {
  const r = { x: -d.z, z: d.x };
  const p = (l: number, t: number) => [o.x + (d.x * l + r.x * t) * M_POR_FT, y, o.z + (d.z * l + r.z * t) * M_POR_FT];
  const [a, b, c, e] = [p(y0, x0), p(y0, x1), p(y1, x1), p(y1, x0)];
  pos.push(...a, ...b, ...c, ...a, ...c, ...e);
}

function malla(pos: number[], material: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), material);
}

/** Número de la cabecera pintado en un lienzo; la letra (L, R, C) más cerca del umbral. */
function numero(ident: string, o: Punto, d: Punto, y: number, conLetra: boolean): THREE.Mesh {
  const lienzo = document.createElement("canvas");
  lienzo.width = 128;
  lienzo.height = conLetra ? 256 : 128;
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#f0f0f0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 118px sans-serif";
  ctx.fillText(conLetra ? ident.slice(0, -1) : ident, 64, 64, 120);
  if (conLetra) ctx.fillText(ident.slice(-1).toUpperCase(), 64, 192, 120);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.anisotropy = 4;
  const alto = NUMERO.alto * (conLetra ? 2 : 1) * M_POR_FT;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(NUMERO.alto * 0.9 * M_POR_FT, alto).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -32 }),
  );
  const centro = NUMERO.y * M_POR_FT + alto / 2;
  m.position.set(o.x + d.x * centro, y, o.z + d.z * centro);
  // Arriba del texto = hacia dentro de la pista.
  m.rotation.y = -Math.atan2(d.x, -d.z);
  return m;
}

const claveDe = (lista: AeropuertoSim[]) => lista.map((a) => a.icao).sort().join(",");
