import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

// Libro de la carta hecho a medida con la estética de Excéntrico (tapa negra mate con el logo y filetes dorados).
// - Al pasar el mouse (o al primer toque en el teléfono) la tapa se abre y el índice aparece escrito en la página.
// - Un clic en el libro abierto entra a la carta: pasan las hojas una por una, el libro se acerca y se entra.
//   Si el clic cae sobre una parte del índice (Cocina, Cócteles, Licores), se entra directo a esa parte.
// - Debajo, enlaces directos a cada parte, sin animación (para quien tiene prisa, el teclado y los lectores de pantalla).
// - Los textos de ayuda dicen "toca" en pantallas táctiles y "haz clic" con mouse.

type Estado = "cerrado" | "abierto" | "entrando";

const DURACION_ENTRADA = 2600; // ms: tapa y hojas (≈2 s), con el acercamiento y el velo solapados al final. Debe coincidir con libro.css

const PARTES = [
  { id: "cocina", nombre: "Cocina", detalle: "Entradas · Platos fuertes · Postres" },
  { id: "cocteles", nombre: "Cócteles", detalle: "De la casa · De autor · Mocktails" },
  { id: "licores", nombre: "Licores", detalle: "Vinos · Whisky · Tequila · Cerveza" },
];

export default function LibroCarta() {
  const navigate = useNavigate();
  const [estado, setEstado] = useState<Estado>("cerrado");
  const cierre = useRef<number | undefined>(undefined);
  const tactil = useRef(false);
  // Pantalla táctil sin mouse: cambia el texto de las indicaciones.
  // Pantalla táctil o estrecha (teléfono, o ventana angosta): textos de "Toca…". Se actualiza si cambia la ventana.
  const CONSULTA_TACTIL = "(hover: none), (pointer: coarse), (max-width: 860px)";
  const [esTactil, setEsTactil] = useState(() => typeof window !== "undefined" && window.matchMedia(CONSULTA_TACTIL).matches);
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA_TACTIL);
    const alCambiar = () => setEsTactil(mq.matches);
    mq.addEventListener("change", alCambiar);
    return () => mq.removeEventListener("change", alCambiar);
  }, []);

  useEffect(() => () => window.clearTimeout(cierre.current), []);

  const abrir = () => {
    window.clearTimeout(cierre.current);
    setEstado((e) => (e === "cerrado" ? "abierto" : e));
  };
  const cerrarLuego = () => {
    window.clearTimeout(cierre.current);
    cierre.current = window.setTimeout(() => setEstado((e) => (e === "abierto" ? "cerrado" : e)), 900);
  };

  function entrar(parte?: string) {
    if (estado === "entrando") return;
    const destino = "/carta" + (parte ? "#" + parte : "");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate(destino);
      return;
    }
    setEstado("entrando");
    window.setTimeout(() => navigate(destino), DURACION_ENTRADA);
  }

  function alHacerClic(e?: MouseEvent) {
    // En el teléfono el primer toque abre el libro y el segundo entra (a la parte tocada del índice, si la hay).
    if (estado === "cerrado") return abrir();
    const parte = e?.target instanceof Element ? e.target.closest<HTMLElement>("[data-parte]")?.dataset.parte : undefined;
    entrar(parte);
  }

  function alTeclear(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      alHacerClic();
    } else if (e.key === "Escape" && estado === "abierto") {
      setEstado("cerrado");
    }
  }

  return (
    <div className="libro-zona">
      <div
        className={`libro-escena estado-${estado}`}
        role="button"
        tabIndex={0}
        aria-label={estado === "cerrado" ? "Abrir la carta" : "Entrar a la carta"}
        onPointerDown={(e) => (tactil.current = e.pointerType !== "mouse")}
        onPointerEnter={(e) => e.pointerType === "mouse" && abrir()}
        onPointerLeave={(e) => e.pointerType === "mouse" && cerrarLuego()}
        onFocus={abrir}
        onBlur={cerrarLuego}
        onClick={alHacerClic}
        onKeyDown={alTeclear}
      >
        <div className="libro">
          <div className="contratapa" aria-hidden="true" />
          {/* Página fija de la derecha: lo último que se ve antes de entrar */}
          <div className="pagina pagina-final">
            <p className="pagina-marca">Excéntrico</p>
            <span className="pagina-arco" aria-hidden="true"><span className="logo-e pagina-logo" /></span>
            <p className="pagina-lema">
              Sé audaz.<br />Sé diferente.<br /><em>Sé Excéntrico.</em>
            </p>
          </div>

          {/* Hojas que pasan al entrar (la primera es el índice) */}
          <div className="hoja hoja-3">
            <div className="cara frente">
              <p className="pagina-titulo">Licores</p>
              <p className="pagina-lista">Vinos · Champagne · Whisky<br />Ron · Tequila · Mezcal · Cognac</p>
            </div>
            <div className="cara dorso"><span className="pagina-ornamento" /></div>
          </div>
          <div className="hoja hoja-2">
            <div className="cara frente">
              <p className="pagina-titulo">Cócteles</p>
              <p className="pagina-lista">De la casa · Insignia · De autor<br />Clásicos · Mocktails</p>
            </div>
            <div className="cara dorso"><span className="pagina-ornamento" /></div>
          </div>
          <div className="hoja hoja-1">
            <div className="cara frente indice">
              <p className="pagina-encabezado">La carta</p>
              <ol>
                {PARTES.map((p) => (
                  <li key={p.id} data-parte={p.id}><span>{p.nombre}</span><small>{p.detalle}</small></li>
                ))}
              </ol>
              <p className="pagina-pie">Elige una parte</p>
            </div>
            <div className="cara dorso"><span className="pagina-ornamento" /></div>
          </div>

          {/* Tapa */}
          <div className="tapa">
            <div className="cara frente tapa-frente">
              <span className="tapa-filete" aria-hidden="true" />
              <span className="tapa-arco" aria-hidden="true" />
              <span className="logo-e tapa-logo" aria-hidden="true" />
              <p className="tapa-nombre">Excéntrico</p>
              <p className="tapa-sub">Rooftop · Est. 2025</p>
              <p className="tapa-carta">La carta</p>
            </div>
            <div className="cara dorso tapa-dorso">
              <span className="tapa-filete" aria-hidden="true" />
              <span className="logo-e tapa-dorso-logo" aria-hidden="true" />
              <p className="tapa-dorso-texto">Bienvenidos</p>
            </div>
          </div>
        </div>
      </div>
      <p className="libro-pista" aria-live="polite">
        {estado === "cerrado"
          ? esTactil ? "Toca la carta para abrirla" : "Pasa el cursor sobre la carta para abrirla"
          : estado === "abierto"
            ? esTactil ? "Toca una parte del índice para entrar" : "Haz clic en una parte del índice para entrar"
            : " "}
      </p>
      {/* Atajo sin animación a cada parte de la carta */}
      <nav className="libro-atajos" aria-label="Ir directo a una parte de la carta">
        <span className="libro-atajos-titulo">O ve directo a</span>
        <div className="libro-atajos-lista">
          {PARTES.map((p) => (
            <Link key={p.id} to={"/carta#" + p.id}>{p.nombre}</Link>
          ))}
        </div>
      </nav>
      {estado === "entrando" && createPortal(<div className="velo-entrada" aria-hidden="true" />, document.body)}
    </div>
  );
}
