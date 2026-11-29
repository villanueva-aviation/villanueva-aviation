// /simulador: H135, C172, A36 o PA-34 en el navegador, gratis y sin cuenta. Cabina de laptop (vista 3D + PFD arriba, HSI abajo,
// paneles a la derecha) y de celular (vista 3D, HSI, palancas táctiles y pestañas).
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../lib/routes";
import { GuiaControles, PalancasTactiles, PosicionMandos } from "../features/simulador/Controles";
import { useControles } from "../features/simulador/useControles";
import { ElegirLugar, type Eleccion } from "../features/simulador/ElegirLugar";
import { HsiSim } from "../features/simulador/HsiSim";
import { Navegador } from "../features/simulador/Navegador";
import { PanelAp } from "../features/simulador/PanelAp";
import { PanelInstructor } from "../features/simulador/PanelInstructor";
import { Pfd } from "../features/simulador/Pfd";
import { AVISO_VELOCIDAD_BAJA, pulsar } from "../features/simulador/piloto.ts";
import { sonarTonos } from "../features/instructor/tonos.ts";
import { alternarMotor, bocinaActiva, fichaDe, type Aeronave } from "../features/simulador/bucle.ts";
import { PanelRadios } from "../features/simulador/PanelRadios";
import { guiaGps, nombreCom, recibirNav } from "../features/simulador/radios.ts";
import type { Terreno } from "../features/simulador/terreno.ts";
import { useSimulador, type Arranque } from "../features/simulador/useSimulador";
import { VistaSintetica } from "../features/simulador/VistaSintetica";
import { aNm, rumbo } from "../features/home/navGeo.ts";
import type { Aeropuerto } from "../features/instructor/aeropuertoSim.ts";
import { FuenteMuestrasContext, type FuenteMuestras } from "../features/instructor/fuenteMuestras.ts";
import { tituloSimWeb } from "../features/instructor/simWeb.ts";
import type { AeropuertoSim } from "../features/simulador/datos.ts";
import { aAeropuerto, aeropuertoCercano, aMuestra, aVorSim } from "../features/simulador/muestraSim.ts";

const Vista3D = memo(VistaSintetica);
const tactil = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

function arranqueDe(el: Eleccion): Arranque {
  const decl = el.vorCercano?.decl ?? 0;
  return {
    args: [el.lugar, el.enElAire, el.aeronave],
    decl,
    respaldoFt: el.enElAire ? el.enElAire.vor.elevFt : el.lugar.elevFt,
    ajustar: (s) => {
      const nav = el.vorCercano?.mhz ?? s.radios.nav1[0];
      const com = el.aeropuerto?.com.find((c) => /TWR|TOWER/i.test(c.tipo))?.mhz ?? el.aeropuerto?.com[0]?.mhz ?? s.radios.com1[0];
      // CRS inicial: hacia el VOR (en el aire) o el rumbo de la pista.
      const obs = Math.round((s.e.rumboV - decl + 360) % 360) || 360;
      return { ...s, viento: el.viento, radios: { ...s.radios, nav1: [nav, s.radios.nav1[1]], com1: [com, 121.5], obs }, sel: { ...s.sel, hdg: obs } };
    },
  };
}

export function Simulador() {
  const [eleccion, setEleccion] = useState<Eleccion | null>(null);
  // Cada vuelo nuevo (elegir lugar o Reiniciar) empieza también la lección desde cero: si no, volver a la
  // plataforma de golpe parecería un aterrizaje.
  const [vuelo, setVuelo] = useState(0);
  const cambiarLugar = useCallback(() => setEleccion(null), []);
  const volar = (el: Eleccion) => {
    setEleccion(el);
    setVuelo((v) => v + 1);
  };
  const arranque = useMemo(() => (eleccion ? arranqueDe(eleccion) : null), [eleccion]);
  const terrenoRef = useRef<Terreno | null>(null);
  const { sim, leerEstado, accion, teclas, suscribirMuestras, sueloEn, rapidez, setRapidez } = useSimulador(eleccion?.datos ?? null, arranque, terrenoRef);
  // El instructor IFR lee de aquí las mismas muestras, aeropuerto y VOR que le manda el lector de MSFS.
  const fuente = useMemo<FuenteMuestras | null>(() => {
    if (!eleccion || !arranque) return null;
    const { vors, aeropuertos } = eleccion.datos;
    const vorsSim = vors.map(aVorSim);
    return {
      titulo: tituloSimWeb(arranque.args[2] ?? "h135"),
      suscribir: (f) => {
        let crudo: AeropuertoSim | null = null;
        let aero: Aeropuerto | null = null;
        let cada = -Infinity;
        return suscribirMuestras((s, t) => {
          if (t - cada >= 1) {
            cada = t;
            const c = aeropuertoCercano(aeropuertos, s.e.lat, s.e.lon);
            if (c !== crudo) aero = (crudo = c) && aAeropuerto(c!);
          }
          const sueloFt = sueloEn(s.e.lat, s.e.lon) ?? arranque.respaldoFt;
          f({ muestras: [aMuestra(s, { t, sueloFt, decl: arranque.decl, vors })], aeropuerto: aero, vors: vorsSim });
        });
      },
    };
  }, [eleccion, arranque, suscribirMuestras, sueloEn]);
  const vista = useRef<HTMLDivElement>(null);
  const { capturado, capturar } = useControles(teclas, accion, vista, eleccion && sim ? sim.aeronave : null);
  const [pestana, setPestana] = useState<"ap" | "radios" | "mapa">("ap");
  const [verMapa, cambiarMapa] = useMostrar("simulador-mapa");
  const [verInstructor, cambiarInstructor] = useMostrar("simulador-instructor");
  const perdida = !!sim && bocinaActiva(sim);
  useBocina(perdida, sim?.ap.aviso ?? null);

  if (!eleccion || !sim || !arranque) {
    return (
      <div className="min-h-screen bg-[#05090f]">
        <Encabezado />
        <ElegirLugar onElegir={volar} />
      </div>
    );
  }

  const datos = eleccion.datos;
  const decl = arranque.decl;
  const e = sim.e;
  const nav1 = recibirNav(sim.radios.nav1[0], sim.radios.obs, e, datos.vors);
  const nav2 = recibirNav(sim.radios.nav2[0], 0, e, datos.vors);
  const gps = sim.gps ? { ident: sim.gps.ident, guia: guiaGps(e, sim.gps, sim.gps.curso) } : null;

  const recibido = {
    com1: nombreCom(sim.radios.com1[0], datos.aeropuertos, e),
    nav1: nav1 ? `${nav1.vor.ident} · ${nav1.vor.nombre}` : null,
    nav2: nav2 ? `${nav2.vor.ident} · ${nav2.vor.nombre}` : null,
  };
  const onDirecto = (d: { lat: number; lon: number; ident: string } | null) =>
    accion((s) => ({
      ...s,
      gps: d && { ...d, curso: rumbo(aNm(s.e.lat, s.e.lon, d.lat, d.lon), { x: 0, y: 0 }) },
      fuente: d ? "gps" : "vor",
    }));

  const panelAp = (
    <PanelAp
      ap={sim.ap}
      sel={sim.sel}
      onPulsar={(b) => accion((s) => ({ ...s, ap: pulsar(s.ap, b, s.e, s.sel) }))}
      onSel={(p) => accion((s) => ({ ...s, sel: { ...s.sel, ...p } }))}
      onSyncHdg={() => accion((s) => ({ ...s, sel: { ...s.sel, hdg: Math.round((s.e.rumboV - decl + 360) % 360) || 360 } }))}
      sinIas={!!fichaDe(sim.aeronave)}
    />
  );
  const radios = (
    <PanelRadios
      radios={sim.radios}
      recibido={recibido}
      onCambio={(r) => accion((s) => ({ ...s, radios: { ...s.radios, ...r } }))}
      onSyncCrs={() => nav1 && accion((s) => ({ ...s, radios: { ...s.radios, obs: Math.round(nav1.desde ? nav1.radial : (nav1.radial + 180) % 360) || 360 } }))}
    />
  );
  const mapa = <Navegador e={e} datos={datos} nav1={nav1} obs={sim.radios.obs} gps={sim.gps} onDirecto={onDirecto} />;
  const hsi = (
    <HsiSim e={e} decl={decl} fuente={sim.fuente} crs={sim.radios.obs} hdg={sim.sel.hdg} nav1={nav1} nav2={nav2} gps={gps} viento={sim.viento} onFuente={() => accion((s) => ({ ...s, fuente: s.fuente === "vor" ? "gps" : "vor" }))} />
  );
  const botones = (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => accion((s) => ({ ...s, pausa: !s.pausa }))} className="rounded-md bg-[#16233a] px-3 py-1.5 text-sm font-bold text-white">
        {sim.pausa ? "Seguir" : "Pausa"}
      </button>
      <button
        type="button"
        onClick={() => accion(alternarMotor)}
        disabled={!e.enTierra}
        title={e.enTierra ? undefined : "Solo en tierra"}
        className="rounded-md bg-[#16233a] px-3 py-1.5 text-sm font-bold text-white disabled:opacity-40"
      >
        {sim.motor ? "Apagar motor" : "Encender motor"}
      </button>
      <div className="flex overflow-hidden rounded-md bg-[#16233a]" role="radiogroup" aria-label="Rapidez de la simulación">
        {[1, 2, 4, 8].map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={rapidez === r}
            onClick={() => setRapidez(r)}
            className={`px-2.5 py-1.5 text-sm font-bold tabular-nums ${rapidez === r ? "bg-[#4cc9f0] text-[#05090f]" : "text-white hover:bg-[#24365a]"}`}
          >
            ×{r}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => volar({ ...eleccion })} className="rounded-md bg-[#16233a] px-3 py-1.5 text-sm font-bold text-white">Reiniciar</button>
      <button type="button" onClick={() => setEleccion(null)} className="rounded-md bg-[#16233a] px-3 py-1.5 text-sm text-white">Cambiar lugar</button>
    </div>
  );

  return (
    <FuenteMuestrasContext.Provider value={fuente}>
    <div className="min-h-screen bg-[#05090f] text-[#e6edf3]">
      <Encabezado aeronave={sim.aeronave} />
      {/* Pantalla ancha: tres columnas a la altura de la ventana (vista y HSI · instructor y mapa · mandos, AP y radios),
          para que el cadete no tenga que desplazarse. */}
      <div className="mx-auto grid max-w-[1400px] gap-3 px-4 pb-4 lg:grid-cols-[1.35fr_1fr] xl:h-[calc(100dvh-3rem)] xl:max-w-[1900px] xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)_auto] xl:pb-2">
        <div className="grid content-start gap-2 xl:row-span-2 xl:flex xl:min-h-0 xl:flex-col">
          <div
            ref={vista}
            onClick={() => !tactil && !capturado && capturar()}
            onContextMenu={(ev) => ev.preventDefault()}
            className={`relative aspect-video w-full overflow-hidden rounded-lg lg:mx-auto lg:max-w-[calc(54vh*16/9)] xl:max-w-[calc(52vh*16/9)] xl:shrink-0 border-4 border-[#1a1f27] bg-black ${tactil ? "" : "cursor-crosshair"}`}
          >
            <Vista3D leer={leerEstado} aeropuertos={eleccion.datos.aeropuertos} terrenoRef={terrenoRef} />
            <Pfd e={e} ap={sim.ap} sel={sim.sel} decl={decl} avion={fichaDe(sim.aeronave) ? { ficha: fichaDe(sim.aeronave)!, perdida, tren: sim.tren } : undefined} />
            {!tactil && !capturado && (
              <span className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 rounded bg-black/60 px-2 py-1 text-xs">Clic aquí para volar con el ratón · teclado siempre activo</span>
            )}
            {rapidez > 1 && <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-[#4cc9f0] px-1.5 py-0.5 font-display text-xs font-bold text-[#05090f]">×{rapidez}</span>}
            {sim.pausa && <span className="absolute inset-0 grid place-items-center bg-black/40 font-display text-xl font-bold">En pausa</span>}
          </div>
          <div className="aspect-[600/340] overflow-hidden rounded-lg border-4 border-[#1a1f27] bg-black lg:aspect-auto lg:h-[36vh] xl:h-auto xl:min-h-0 xl:flex-1">{hsi}</div>
          {tactil && <PalancasTactiles sim={sim} accion={accion} teclas={teclas} />}
          {botones}
        </div>

        <div className="grid content-start gap-2 xl:contents">
        {/* Una sola lección en la página: el panel sirve a laptop y celular, y al ocultarlo la lección sigue. */}
        <section className="rounded-lg border border-[#1f2b3d] bg-[#0a1220] xl:col-start-2 xl:row-start-1 xl:flex xl:min-h-0 xl:flex-col">
          <button type="button" onClick={cambiarInstructor} aria-expanded={verInstructor} className="flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold text-white">
            <span>Instructor IFR</span>
            <span className="text-[#4cc9f0]">{verInstructor ? "Ocultar ▲" : "Mostrar ▼"}</span>
          </button>
          <div hidden={!verInstructor} className="border-t border-[#1f2b3d] p-3 lg:max-h-[45vh] lg:overflow-y-auto xl:max-h-none xl:min-h-0 xl:flex-1">
            <PanelInstructor key={vuelo} enElAire={!!eleccion.enElAire} onCambiarLugar={cambiarLugar} />
          </div>
        </section>
        {/* Laptop: todo a la derecha. Pantalla ancha: los mandos bajo el instructor; AP, radios y mapa en la tercera columna.
            Celular: pestañas. */}
        <div className="hidden lg:block xl:col-start-2 xl:row-start-2">
          <PosicionMandos m={sim.mandos} aeronave={sim.aeronave} flaps={sim.flaps} tren={sim.tren} />
        </div>
        <div className="hidden content-start gap-2 lg:grid xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:min-h-0 xl:overflow-y-auto">
          {panelAp}
          {radios}
          <button type="button" onClick={cambiarMapa} aria-expanded={verMapa} className="flex items-center justify-between rounded-md border border-[#1f2b3d] bg-[#0a1220] px-3 py-1.5 text-xs font-bold text-white hover:border-[#4cc9f0]">
            <span>Mapa de navegación</span>
            <span className="text-[#4cc9f0]">{verMapa ? "Ocultar ▲" : "Mostrar ▼"}</span>
          </button>
          {verMapa && mapa}
        </div>
        <div className="grid gap-2 lg:hidden">
          {/* En celular las palancas táctiles ya muestran dónde va cada mando. */}
          {!tactil && <PosicionMandos m={sim.mandos} aeronave={sim.aeronave} flaps={sim.flaps} tren={sim.tren} />}
          <div className="grid grid-cols-3 gap-1" role="tablist">
            {(["ap", "radios", "mapa"] as const).map((p) => (
              <button key={p} role="tab" aria-selected={pestana === p} type="button" onClick={() => setPestana(p)} className={`rounded-md px-2 py-1.5 text-sm font-bold ${pestana === p ? "bg-[#24365a] text-white" : "bg-[#0a1220] text-[#9fb0c6]"}`}>
                {p === "ap" ? "Piloto automático" : p === "radios" ? "Radios" : "Mapa"}
              </button>
            ))}
          </div>
          {pestana === "ap" ? panelAp : pestana === "radios" ? radios : mapa}
        </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 pb-4">
        <GuiaControles aeronave={sim.aeronave} />
      </div>
      <footer className="px-4 pb-6 text-center text-[11px] text-[#7d8da3]">
        Solo para simulación · Elevación: Mapzen/AWS Terrain Tiles · Navegación: OurAirports
      </footer>
    </div>
    </FuenteMuestrasContext.Provider>
  );
}

/** Mostrar u ocultar una sección, recordado en este navegador (de entrada, visible). */
function useMostrar(clave: string): [boolean, () => void] {
  const [ver, setVer] = useState(() => {
    try {
      return localStorage.getItem(clave) !== "0";
    } catch {
      return true;
    }
  });
  const cambiar = () => {
    setVer(!ver);
    try {
      localStorage.setItem(clave, ver ? "0" : "1");
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  };
  return [ver, cambiar];
}

/** Bocina de pérdida: un tono cada medio segundo mientras dure el aviso; dos al desconectarse el AP por velocidad baja. */
function useBocina(perdida: boolean, aviso: string | null) {
  useEffect(() => {
    if (!perdida) return;
    const sonar = () => !document.hidden && sonarTonos(["bocina"]);
    sonar();
    const t = setInterval(sonar, 500);
    return () => clearInterval(t);
  }, [perdida]);
  useEffect(() => {
    if (aviso === AVISO_VELOCIDAD_BAJA && !document.hidden) sonarTonos(["falta", "falta"]);
  }, [aviso]);
}

function Encabezado({ aeronave }: { aeronave?: Aeronave }) {
  return (
    <header className="mx-auto flex h-12 max-w-[1400px] items-center justify-between px-4 xl:max-w-[1900px]">
      <Link to={ROUTES.home} className="font-display text-sm font-bold text-white">Villanueva Aviation</Link>
      <span className="text-xs text-[#9fb0c6]">{aeronave ? `Simulador ${fichaDe(aeronave)?.nombre ?? "H135"} · gratis` : "Simulador web · gratis"}</span>
    </header>
  );
}
