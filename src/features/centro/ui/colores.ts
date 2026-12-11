import type { Area } from "../hoy.ts";

export const COLOR_AREA: Record<Area, string> = { Redes: "#e8c766", Grabar: "#ff9e8a", Vuelo: "#7fb8ff", Sitio: "#b9a2ff", Clientes: "#7fd6a4" };

export const diaLargo = (f: string) => {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
};
