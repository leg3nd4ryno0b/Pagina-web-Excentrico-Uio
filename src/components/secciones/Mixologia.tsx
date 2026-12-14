import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { useInView, useReducedMotion } from "motion/react";

// Mixología: cada cóctel se prepara en video (vaso vacío → se sirve → hielo y decoración).
// - Videos del cliente a su velocidad original (24 frames/s), en public/video/cocteles/servir-<id>.mp4.
//   Codificados con fotogramas clave cada 4 frames para poder retroceder sin saltos.
// - Se prepara solo al entrar la sección en pantalla (pedido del 2026-12-13: antes había que hacer un gesto
//   o tocar las flechas). No intercepta la rueda ni el dedo, así el desplazamiento de la página no se traba.
// - Al volver a aparecer en pantalla, empieza otra vez desde el vaso vacío.
// - Menú: lista (escritorio) o nombre y puntos (teléfono), flechas, teclas ← → y deslizar a los lados.
//   Elegir otro cóctel lo prepara solo.
// - Fondo: la imagen del cóctel servido, ampliada y desenfocada, llena la sección (imagen fija: más liviana).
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
    // Silenciado como propiedad y como atributo: algunos navegadores (Safari, iPhone) solo dejan reproducir solos
    // los videos con el atributo "muted", y React no lo escribe en el HTML.
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    // Si el navegador no deja reproducir solo (o la reproducción no arranca), el cóctel se prepara igual:
    // se avanza el video cuadro a cuadro moviendo su posición, algo que ningún navegador bloquea.
    // (El video tiene un fotograma clave cada 4 cuadros, así que avanzar así se ve fluido.)
    const manual = () => {
      if (sentido.current !== 1) return;
      v.pause();
      cancelAnimationFrame(raf.current);
      let antes = performance.now();
      let t = v.currentTime;
      const paso = (ahora: number) => {
        if (sentido.current !== 1) return;
        t = Math.min(fin(v) || 0, t + (ahora - antes) / 1000);
        antes = ahora;
        if (!v.seeking) v.currentTime = t;
        if (v.duration && t >= fin(v)) {
          sentido.current = 0;
          setEstado("servido");
          return;
        }
        raf.current = requestAnimationFrame(paso);
      };
      raf.current = requestAnimationFrame(paso);
    };
    const inicio = v.currentTime;
    v.play().catch((error: unknown) => {
      console.warn("Mixología: el navegador bloqueó la reproducción automática; se avanza cuadro a cuadro.", error);
      manual();
    });
    // Algunos navegadores no rechazan la reproducción pero tampoco la inician: si en 0,7 s no avanzó, se avanza a mano.
    window.setTimeout(() => {
      if (sentido.current === 1 && (v.paused || v.currentTime <= inicio + 0.05)) manual();
    }, 700);
  }, [reducido]);

  const vaciar = useCallback(() => {
    cancelAnimationFrame(raf.current);
    sentido.current = 0;
    const v = video.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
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

  // Línea de avance (sin re-renderizar), solo mientras la sección está en pantalla.
  useEffect(() => {
    if (!enVista) return;
    let id = 0;
    const tic = () => {
      const v = video.current;
      if (v?.duration && linea.current) linea.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      id = requestAnimationFrame(tic);
    };
    id = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(id);
  }, [enVista]);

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

  // Al entrar en pantalla el cóctel se prepara solo (sin gestos ni flechas). Al salir vuelve al vaso vacío
  // (efecto de arriba). No se intercepta la rueda ni el dedo: el desplazamiento de la página queda libre.
  const entrada = useInView(seccion, { amount: 0.55 });
  useEffect(() => {
    if (!entrada || reducido) return;
    const v = video.current;
    if (!v || sentido.current === 1 || (v.duration && v.currentTime >= fin(v))) return;
    const id = window.setTimeout(adelante, 250);
    return () => window.clearTimeout(id);
  }, [entrada, reducido, adelante, activo]);

  // Teclado con la sección en pantalla: ← → cambian de cóctel.
  useEffect(() => {
    if (!entrada) return;
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") elegirRef.current(1);
      if (e.key === "ArrowLeft") elegirRef.current(-1);
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("keydown", tecla);
      cancelAnimationFrame(raf.current);
    };
  }, [entrada]);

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
      {/* Fondo: la imagen del cóctel servido, ampliada y desenfocada. Antes era el mismo video reproduciéndose
          a la vez que el principal: decodificar dos videos trababa el desplazamiento al llegar a la sección. */}
      <img key={"f" + c.id} className="mix-cine-fondo" src={src(c.id, "jpg")} alt="" aria-hidden="true" width={720} height={1280} />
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
