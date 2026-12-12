import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { fetchMisRespuestas, marcarRespuestaLeida } from "../../features/admin/reservas";
import { respuestaPendiente, type RespuestaReserva } from "../../features/admin/respuesta";
import { FOUNDER_EMAIL } from "../../lib/constants";

/** Aviso arriba del sitio cuando el fundador respondió una solicitud del cadete. Desaparece al marcarlo como leído. */
export function AvisoRespuesta() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [aviso, setAviso] = useState<RespuestaReserva | null>(null);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!user || user.email === FOUNDER_EMAIL) return;
    let vivo = true;
    fetchMisRespuestas().then((rs) => vivo && setAviso(respuestaPendiente(rs)));
    return () => { vivo = false; };
  }, [user, pathname]);

  if (!aviso || !user || user.email === FOUNDER_EMAIL) return null;

  async function entendido() {
    const id = aviso!.id;
    setAviso(null);
    await marcarRespuestaLeida(id);
  }

  return (
    <div role="status" className="border-b border-gold-500/30 bg-gradient-to-r from-gold-500/[0.14] via-navy-900 to-navy-900 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 text-sm text-white sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="font-semibold text-gold-400">✉️ Erik respondió tu solicitud{aviso.tema ? `: ${aviso.tema}` : ""}</span>
          <button type="button" onClick={() => setAbierto(!abierto)} className="rounded-md border border-white/20 px-3 py-1 text-xs hover:border-gold-500/60">
            {abierto ? "Ocultar" : "Leer mensaje"}
          </button>
          <button type="button" onClick={entendido} className="rounded-md bg-gold-500 px-3 py-1 text-xs font-semibold text-navy-950 hover:bg-gold-400">
            Entendido
          </button>
        </div>
        {abierto && <p className="whitespace-pre-wrap rounded-lg bg-white/[0.05] p-3 text-white/85">{aviso.respuesta}</p>}
      </div>
    </div>
  );
}
