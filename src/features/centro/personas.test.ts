import { test } from "node:test";
import assert from "node:assert/strict";
import { armarPersonas, buscar, datosDeComentarios, enlaceWhatsapp, lineaDeTiempo, visibles, type PersonaGuardada } from "./personas.ts";
import type { Reserva } from "../admin/reservas.ts";
import type { Tarea } from "./hoy.ts";

const HOY = "2026-12-11";
let n = 0;
const rsv = (x: Partial<Reserva>): Reserva => ({
  id: `r${++n}`, user_id: "u", email: "david@correo.com", tipo: "revision", tema: "Diagnóstico gratuito", fecha_preferida: "2026-12-16",
  horario_preferido: "21:00", comentarios: null, estado: "pendiente", motivo_revision: null, tiempo_escritura_segundos: null, contacto: null, respuesta: null, respuesta_en: null, respuesta_leida_en: null,
  created_at: "2026-12-09T10:00:00Z", ...x,
});
const vacio = { reservas: [] as Reserva[], cadetes: [] as { user_id: string; email: string; nombre: string | null; created_at: string }[], guardadas: [] as PersonaGuardada[], notas: [], tareas: [] as Tarea[], pagos: [] };
const guardada = (x: Partial<PersonaGuardada>): PersonaGuardada => ({ clave: "x", nombre: "", etapa_manual: null, pais: "", avion: "", nivel: "", objetivo: "", origen: "manual", created_at: "2026-12-01T00:00:00Z", ...x });

test("junta_por_correo_sin_importar_mayusculas", () => {
  const ps = armarPersonas({ ...vacio, reservas: [rsv({ email: "David@Correo.com" })], cadetes: [{ user_id: "u", email: "david@correo.com", nombre: "David R.", created_at: "2026-12-01T00:00:00Z" }] }, HOY);
  assert.equal(ps.length, 1);
  assert.equal(ps[0].clave, "david@correo.com");
  assert.equal(ps[0].nombre, "David R.");
  assert.equal(ps[0].esCadete, true);
});

test("datos_de_comentarios_con_y_sin_etiquetas", () => {
  const d = datosDeComentarios("Llegó desde: debriefing\nNivel: VFR\nObjetivo: PCA\nSimulador y avión: MSFS, Tecnam P2002\nPaís / zona horaria: Argentina");
  assert.deepEqual(d, { nivel: "VFR", objetivo: "PCA", avion: "MSFS, Tecnam P2002", pais: "Argentina" });
  assert.deepEqual(datosDeComentarios(null), { nivel: "", objetivo: "", avion: "", pais: "" });
  assert.deepEqual(datosDeComentarios("quiero aprender a volar"), { nivel: "", objetivo: "", avion: "", pais: "" });
});

test("etapa_sugerida_y_manual_manda", () => {
  const base = (r: Partial<Reserva>, extra: Partial<typeof vacio> = {}) => armarPersonas({ ...vacio, reservas: [rsv(r)], ...extra }, HOY)[0];
  assert.equal(base({ estado: "pendiente" }).etapa, "interesado");
  assert.equal(base({ estado: "confirmada", fecha_preferida: "2026-12-16" }).etapa, "agendada");
  assert.equal(base({ estado: "confirmada", fecha_preferida: "2026-12-01" }).etapa, "inactivo");
  const pago = { email: "DAVID@correo.com", monto: 29, moneda: "USD", estado: "completado", created_at: "2026-12-10T00:00:00Z", tipo: "exclusivo" as const };
  assert.equal(base({ estado: "pendiente" }, { pagos: [pago] }).etapa, "cliente");
  const p = base({ estado: "pendiente" }, { guardadas: [guardada({ clave: "david@correo.com", etapa_manual: "inactivo", origen: "editado" })] });
  assert.equal(p.etapa, "inactivo");
  assert.equal(p.etapaSugerida, "interesado");
});

test("cadete_sin_vinculos_no_se_lista_pero_se_busca", () => {
  const ps = armarPersonas({ ...vacio, cadetes: [{ user_id: "u2", email: "ana@correo.com", nombre: "Ána López", created_at: "2026-11-01T00:00:00Z" }] }, HOY);
  assert.equal(visibles(ps).length, 0);
  assert.equal(buscar(ps, "ana lopez").length, 1);
  assert.equal(buscar(ps, "ANA@").length, 1);
});

test("contacto_manual_sin_correo", () => {
  const ps = armarPersonas({ ...vacio, guardadas: [guardada({ clave: "manual:1", nombre: "Mack", pais: "Chile" })] }, HOY);
  assert.equal(ps.length, 1);
  assert.equal(ps[0].email, null);
  assert.equal(ps[0].datos.pais, "Chile");
  assert.equal(visibles(ps).length, 1);
});

test("linea_de_tiempo_ordenada", () => {
  const ps = armarPersonas({
    ...vacio,
    reservas: [rsv({ estado: "confirmada", created_at: "2026-12-09T10:00:00Z" })],
    notas: [{ id: "n1", persona_clave: "david@correo.com", texto: "Le recomendé Fundamentos", created_at: "2026-12-10T10:00:00Z" }],
  }, HOY);
  const ev = lineaDeTiempo(ps[0]);
  assert.deepEqual(ev.map((e) => e.tipo), ["sesion", "nota", "reserva"]);
  assert.ok(ev.every((e, i) => i === 0 || ev[i - 1].fecha >= e.fecha));
});

test("toma_el_contacto_mas_reciente_de_sus_reservas", () => {
  const ps = armarPersonas({ ...vacio, reservas: [rsv({ contacto: "+51 999 111 222", created_at: "2026-12-01T00:00:00Z" }), rsv({ contacto: null, created_at: "2026-12-05T00:00:00Z" }), rsv({ contacto: " capitan_juan ", created_at: "2026-12-03T00:00:00Z" })] }, HOY);
  assert.equal(ps[0].contacto, "capitan_juan");
});

test("enlace_whatsapp_solo_para_numeros", () => {
  assert.equal(enlaceWhatsapp("+51 999-111 222"), "https://wa.me/51999111222");
  assert.equal(enlaceWhatsapp("capitan_juan"), null);
  assert.equal(enlaceWhatsapp("12345"), null);
});
