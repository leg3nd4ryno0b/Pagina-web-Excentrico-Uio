import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const enlaces = [
  { href: "#pisos", texto: "Los dos pisos" },
  { href: "#esculturas", texto: "Esculturas" },
  { href: "/carta", texto: "La carta", ruta: true },
  { href: "#shows", texto: "Shows" },
  { href: "#reservar", texto: "Reservar" },
];

export default function Cabecera() {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href="#inicio" aria-label="Excéntrico UIO, inicio">
          <span className="brand-word">Excéntrico</span>
          <span className="brand-sub">Rooftop · Est. 2025</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={abierto}
          aria-controls="nav-principal"
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? "Cerrar" : "Menú"}
        </button>
        <ul className={"nav-links" + (abierto ? " open" : "")} id="nav-principal" onClick={() => setAbierto(false)}>
          {enlaces.map((e) => (
            <li key={e.href}>
              {e.ruta ? (
                <Link className="link-draw" to={e.href}>{e.texto}</Link>
              ) : (
                <a className="link-draw" href={e.href}>{e.texto}</a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
