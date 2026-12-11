import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bug, CalendarClock, Radar, ClipboardCheck, Compass, Globe, GraduationCap, LogOut, MessageSquareText, Plane, User, Users } from "lucide-react";
import { esNuevo, NAV_LINKS, ROUTES } from "../../lib/routes";
import { rutaEnOtroIdioma } from "../../lib/idioma";
import { useAuth } from "../../features/auth/AuthContext";
import { usePendientesFundador } from "../../features/admin/usePendientesFundador";
import { CountBadge } from "../ui/CountBadge";
import { Logo } from "./Logo";
import { HamburgerButton } from "./HamburgerButton";
import { MobileMenu } from "./MobileMenu";

function ProfileControl({
  esFundador,
  vuelosPendientes,
  reservasPendientes,
  graduadosPendientes,
  maniobrasPendientes,
  reportesPendientes,
  totalPendientes,
}: ReturnType<typeof usePendientesFundador>) {
  const { isAuthenticated, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!isAuthenticated) {
    return (
      <Link
        to={ROUTES.ingresar}
        className="hidden whitespace-nowrap rounded-full border border-white/25 px-4 py-2 font-display text-xs font-semibold text-white/85 transition-colors duration-200 hover:border-gold-500/50 hover:text-gold-400 lg:inline-flex"
      >
        Iniciar sesión
      </Link>
    );
  }

  const initial = (user?.nombre ?? "C").charAt(0).toUpperCase();

  return (
    <div className="relative hidden lg:block" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10 font-display text-sm font-semibold text-gold-400 transition-colors hover:bg-gold-500/20"
        aria-label="Perfil"
      >
        {initial}
        {esFundador && totalPendientes > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-navy-950">
            {totalPendientes}
          </span>
        )}
      </button>
      <div
        className={`absolute right-0 top-12 w-48 origin-top-right rounded-xl border border-white/10 bg-navy-900/95 p-1.5 shadow-xl backdrop-blur-lg transition-[opacity,transform] duration-150 ease-out ${
          open ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-95"
        }`}
      >
        <Link
          to={ROUTES.perfil}
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
        >
          <User size={14} /> Mi perfil
        </Link>
        <Link
          to={ROUTES.miFormacion}
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
        >
          <Compass size={14} /> Mi formación
        </Link>
        {esFundador && (
          <Link
            to={ROUTES.adminVuelosPractica}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ClipboardCheck size={14} /> Vuelos por confirmar
            <CountBadge count={vuelosPendientes} />
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminReservas}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <CalendarClock size={14} /> Agenda y proyectos
            <CountBadge count={reservasPendientes} />
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminCentro}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Radar size={14} /> Centro de mando
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminReportes}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Bug size={14} /> Reportes de problemas
            <CountBadge count={reportesPendientes} />
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminFeedback}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <MessageSquareText size={14} /> Experiencia de cadetes
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminGraduados}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <GraduationCap size={14} /> Graduados de teoría
            <CountBadge count={graduadosPendientes} />
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminManiobras}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Plane size={14} /> Checkrides del instructor
            <CountBadge count={maniobrasPendientes} />
          </Link>
        )}
        {esFundador && (
          <Link
            to={ROUTES.adminCadetes}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Users size={14} /> Cadetes registrados
          </Link>
        )}
        <button
          onClick={() => {
            logout();
            setOpen(false);
            navigate(ROUTES.home);
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-red-400"
        >
          <LogOut size={14} /> Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pendientes = usePendientesFundador();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled ? "border-gold-500/15 bg-navy-950 backdrop-blur-lg" : "border-white/5 bg-navy-950/30 backdrop-blur-sm"
        }`}
      >
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden">
          <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-gold-400/80 to-transparent" />
        </div>

        <div className="relative mx-auto flex max-w-[100rem] items-center justify-between gap-4 px-6 py-3 md:px-8 lg:px-10">
          <Logo className="shrink-0" />

          <nav className="hidden items-center xl:flex">
            {NAV_LINKS.filter((link) => !("soloMenus" in link)).map((link, i) => (
              <div key={link.to} className="flex items-center">
                {i > 0 && <span className="mx-0.5 h-4 w-px bg-white/10 2xl:mx-1" />}
                <NavLink
                  to={link.to}
                  end={link.to === "/"}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-2 2xl:px-3.5 font-sans text-sm font-light transition-all duration-200 ${
                      isActive
                        ? "border-gold-500/40 bg-gold-500/10 text-gold-400 shadow-[0_0_16px_rgba(212,175,55,0.25)]"
                        : "border-transparent text-white/70 hover:border-white/10 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {(isActive || esNuevo(link)) && (
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-400" />
                        </span>
                      )}
                      <link.icon
                        size={16}
                        strokeWidth={1.75}
                        className={
                          isActive
                            ? "hidden text-gold-400 2xl:block"
                            : "hidden text-white/40 transition-transform duration-200 group-hover:scale-110 group-hover:text-gold-400 2xl:block"
                        }
                      />
                      {link.label}
                      {esNuevo(link) && <span className="rounded-full bg-gold-500 px-1.5 py-px font-sans text-[10px] font-bold uppercase tracking-wider text-navy-950 shadow-[0_0_10px_rgba(212,175,55,0.5)]">Nuevo</span>}
                    </>
                  )}
                </NavLink>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={rutaEnOtroIdioma(pathname)}
              lang="en"
              hrefLang="en"
              aria-label="English version"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-display text-xs font-semibold text-white/70 transition-colors duration-200 hover:border-gold-500/50 hover:text-gold-400"
            >
              <Globe size={14} strokeWidth={1.75} /> EN
            </Link>
            <ProfileControl {...pendientes} />
            <HamburgerButton open={open} onClick={() => setOpen((v) => !v)} />
          </div>
        </div>
      </header>

      <MobileMenu open={open} onClose={() => setOpen(false)} {...pendientes} />
    </>
  );
}
