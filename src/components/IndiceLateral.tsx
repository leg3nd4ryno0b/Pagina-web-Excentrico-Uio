import { useEffect, useState } from "react";

// Índice lateral (solo computadora, lujo.css): un punto por sección a la derecha. El de la sección visible se alarga
// en una línea dorada; al pasar el mouse aparece el nombre y un clic lleva a la sección (con el desplazamiento sereno).
// Mismo orden que la página (Inicio.tsx). Los nombres son los del menú de arriba.
const SECCIONES = [
  { id: "inicio", nombre: "Inicio" },
  { id: "carta", nombre: "La carta" },
  { id: "mixologia", nombre: "Mixología" },
  { id: "shows", nombre: "Eventos" },
  { id: "nosotros", nombre: "Quiénes somos" },
  { id: "visita", nombre: "Cómo llegar" },
  { id: "horarios", nombre: "Horarios" },
  { id: "reservar", nombre: "Reservar" },
  { id: "cierre", nombre: "Te esperamos" },
];

export default function IndiceLateral() {
  const [activa, setActiva] = useState("inicio");

  useEffect(() => {
    // Activa la sección que cruza la línea media de la pantalla
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActiva(e.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const s of SECCIONES) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <nav className="indice-lateral" aria-label="Secciones de la página">
      <ul>
        {SECCIONES.map((s) => (
          <li key={s.id}>
            <a href={"#" + s.id} aria-current={activa === s.id ? "true" : undefined}>
              <span className="indice-nombre">{s.nombre}</span>
              <span className="indice-marca" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
