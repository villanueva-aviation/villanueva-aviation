/** Avance del día como instrumento redondo: tareas de hoy hechas entre tareas de hoy. */
export function Anillo({ hechas, total }: { hechas: number; total: number }) {
  const pct = total ? (hechas / total) * 100 : 0;
  const lleno = total > 0 && hechas === total;
  return (
    <div
      className="cm-anillo"
      role="img"
      aria-label={`Llevas ${hechas} de ${total} tareas de hoy`}
      style={{ background: `conic-gradient(${lleno ? "#e8c766" : "#7fd6a4"} 0 ${pct}%, #1c3350 ${pct}% 100%)` }}
    >
      <b>
        {hechas}/{total}
        <small>{lleno ? "¡LISTO!" : "HOY"}</small>
      </b>
    </div>
  );
}
