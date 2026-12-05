import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

// Libro de la carta hecho a medida con la estética de Excéntrico (tapa negra mate con el logo y filetes dorados).
// - Al pasar el mouse (o al primer toque en el teléfono) la tapa se abre y el índice aparece escrito en la página.
// - Solo un clic en el libro abierto entra a la carta: pasan las hojas una por una, el libro se acerca y se entra.

type Estado = "cerrado" | "abierto" | "entrando";

const DURACION_ENTRADA = 4300; // ms: hojas (≈2.9 s) + acercamiento y velo (≈1.4 s)

export default function LibroCarta() {
  const navigate = useNavigate();
  const [estado, setEstado] = useState<Estado>("cerrado");
  const cierre = useRef<number | undefined>(undefined);
  const tactil = useRef(false);

  useEffect(() => () => window.clearTimeout(cierre.current), []);

  const abrir = () => {
    window.clearTimeout(cierre.current);
    setEstado((e) => (e === "cerrado" ? "abierto" : e));
  };
  const cerrarLuego = () => {
    window.clearTimeout(cierre.current);
    cierre.current = window.setTimeout(() => setEstado((e) => (e === "abierto" ? "cerrado" : e)), 900);
  };

  function entrar() {
    if (estado === "entrando") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate("/carta");
      return;
    }
    setEstado("entrando");
    window.setTimeout(() => navigate("/carta"), DURACION_ENTRADA);
  }

  function alHacerClic() {
    // En el teléfono el primer toque abre el libro y el segundo entra.
    if (estado === "cerrado") abrir();
    else entrar();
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
                <li><span>Cocina</span><small>Entradas · Platos fuertes · Postres</small></li>
                <li><span>Cócteles</span><small>De la casa · De autor · Mocktails</small></li>
                <li><span>Licores</span><small>Vinos · Whisky · Tequila · Cerveza</small></li>
              </ol>
              <p className="pagina-pie">Toca para entrar</p>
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
        {estado === "cerrado" ? "Pasa el mouse o toca la carta para abrirla" : estado === "abierto" ? "Haz clic en la carta para entrar" : " "}
      </p>
      {estado === "entrando" && createPortal(<div className="velo-entrada" aria-hidden="true" />, document.body)}
    </div>
  );
}
