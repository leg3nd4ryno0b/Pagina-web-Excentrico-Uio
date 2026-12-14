import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { bienvenida, carta, formatoPrecio, notaPrecios, type Grupo, type Item, type Seccion } from "@/data/carta";
import { pendiente, restaurante } from "@/data/restaurante";

// Moneda e impuestos, una sola línea. Mientras falte confirmar los impuestos (pendiente en carta.ts),
// no se muestra nada sobre ellos: el público no debe ver textos internos [completar].
function NotaPrecios({ className }: { className: string }) {
  return (
    <p className={className}>
      {notaPrecios.moneda}
      {!pendiente(notaPrecios.impuestos) && " " + notaPrecios.impuestos}
    </p>
  );
}

const todasLasSecciones = carta.flatMap((g) => g.secciones.map((s) => ({ id: s.id, titulo: s.titulo, grupo: g.id })));
const estaAlFinal = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

// Carta digital que abre el QR de cada mesa (/carta?mesa=12), con la estética de Excéntrico:
// noche, dorado y vino; nombres en mayúsculas espaciadas y una franja de color por cada parte.
export default function Carta() {
  const [params] = useSearchParams();
  const mesa = params.get("mesa");
  const mesaValida = mesa && /^\d{1,3}$/.test(mesa) ? mesa : null;
  const [activo, setActivo] = useState(carta[0].id);
  const [seccionActiva, setSeccionActiva] = useState(todasLasSecciones[0].id);
  const chips = useRef<HTMLUListElement>(null);
  const barra = useRef<HTMLElement>(null);
  const [compacta, setCompacta] = useState(false);
  const [mostrarArriba, setMostrarArriba] = useState(false);
  // Tras tocar una pestaña o un botón, el resaltado queda fijo en lo tocado hasta que la página se detiene;
  // si no, durante el desplazamiento se iluminaban la sección anterior y las que se iban pasando.
  const fijado = useRef(false);
  const soltar = useRef<number | undefined>(undefined);
  const fijarDuranteElSalto = () => {
    fijado.current = true;
    clearTimeout(soltar.current);
    soltar.current = window.setTimeout(() => (fijado.current = false), 1000); // por si la página no se mueve
  };
  const elegirParte = (g: Grupo) => {
    fijarDuranteElSalto();
    setActivo(g.id);
    setSeccionActiva(g.secciones[0].id);
  };
  const elegirSeccion = (id: string, grupo: string) => {
    fijarDuranteElSalto();
    setActivo(grupo);
    setSeccionActiva(id);
  };

  // Al bajar: la barra se reduce (en el móvil se oculta la fila del logo) y aparece "↑ Arriba" tras 2 pantallas.
  useEffect(() => {
    const alDesplazar = () => {
      setCompacta(window.scrollY > 60);
      setMostrarArriba(window.scrollY > window.innerHeight * 2);
      if (fijado.current) {
        // Se suelta 150 ms después del último movimiento, cuando el salto terminó.
        clearTimeout(soltar.current);
        soltar.current = window.setTimeout(() => (fijado.current = false), 150);
        return;
      }
      // Al final de la página, la última sección queda activa aunque no llegue a la franja de arriba.
      if (estaAlFinal()) {
        const ultimoGrupo = carta[carta.length - 1];
        setActivo(ultimoGrupo.id);
        setSeccionActiva(ultimoGrupo.secciones[ultimoGrupo.secciones.length - 1].id);
      }
    };
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  // La altura real de la barra fija define dónde se detiene cada sección al saltar a ella. Reemplaza el
  // scroll-padding-top de la página principal (sitio.css), que dejaba unos 70 px de más bajo la barra.
  useEffect(() => {
    const el = barra.current;
    if (!el) return;
    const html = document.documentElement;
    const medir = () => {
      html.style.setProperty("--alto-barra", el.offsetHeight + "px");
      html.style.scrollPaddingTop = el.offsetHeight + "px";
      ajustarEspacioFinal(el.offsetHeight);
    };
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    // También cuando cambia el alto de la carta (por ejemplo, al cargar la tipografía).
    const contenido = document.getElementById("menu-contenido");
    if (contenido) ro.observe(contenido);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
      html.style.scrollPaddingTop = "";
    };
  }, []);

  // Espacio al final para que la última sección (Cerveza) también pueda subir hasta la barra al tocarla.
  const fin = useRef<HTMLParagraphElement>(null);
  const espacioExtra = useRef(0);
  const ajustarEspacioFinal = (altoBarra: number) => {
    const f = fin.current;
    const ultima = document.getElementById(todasLasSecciones[todasLasSecciones.length - 1].id);
    if (!f || !ultima) return;
    // Posición con offsetTop: no la altera la animación de entrada (scale 0.98), como sí pasa con getBoundingClientRect.
    let arriba = 0;
    for (let n: HTMLElement | null = ultima; n; n = n.offsetParent as HTMLElement | null) arriba += n.offsetTop;
    // Se descuenta el espacio ya añadido, sin quitarlo (quitarlo un instante movería la página si se está al final).
    const desdeUltimaHastaElFinal = document.documentElement.scrollHeight - espacioExtra.current - arriba;
    const falta = Math.max(0, Math.ceil(window.innerHeight - altoBarra - 12 - desdeUltimaHastaElFinal));
    if (falta === espacioExtra.current) return;
    espacioExtra.current = falta;
    f.style.paddingBottom = falta ? `calc(96px + ${falta}px)` : "";
  };

  // Revela cada sección (una vez) en cuanto asoma por abajo. Va aparte de la sección activa:
  // la última (Cerveza) nunca sube hasta la franja de arriba y se quedaba invisible.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll(".menu-seccion").forEach((el) => io.observe(el));
    // Las que ya están a la vista al llegar se muestran enseguida.
    document.querySelectorAll(".menu-seccion").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("visible");
    });
    return () => io.disconnect();
  }, []);

  // Sección activa: la que cruza la franja de arriba marca su botón y lo centra en la fila.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && !fijado.current && !estaAlFinal() && setSeccionActiva(e.target.id)),
      { rootMargin: "-25% 0px -60% 0px" },
    );
    document.querySelectorAll(".menu-seccion").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Centra el botón activo moviendo solo la fila (scrollIntoView cancelaba el desplazamiento suave en el móvil).
  useEffect(() => {
    const fila = chips.current;
    const boton = fila?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!fila || !boton) return;
    const f = fila.getBoundingClientRect();
    const b = boton.getBoundingClientRect();
    fila.scrollTo({ left: fila.scrollLeft + (b.left - f.left) - (f.width - b.width) / 2, behavior: "smooth" });
  }, [seccionActiva]);

  // Al llegar a la carta: posición inmediata (antes de pintarse) y sin la animación de html { scroll-behavior: smooth }.
  // Antes se veía la carta abajo (con la posición que traía el inicio) y subía rápido hasta arriba.
  useLayoutEffect(() => {
    document.title = "La carta · Excéntrico UIO, Quito";
    const destino = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (!destino) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    // Llegada a una parte (/carta#cocteles, desde el libro del inicio): el título queda justo bajo la barra.
    // Se repite cuando carga la tipografía, porque cambia el alto de lo que hay encima.
    const irAlDestino = () => {
      let arriba = 0;
      for (let n: HTMLElement | null = destino; n; n = n.offsetParent as HTMLElement | null) arriba += n.offsetTop;
      window.scrollTo({ top: arriba - (barra.current?.offsetHeight ?? 0) - 12, left: 0, behavior: "instant" });
    };
    irAlDestino();
    requestAnimationFrame(irAlDestino);
    document.fonts?.ready.then(irAlDestino);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && !fijado.current && setActivo(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    carta.forEach((g) => {
      const el = document.getElementById(g.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="menu-papel">
      <a className="skip-link" href="#menu-contenido">Saltar a la carta</a>
      <header className={"menu-barra" + (compacta ? " compacta" : "")} ref={barra}>
        <div className="menu-barra-fila">
          {/* La misma marca que la cabecera del inicio (clases .brand de sitio.css), para que ambas barras coincidan */}
          <Link className="brand menu-marca" to="/" aria-label="Volver al inicio de Excéntrico">
            <span className="logo-e brand-logo" aria-hidden="true" />
            <span className="brand-texto">
              <span className="brand-word">Excéntrico</span>
              <span className="brand-sub">Rooftop · Est. 2025</span>
            </span>
          </Link>
          {/* En escritorio las partes van a la derecha, como los enlaces del inicio; en el teléfono bajan a su propia fila */}
          <nav className="menu-partes" aria-label="Partes de la carta">
            <ul className="menu-indice">
              {carta.map((g) => (
                <li key={g.id}>
                  <a href={"#" + g.id} aria-current={activo === g.id} onClick={() => elegirParte(g)}>{g.franja}</a>
                </li>
              ))}
            </ul>
          </nav>
          {mesaValida && <span className="menu-mesa">Mesa {mesaValida}</span>}
          {/* Botón visible para volver al inicio (el logo también vuelve, pero no parece un botón) */}
          <Link className="btn btn-ghost btn-sm menu-volver" to="/" aria-label="Volver al inicio">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            <span className="menu-volver-largo">Volver al inicio</span>
            <span className="menu-volver-corto">Inicio</span>
          </Link>
        </div>
        <nav aria-label="Secciones de esta parte">
          <ul className="menu-chips" ref={chips}>
            {todasLasSecciones
              .filter((s) => s.grupo === activo)
              .map((s) => (
                <li key={s.id}>
                  <a href={"#" + s.id} aria-current={seccionActiva === s.id} onClick={() => elegirSeccion(s.id, s.grupo)}>{s.titulo}</a>
                </li>
              ))}
          </ul>
        </nav>
      </header>

      {/* Las descripciones en inglés se ven siempre (no hay botón para ocultarlas) */}
      <main id="menu-contenido" className="menu-entrada">
        <section className="menu-portada" aria-label="Bienvenida">
          <span className="logo-e menu-portada-logo" aria-hidden="true" />
          <p className="menu-portada-nombre">Excéntrico</p>
          <p className="menu-portada-sub">Rooftop</p>
          <h1>Bienvenidos a Excéntrico</h1>
          {bienvenida.es.map((t) => (
            <p key={t} className="menu-portada-texto">{t}</p>
          ))}
          <p className="menu-portada-lema">{bienvenida.lema}</p>
          <NotaPrecios className="menu-nota-precios" />
        </section>

        {carta.map((g) => (
          <GrupoCarta key={g.id} grupo={g} />
        ))}

        <NotaPrecios className="menu-nota-precios menu-nota-final" />
        <p className="menu-fin" ref={fin}>
          <Link className="link-draw" to="/#reservar">Reservar otra visita</Link>
          <Link className="link-draw" to="/">Volver al inicio</Link>
        </p>
      </main>
      <button
        type="button"
        className={"menu-arriba" + (mostrarArriba ? " visible" : "")}
        aria-label="Volver arriba"
        tabIndex={mostrarArriba ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑
      </button>
      {/* La misma barra del inicio en el teléfono: quien ya eligió puede reservar o llamar sin volver */}
      <nav className="action-bar" aria-label="Acciones rápidas">
        <Link to="/#reservar">Reservar</Link>
        <Link to="/">Inicio</Link>
        <Link to="/#visita">Llegar</Link>
        <a href={restaurante.contacto.telefono_enlace}>Llamar</a>
      </nav>
    </div>
  );
}

function GrupoCarta({ grupo }: { grupo: Grupo }) {
  return (
    <section id={grupo.id} className={`menu-grupo franja-${grupo.color}`} aria-label={grupo.franja}>
      <div className="menu-hoja">
        {grupo.secciones.map((sec) => (
          <SeccionCarta key={sec.id} id={sec.id} seccion={sec} cocina={grupo.estilo === "cocina"} />
        ))}
      </div>
      <div className="menu-franja" aria-hidden="true">
        <span>{grupo.franja}</span>
      </div>
    </section>
  );
}

function SeccionCarta({ id, seccion, cocina }: { id: string; seccion: Seccion; cocina: boolean }) {
  return (
    <div id={id} className={"menu-seccion" + (cocina ? " es-cocina" : "")}>
      <div className="menu-seccion-cabeza">
        <h2>{seccion.titulo}</h2>
        {seccion.copaYBotella && (
          <span className="menu-columnas" aria-hidden="true">
            <span>Copa</span>
            <span>Botella</span>
          </span>
        )}
      </div>
      {seccion.bloques.map((b, i) => (
        <div key={i} className="menu-bloque">
          {b.subtitulo && <p className="menu-subtitulo">{b.subtitulo}</p>}
          <ul>
            {b.items.map((it) => (cocina ? <Plato key={it.nombre} item={it} /> : <Bebida key={it.nombre} item={it} doble={seccion.copaYBotella} />))}
          </ul>
        </div>
      ))}
      {seccion.extra && <p className="menu-extra">{seccion.extra}</p>}
    </div>
  );
}

function Plato({ item }: { item: Item }) {
  return (
    <li className="menu-plato">
      <h3>{item.nombre}</h3>
      {item.descripcion && <p className="menu-desc">{item.descripcion}</p>}
      {item.nota && <p className="menu-desc">{item.nota}</p>}
      {item.descripcionEn && <p className="menu-desc-en" lang="en">{item.descripcionEn}</p>}
      {item.precio != null && <p className="menu-precio">{formatoPrecio(item.precio)}</p>}
    </li>
  );
}

function Bebida({ item, doble }: { item: Item; doble?: boolean }) {
  return (
    <li className={"menu-bebida" + (doble ? " doble" : "")}>
      <h3>{item.nombre}</h3>
      {doble ? (
        <>
          <span className="menu-precio" aria-label={item.precio != null ? `Copa ${formatoPrecio(item.precio)}` : "Sin copa"}>
            {item.precio != null ? formatoPrecio(item.precio) : ""}
          </span>
          <span className="menu-precio" aria-label={item.botella != null ? `Botella ${formatoPrecio(item.botella)}` : "Sin botella"}>
            {item.botella != null ? formatoPrecio(item.botella) : ""}
          </span>
        </>
      ) : (
        <span className="menu-precio">{item.precio != null ? formatoPrecio(item.precio) : ""}</span>
      )}
      {item.descripcion && <p className="menu-desc">{item.descripcion}</p>}
    </li>
  );
}
