/** Mientras llega el código de la página: el contorno de un encabezado y unos párrafos, no solo un spinner. */
export function PageLoader() {
  return (
    <div role="status" aria-label="Cargando la página" className="mx-auto w-full max-w-6xl animate-pulse px-4 pb-20 pt-28 sm:px-6 md:pt-36">
      <div className="h-3 w-32 rounded bg-white/10" />
      <div className="mt-5 h-9 w-11/12 max-w-2xl rounded bg-white/10 sm:h-12" />
      <div className="mt-3 h-9 w-2/3 max-w-xl rounded bg-white/10 sm:h-12" />
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full max-w-2xl rounded bg-white/[0.07]" />
        <div className="h-4 w-5/6 max-w-xl rounded bg-white/[0.07]" />
        <div className="h-4 w-3/5 max-w-lg rounded bg-white/[0.07]" />
      </div>
      <div className="mt-10 h-11 w-48 rounded-full bg-gold-500/20" />
    </div>
  );
}
