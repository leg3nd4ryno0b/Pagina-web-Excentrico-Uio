import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { bienvenida, carta, formatoPrecio, type Grupo, type Item, type Seccion } from "@/data/carta";

const todasLasSecciones = carta.flatMap((g) => g.secciones.map((s) => ({ id: s.id, titulo: s.titulo, grupo: g.id })));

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

  // Al bajar: la barra se reduce (en el móvil se oculta la fila del logo) y aparece "↑ Arriba" tras 2 pantallas.
  useEffect(() => {
    const alDesplazar = () => {
      setCompacta(window.scrollY > 60);
      setMostrarArriba(window.scrollY > window.innerHeight * 2);
    };
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  // La altura real de la barra fija define dónde se detiene cada sección al saltar a ella (scroll-margin-top).
  useEffect(() => {
    const el = barra.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--alto-barra", el.offsetHeight + "px"));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sección visible: marca su botón, lo centra en la fila y revela la sección (una vez).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("visible");
          setSeccionActiva(e.target.id);
        }),
      { rootMargin: "-25% 0px -60% 0px" },
    );
    document.querySelectorAll(".menu-seccion").forEach((el) => io.observe(el));
    // Las que ya están a la vista al llegar se muestran enseguida.
    document.querySelectorAll(".menu-seccion").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("visible");
    });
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

  useEffect(() => {
    document.title = "La carta · Excéntrico UIO, Quito";
    const destino = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (destino) destino.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setActivo(e.target.id)),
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
                  <a href={"#" + g.id} aria-current={activo === g.id}>{g.franja}</a>
                </li>
              ))}
            </ul>
          </nav>
          {mesaValida && <span className="menu-mesa">Mesa {mesaValida}</span>}
        </div>
        <nav aria-label="Secciones de esta parte">
          <ul className="menu-chips" ref={chips}>
            {todasLasSecciones
              .filter((s) => s.grupo === activo)
              .map((s) => (
                <li key={s.id}>
                  <a href={"#" + s.id} aria-current={seccionActiva === s.id}>{s.titulo}</a>
                </li>
              ))}
          </ul>
        </nav>
      </header>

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
        </section>

        {carta.map((g) => (
          <GrupoCarta key={g.id} grupo={g} />
        ))}

        <p className="menu-fin">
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
