// Datos de prueba para ver el Centro en desarrollo sin entrar como fundador (?demo=1). Nunca se usa en producción.
import { fechaLocal, type DatosSitio, type Tarea } from "./hoy.ts";

const dia = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return fechaLocal(d); };
let n = 0;
const t = (titulo: string, fecha: string | null, area: Tarea["area"], estado: Tarea["estado"] = "por_hacer"): Tarea => ({
  id: `demo${++n}`, titulo, fecha, area, estado, hecho_en: estado === "hecho" ? dia(0) : null, nota: "Nota de prueba", enlace: "https://villanueva-aviation.pages.dev", persona_clave: null, orden: n, created_at: "2026-12-01T00:00:00Z",
});

export const TAREAS_DEMO: Tarea[] = [
  t("Subir Reel: ¿Por qué «Mayday»?", dia(0), "Redes", "hecho"),
  t("Subir Reel: Señales de luz", dia(-2), "Redes"),
  t("Probar la clase en vivo con MSFS", dia(0), "Vuelo"),
  t("Preparar sesión con David", null, "Clientes", "en_curso"),
  t("Voz del Reel de intercepción", dia(0), "Grabar"),
  t("Subir Reel: Dos aviones", dia(2), "Redes"),
  t("Volar el Repaso general", null, "Vuelo"),
];

const r = (id: string, estado: string, fecha: string | null, hora: string | null) => ({
  id, user_id: "u", email: "demo@ejemplo.com", tipo: "revision" as const, tema: "Diagnóstico gratuito", fecha_preferida: fecha, horario_preferido: hora,
  comentarios: null, estado, motivo_revision: null, tiempo_escritura_segundos: null, created_at: new Date().toISOString(),
});

export const SITIO_DEMO: DatosSitio = {
  reservas: [r("demo-r1", "pendiente", dia(3), "18:00"), r("demo-r2", "confirmada", dia(2), "21:00"), r("demo-r3", "confirmada", dia(6), "21:00"), r("demo-r4", "confirmada", dia(0), "20:00")],
  reportes: [{ id: "demo-rep", email: "x@y.z", pagina: "/instructor", descripcion: "demo", navegador: null, estado: "abierto", created_at: new Date(Date.now() - 3 * 3_600_000).toISOString(), resuelto_at: null }],
  vuelos: 2, maniobras: 0, graduados: 1,
};
