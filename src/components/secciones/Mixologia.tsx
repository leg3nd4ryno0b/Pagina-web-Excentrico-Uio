import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { useInView, useReducedMotion } from "motion/react";

// Mixología: cada cóctel se prepara en video (vaso vacío → se sirve → hielo y decoración).
// - Videos del cliente a su velocidad original (24 frames/s), en public/video/cocteles/servir-<id>.mp4.
//   Codificados con fotogramas clave cada 4 frames para poder retroceder sin saltos.
// - Control con el desplazamiento, con la sección encajada en pantalla:
//   abajo → el cóctel se prepara solo (video hacia adelante); arriba → retrocede solo hasta el vaso vacío.
//   Con el vaso servido, abajo sigue a la siguiente sección; con el vaso vacío, arriba vuelve a la anterior.
// - Al volver a aparecer en pantalla, empieza otra vez desde el vaso vacío.
// - Menú: lista (escritorio) o nombre y puntos (teléfono), flechas, teclas ← → y deslizar a los lados.
//   Elegir otro cóctel lo prepara solo.
// - Fondo: el mismo video ampliado y desenfocado llena la sección.
// Con "reducir movimiento": sin reproducción; se ve el cóctel servido.

type Coctel = { id: string; nombre: string; tipo: string; descripcion: string };

const COCTELES: Coctel[] = [
  { id: "bloody", nombre: "Bloody Mary", tipo: "Cóctel", descripcion: "Con ishpingo, jamón serrano y tomate cherry." },
  { id: "colmena", nombre: "Flor de Colmena", tipo: "Mocktail", descripcion: "Decorado con panal real." },
  { id: "raices", nombre: "Raíces del Valle", tipo: "Mocktail", descripcion: "Pulpa de ovo, agua de kéfir y soda de toronja." },
];

const src = (id: string, ext: string) => `/video/cocteles/servir-${id}.${ext}`;

export default function Mixologia() {
  const reducido = useReducedMotion();
  const seccion = useRef<HTMLElement>(null);
  const enVista = useInView(seccion, { amount: 0.3 });
  const video = useRef<HTMLVideoElement>(null);
  const fondo = useRef<HTMLVideoElement>(null);
  const linea = useRef<HTMLSpanElement>(null);
  const [activo, setActivo] = useState(0);
  const [estado, setEstado] = useState<"vacio" | "moviendo" | "servido">("vacio");
  const sentido = useRef<0 | 1 | -1>(0);
  const raf = useRef(0);
  const c = COCTELES[activo];

  const fin = (v: HTMLVideoElement) => v.duration - 0.05;

  // Adelante: reproducción nativa (la más fluida).
  const adelante = useCallback(() => {
    const v = video.current;
    if (!v || reducido) return;
    cancelAnimationFrame(raf.current);
    sentido.current = 1;
    setEstado("moviendo");
    v.playbackRate = 1;
    v.play().catch(() => {});
    const f = fondo.current;
    if (f) {
      f.currentTime = v.currentTime;
      f.play().catch(() => {});
    }
  }, [reducido]);

  // Atrás: el video no se reproduce al revés; se retrocede cuadro a cuadro con el reloj de la pantalla.
  const atras = useCallback(() => {
    const v = video.current;
    if (!v || reducido) return;
    v.pause();
    fondo.current?.pause();
    sentido.current = -1;
    setEstado("moviendo");
    cancelAnimationFrame(raf.current);
    let antes = performance.now();
    let t = v.currentTime; // objetivo: baja en tiempo real aunque el navegador tarde en buscar algún cuadro
    const paso = (ahora: number) => {
      t = Math.max(0, t - (ahora - antes) / 1000);
      antes = ahora;
      if (!v.seeking) {
        v.currentTime = t;
        if (fondo.current) fondo.current.currentTime = t;
      }
      if (t <= 0) {
        sentido.current = 0;
        setEstado("vacio");
        return;
      }
      raf.current = requestAnimationFrame(paso);
    };
    raf.current = requestAnimationFrame(paso);
  }, [reducido]);

  const vaciar = useCallback(() => {
    cancelAnimationFrame(raf.current);
    sentido.current = 0;
    const v = video.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
    if (fondo.current) {
      fondo.current.pause();
      fondo.current.currentTime = 0;
    }
    setEstado("vacio");
  }, []);

  // Fin del video: queda servido.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const alTerminar = () => {
      sentido.current = 0;
      setEstado("servido");
      fondo.current?.pause();
    };
    v.addEventListener("ended", alTerminar);
    if (reducido) {
      const servido = () => (v.currentTime = fin(v));
      if (v.readyState >= 1) servido();
      else v.addEventListener("loadedmetadata", servido, { once: true });
    }
    return () => v.removeEventListener("ended", alTerminar);
  }, [activo, reducido]);

  // Al salir de pantalla vuelve al vaso vacío.
  useEffect(() => {
    if (!enVista && !reducido) vaciar();
  }, [enVista, reducido, vaciar]);

  // Línea de avance (sin re-renderizar).
  useEffect(() => {
    let id = 0;
    const tic = () => {
      const v = video.current;
      if (v?.duration && linea.current) linea.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      id = requestAnimationFrame(tic);
    };
    id = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(id);
  }, []);

  // Cambiar de cóctel: el nuevo se prepara solo.
  const prepararAlCargar = useRef(false);
  const elegir = (i: number) => {
    prepararAlCargar.current = true;
    setActivo((i + COCTELES.length) % COCTELES.length);
    setEstado("vacio");
  };
  useEffect(() => {
    if (!prepararAlCargar.current) return;
    prepararAlCargar.current = false;
    adelante();
  }, [activo, adelante]);

  // Desplazamiento con la sección encajada: abajo prepara, arriba deshace.
  useEffect(() => {
    if (reducido) return;
    const encajada = () => {
      const r = seccion.current?.getBoundingClientRect();
      return !!r && Math.abs(r.top) < 4;
    };
    // Solo un gesto se usa para iniciar (o invertir) la animación; el siguiente ya mueve la página,
    // aunque el video siga solo. Se ignoran los eventos del mismo gesto durante GESTO_MS.
    let hasta = 0;
    const GESTO_MS = 650;
    const usar = (dir: 1 | -1) => {
      const v = video.current;
      if (performance.now() < hasta) return true;
      if (!v || !encajada() || !v.duration) return false;
      if (sentido.current === dir) return false;
      if (dir === 1 && v.currentTime < fin(v)) {
        adelante();
        hasta = performance.now() + GESTO_MS;
        return true;
      }
      if (dir === -1 && v.currentTime > 0.05) {
        atras();
        hasta = performance.now() + GESTO_MS;
        return true;
      }
      return false;
    };
    const rueda = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (usar(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
    };
    let y0 = 0;
    const inicio = (e: globalThis.TouchEvent) => (y0 = e.touches[0].clientY);
    const mover = (e: globalThis.TouchEvent) => {
      const dy = y0 - e.touches[0].clientY;
      if (Math.abs(dy) < 12) return;
      if (usar(dy > 0 ? 1 : -1)) e.preventDefault();
    };
    const tecla = (e: KeyboardEvent) => {
      if (!encajada() || (e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") return elegirRef.current(1);
      if (e.key === "ArrowLeft") return elegirRef.current(-1);
      const abajo = ["ArrowDown", "PageDown", " "].includes(e.key);
      const arriba = ["ArrowUp", "PageUp"].includes(e.key);
      if ((abajo || arriba) && usar(abajo ? 1 : -1)) e.preventDefault();
    };
    window.addEventListener("wheel", rueda, { passive: false });
    window.addEventListener("touchstart", inicio, { passive: true });
    window.addEventListener("touchmove", mover, { passive: false });
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("wheel", rueda);
      window.removeEventListener("touchstart", inicio);
      window.removeEventListener("touchmove", mover);
      window.removeEventListener("keydown", tecla);
      cancelAnimationFrame(raf.current);
    };
  }, [reducido, adelante, atras]);

  const elegirRef = useRef<(d: number) => void>(() => {});
  elegirRef.current = (d: number) => elegir(activo + d);

  // Deslizar el dedo a los lados cambia de cóctel.
  const p0 = useRef<{ x: number; y: number } | null>(null);
  const tocar = (e: TouchEvent) => (p0.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const soltar = (e: TouchEvent) => {
    const p = p0.current;
    p0.current = null;
    if (!p) return;
    const dx = e.changedTouches[0].clientX - p.x;
    const dy = e.changedTouches[0].clientY - p.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) elegir(activo + (dx < 0 ? 1 : -1));
  };

  return (
    <section className="mix-cine" id="mixologia" ref={seccion} aria-labelledby="mix-titulo" onTouchStart={tocar} onTouchEnd={soltar}>
      <video ref={fondo} key={"f" + c.id} className="mix-cine-fondo" muted playsInline preload="auto" poster={src(c.id, "jpg")} aria-hidden="true">
        <source src={src(c.id, "mp4")} type="video/mp4" />
      </video>
      <div className="mix-cine-velo" aria-hidden="true" />

      <div className="mix-cine-escena">
        <video
          ref={video}
          key={c.id}
          className="mix-cine-vaso"
          muted
          playsInline
          preload="auto"
          poster={reducido ? src(c.id, "jpg") : undefined}
          aria-label={`${c.nombre} ${estado === "servido" ? "servido" : "preparándose"} sobre la barra`}
        >
          <source src={src(c.id, "mp4")} type="video/mp4" />
        </video>
        <p className={"mix-cine-pista" + (estado === "vacio" && !reducido ? "" : " oculta")}>Desliza para servir</p>
      </div>

      <div className="mix-cine-texto">
        <h2 id="mix-titulo">Mixología con plantas amazónicas</h2>
        <p className="mix-cine-lead">Ingredientes amazónicos y fermentados naturales, sin desperdicio.</p>
        <ul className="mix-cine-menu" aria-label="Elige un cóctel">
          {COCTELES.map((x, i) => (
            <li key={x.id} className={i === activo ? "activo" : ""}>
              <button type="button" aria-pressed={i === activo} onClick={() => elegir(i)}>
                <span className="mix-cine-nombre">
                  {x.nombre} <em>{x.tipo}</em>
                </span>
                <span className="mix-cine-desc">{x.descripcion}</span>
                <span className="mix-cine-linea" aria-hidden="true">
                  {i === activo && <span ref={linea} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {/* Teléfono: solo el nombre del cóctel y puntos */}
        <p className="mix-cine-movil" aria-hidden="true" key={"m" + c.id}>
          {c.nombre} <em>{c.tipo}</em>
        </p>
        <div className="mix-cine-flechas">
          <button type="button" aria-label="Cóctel anterior" onClick={() => elegir(activo - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <span className="mix-cine-puntos" aria-hidden="true">
            {COCTELES.map((x, i) => (
              <span key={x.id} className={i === activo ? "activo" : ""} />
            ))}
          </span>
          <button type="button" aria-label="Cóctel siguiente" onClick={() => elegir(activo + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
