import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BotonMagnetico from "@/components/ui/boton-magnetico";

const enlaces = [
  // Mismo orden en que aparecen las secciones en la página
  { href: "#nosotros", texto: "Quiénes somos" },
  { href: "#visita", texto: "Cómo llegar" },
  { href: "#horarios", texto: "Horarios" },
  { href: "/carta", texto: "La carta", ruta: true },
  { href: "#shows", texto: "Eventos" },
  { href: "#reservar", texto: "Reservar", boton: true },
];

export default function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const [compacta, setCompacta] = useState(false);
  const [activa, setActiva] = useState("");

  // Se compacta al bajar
  useEffect(() => {
    const alDesplazar = () => setCompacta(window.scrollY > 40);
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  // Marca en el menú la sección que se está viendo
  useEffect(() => {
    const ids = enlaces.filter((e) => !e.ruta).map((e) => e.href.slice(1));
    const secciones = ids.map((id) => document.getElementById(id)).filter((s): s is HTMLElement => !!s);
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActiva("#" + e.target.id);
          else setActiva((a) => (a === "#" + e.target.id ? "" : a));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    secciones.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className={"site-header" + (compacta ? " compacta" : "")}>
      <div className="wrap">
        <a className="brand" href="#inicio" aria-label="Excéntrico UIO, inicio">
          <span className="logo-e brand-logo" aria-hidden="true" />
          <span className="brand-texto">
            <span className="brand-word">Excéntrico</span>
            <span className="brand-sub">Rooftop · Est. 2025</span>
          </span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={abierto}
          aria-controls="nav-principal"
          onClick={() => setAbierto((v) => !v)}
        >
          {/* "Secciones" y no "Menú": en un restaurante, "menú" se confunde con la carta de comida */}
          <span className={"menu-icono" + (abierto ? " abierto" : "")} aria-hidden="true"><span /><span /><span /></span>
          {abierto ? "Cerrar" : "Secciones"}
        </button>
        <ul className={"nav-links" + (abierto ? " open" : "")} id="nav-principal" onClick={() => setAbierto(false)}>
          {enlaces.map((e) => (
            <li key={e.href}>
              {e.ruta ? (
                <Link className="link-draw" to={e.href}>{e.texto}</Link>
              ) : e.boton ? (
                // "Reservar": botón magnético (se acerca al cursor)
                <BotonMagnetico className="btn btn-primary btn-sm nav-reservar" href={e.href}>
                  {e.texto}
                </BotonMagnetico>
              ) : (
                <a
                  className="link-draw"
                  href={e.href}
                  aria-current={activa === e.href ? "location" : undefined}
                >
                  {e.texto}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
