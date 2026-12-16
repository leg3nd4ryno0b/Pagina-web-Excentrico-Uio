// "Scroll media expansion hero" de 21st (arunachalam), adaptado a Excéntrico:
// - Vite en lugar de Next.js: <img> en lugar de next/image, "motion/react" en lugar de framer-motion.
// - Colores, tipografía y forma de arco del local en lugar del estilo original.
// - El scroll queda "atrapado" hasta que la foto se expande, igual que el original, pero sin romper:
//   los enlaces del menú (#reservar...), el teclado y la preferencia de movimiento reducido.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { srcSetDe } from "@/components/Foto";

type Props = {
  mediaSrc: string;
  mediaAlt: string;
  /** Tamaño real de las imágenes en píxeles (ancho, alto). */
  tamano?: [number, number];
  bgImageSrc: string;
  /** Palabras del título: la primera se va a la izquierda y la segunda a la derecha al expandir. */
  titulo: [string, string];
  /** Texto completo del título para lectores de pantalla y buscadores. */
  tituloCompleto: string;
  arriba?: string;
  pista?: string;
  /** Acciones visibles desde el primer segundo, bajo la pista; se desvanecen al expandir. */
  acciones?: ReactNode;
  children?: ReactNode;
};

const TECLAS_BAJAR = ["ArrowDown", "PageDown", " ", "Spacebar"];

export default function ScrollExpandMedia({
  mediaSrc,
  mediaAlt,
  tamano = [765, 1020],
  bgImageSrc,
  titulo,
  tituloCompleto,
  arriba,
  pista,
  acciones,
  children,
}: Props) {
  const reducido = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Empieza siempre cerrada, en el arco con el título; se abre al bajar.
  // Solo empieza abierta con movimiento reducido o si se llega directo a una sección (#reservar...).
  const empiezaAbierto = reducido || (typeof window !== "undefined" && window.location.hash.length > 1);

  const [progreso, setProgreso] = useState(empiezaAbierto ? 1 : 0);
  const [mostrarContenido, setMostrarContenido] = useState(empiezaAbierto);
  const [esMovil, setEsMovil] = useState(false);
  // Alto de la ventana, de la barra de arriba y de la barra de abajo (teléfono), y alto real de los textos bajo el arco:
  // con ellos el arco y sus textos se centran como un bloque y "Reservar mesa" nunca queda cortado.
  const [ventana, setVentana] = useState({ alto: 900, arriba: 68, abajo: 0 });
  const [altoPie, setAltoPie] = useState(150);
  // Se mide con un ResizeObserver puesto al montar el bloque de textos (ref con función: siempre encuentra el elemento).
  const observador = useRef<ResizeObserver | null>(null);
  const elPie = useRef<HTMLDivElement | null>(null);
  const pantalla = useRef<HTMLDivElement>(null);
  const pie = useCallback((el: HTMLDivElement | null) => {
    observador.current?.disconnect();
    elPie.current = el;
    if (!el) return;
    setAltoPie(el.offsetHeight);
    observador.current = new ResizeObserver(() => setAltoPie(el.offsetHeight));
    observador.current.observe(el);
  }, []);
  useEffect(() => () => observador.current?.disconnect(), []);
  // También al cambiar el tamaño de la ventana, sin esperar al observador (que en pestañas en segundo plano se retrasa).
  useLayoutEffect(() => {
    if (elPie.current) setAltoPie(elPie.current.offsetHeight);
  }, [ventana, esMovil]);
  const expandido = useRef(empiezaAbierto);
  const progresoRef = useRef(empiezaAbierto ? 1 : 0);
  const toqueY = useRef(0);
  const contenido = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // La rueda, el dedo y el teclado mueven un OBJETIVO; el progreso visible lo sigue con suavidad cuadro a cuadro.
    // Así la expansión no avanza a saltos y se siente pausada aunque la rueda vaya a golpes.
    // La portada solo se da por abierta (y la página puede bajar) cuando la animación llegó al final.
    const objetivo = { valor: progresoRef.current };
    let cuadro = 0;
    // Si la portada se abre con un gesto hacia abajo, al terminar baja sola a la pantalla siguiente
    // (la bienvenida): así no hace falta un segundo gesto. En el teléfono espera a que se suelte el dedo.
    let bajarAlAbrir = false;
    let bajarAlSoltar = false;
    let bajando = false;
    let yaBajo = false; // la bajada automática ocurre una sola vez por visita
    let cuadroBajada = 0;
    // Si el usuario sube durante la bajada, se cancela y manda él
    const cancelarBajada = () => {
      cancelAnimationFrame(cuadroBajada);
      bajando = false;
      document.documentElement.classList.remove("bajando");
    };
    // Bajada propia de 0,8 s con arranque y llegada suaves. Mientras dura, el encaje del navegador se pausa
    // (clase "bajando" en <html>) para que no recoloque la página a mitad de camino, y se ignora la rueda.
    const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const bajar = () => {
      const el = contenido.current;
      if (!el || bajando || yaBajo) return;
      yaBajo = true;
      const inicio = window.scrollY;
      const destino = el.getBoundingClientRect().top + window.scrollY;
      const t0 = performance.now();
      const DURACION = 800;
      bajando = true;
      document.documentElement.classList.add("bajando");
      const paso = (ahora: number) => {
        const t = Math.min(1, (ahora - t0) / DURACION);
        window.scrollTo(0, inicio + (destino - inicio) * suave(t));
        if (t < 1) cuadroBajada = requestAnimationFrame(paso);
        else {
          bajando = false;
          document.documentElement.classList.remove("bajando");
        }
      };
      cuadroBajada = requestAnimationFrame(paso);
    };

    const pintar = (p: number) => {
      progresoRef.current = p;
      setProgreso(p);
      // Abierta con un gesto hacia abajo: al 90 % ya se da por abierta y empieza a bajar a la bienvenida,
      // mientras la expansión termina; así no hay una pausa entre abrirse y bajar.
      if (p >= 0.9 && bajarAlAbrir && !expandido.current && objetivo.valor >= 1) {
        bajarAlAbrir = false;
        expandido.current = true;
        setMostrarContenido(true);
        if (toqueY.current) bajarAlSoltar = true;
        else bajar();
      }
      if (p >= 1) {
        expandido.current = true;
        setMostrarContenido(true);
      } else if (p < 0.75) {
        setMostrarContenido(false);
      }
    };
    const seguir = () => {
      const actual = progresoRef.current;
      const resto = objetivo.valor - actual;
      // Se acerca un 15 % de lo que falta por cuadro: sigue a la rueda de cerca, con llegada suave.
      const siguiente = Math.abs(resto) < 0.002 ? objetivo.valor : actual + resto * 0.15;
      pintar(siguiente);
      cuadro = siguiente === objetivo.valor ? 0 : requestAnimationFrame(seguir);
    };
    const aplicar = (valor: number) => {
      // Pasado el 95 % se completa sola: si no, quedaba "casi abierta" (se veía abierta pero no lo estaba)
      // y el gesto siguiente se perdía en cerrar ese último tramo en vez de bajar la página.
      if (valor >= 0.95 && valor > objetivo.valor) valor = 1;
      objetivo.valor = Math.min(Math.max(valor, 0), 1);
      if (!cuadro) cuadro = requestAnimationFrame(seguir);
    };
    // Con un enlace (#reservar) la portada se abre al instante para que la página pueda bajar.
    const abrirDelTodo = () => {
      cancelAnimationFrame(cuadro);
      cuadro = 0;
      objetivo.valor = 1;
      pintar(1);
    };

    const onWheel = (e: WheelEvent) => {
      if (bajando) {
        if (e.deltaY < 0) cancelarBajada();
        else e.preventDefault();
        return;
      }
      if (expandido.current && e.deltaY < 0 && window.scrollY <= 5) {
        expandido.current = false;
        e.preventDefault();
      } else if (!expandido.current) {
        e.preventDefault();
        // ≈ 4 vueltas de rueda para abrir.
        const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
        bajarAlAbrir = delta > 0;
        aplicar(objetivo.valor + delta * 0.0025);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      toqueY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (bajando) {
        if (toqueY.current && e.touches[0].clientY - toqueY.current > 10) cancelarBajada();
        else e.preventDefault();
        return;
      }
      if (!toqueY.current) return;
      const y = e.touches[0].clientY;
      const delta = toqueY.current - y;
      if (expandido.current && delta < -20 && window.scrollY <= 5) {
        expandido.current = false;
        e.preventDefault();
      } else if (!expandido.current) {
        e.preventDefault();
        bajarAlAbrir = delta > 0;
        aplicar(objetivo.valor + delta * (delta < 0 ? 0.006 : 0.0035));
        toqueY.current = y;
      }
    };
    const onTouchEnd = () => {
      toqueY.current = 0;
      if (bajarAlSoltar) {
        bajarAlSoltar = false;
        bajar();
      }
    };
    // Las escuchas que frenan el desplazamiento (no pasivas) solo están puestas cerca de la portada:
    // más abajo la rueda y el dedo desplazan la página sin esperar a JavaScript.
    let puestas = false;
    const poner = () => {
      if (puestas) return;
      puestas = true;
      // En captura: corren antes que el desplazamiento sereno, que respeta los gestos que la portada ya manejó
      window.addEventListener("wheel", onWheel, { passive: false, capture: true });
      window.addEventListener("touchstart", onTouchStart, { passive: false });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
    };
    const quitar = () => {
      if (!puestas) return;
      puestas = false;
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
    const revisar = () => (!expandido.current || bajando || window.scrollY < window.innerHeight * 2 ? poner() : quitar());
    const onScroll = () => {
      if (!expandido.current) window.scrollTo(0, 0);
      revisar();
    };
    // Teclado: flecha abajo, Av Pág o espacio expanden; Fin abre del todo.
    const onKey = (e: KeyboardEvent) => {
      if (expandido.current) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "End") abrirDelTodo();
      else if (TECLAS_BAJAR.includes(e.key)) {
        e.preventDefault();
        bajarAlAbrir = true;
        aplicar(objetivo.valor + 0.2);
      }
    };
    // Un enlace a otra sección (#reservar) abre la portada para que la página pueda bajar.
    const onClickAncla = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest('a[href*="#"]') : null;
      if (a && !expandido.current) abrirDelTodo();
    };

    revisar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClickAncla, true);
    return () => {
      cancelAnimationFrame(cuadro);
      cancelAnimationFrame(cuadroBajada);
      document.documentElement.classList.remove("bajando");
      quitar();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClickAncla, true);
    };
  }, []);

  useEffect(() => {
    const revisar = () => {
      setEsMovil(window.innerWidth < 768);
      const conBarra = window.innerWidth <= 860; // la barra fija de abajo (Reservar, Carta...) existe hasta 860 px
      // Alto real de la pantalla de la portada (100dvh): es la referencia del 50 % con que se centra el arco.
      setVentana({ alto: pantalla.current?.offsetHeight || window.innerHeight, arriba: conBarra ? 62 : 68, abajo: conBarra ? 56 : 0 });
    };
    revisar();
    window.addEventListener("resize", revisar);
    return () => window.removeEventListener("resize", revisar);
  }, []);

  // Arco cerrado: 300 × 400 px como siempre, pero en pantallas bajas se achica (con su misma forma) para que
  // arco + 18 px + textos quepan entre la barra de arriba y el borde de abajo, con 16 px de aire.
  // En monitores altos crece con la pantalla (42 % del alto) y en teléfonos acostados baja hasta 120 px.
  const AIRE = 16;
  const libre = ventana.alto - ventana.arriba - ventana.abajo;
  const altoCerrado = Math.max(120, Math.min(Math.max(400, ventana.alto * 0.42), libre - altoPie - 18 - AIRE * 2));
  const anchoCerrado = altoCerrado * 0.75;
  const ancho = anchoCerrado + progreso * (esMovil ? 950 - anchoCerrado : 1550 - anchoCerrado);
  const alto = altoCerrado + progreso * (esMovil ? 600 - altoCerrado : 800 - altoCerrado);
  // Bloque centrado: con el arco cerrado, el centro del arco sube lo necesario para que arco + textos queden
  // a la misma distancia de la barra de arriba que del borde de abajo. Al abrirse vuelve al centro de la pantalla.
  const centroBloque = ventana.arriba + libre / 2 - ventana.alto / 2;
  const desfase = (1 - progreso) * (centroBloque - (18 + altoPie) / 2);
  const altoVisible = Math.min(alto, ventana.alto * 0.85);
  const desplazamientoTexto = progreso * (esMovil ? 180 : 150);
  // El marco empieza como uno de los arcos de neón del local y se abre al expandirse.
  const radioArco = Math.round((1 - progreso) * 999);
  const radio = `${Math.max(radioArco, 6)}px ${Math.max(radioArco, 6)}px 6px 6px`;

  return (
    <div className="overflow-x-clip">
      <section className="relative flex min-h-[100dvh] flex-col items-center justify-start">
        <div className="relative flex min-h-[100dvh] w-full flex-col items-center">
          <motion.div
            className="absolute inset-0 z-0 h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 - progreso }}
            transition={{ duration: 0.1 }}
          >
            <img src={bgImageSrc} srcSet={srcSetDe(bgImageSrc, 765)} sizes="100vw" alt="" width={765} height={1020} className="h-screen w-screen object-cover" />
            <div className="absolute inset-0 bg-obsidiana/70" />
          </motion.div>

          <div className="relative z-10 mx-auto flex w-full flex-col items-center justify-start">
            <div ref={pantalla} className="relative flex h-[100dvh] w-full flex-col items-center justify-center">
              <div
                className="absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
                style={{
                  top: `calc(50% + ${desfase}px)`,
                  width: `${ancho}px`,
                  height: `${alto}px`,
                  maxWidth: "95vw",
                  maxHeight: "85vh",
                  borderRadius: radio,
                  boxShadow: `0 0 ${Math.round(40 * (1 - progreso))}px color-mix(in srgb, var(--c-oro) ${45 * (1 - progreso)}%, transparent)`,
                  outline: `2px solid color-mix(in srgb, var(--c-oro) ${80 * (1 - progreso)}%, transparent)`,
                  outlineOffset: "6px",
                }}
              >
                <img src={mediaSrc} srcSet={srcSetDe(mediaSrc, tamano[0])} sizes="95vw" alt={mediaAlt} width={tamano[0]} height={tamano[1]} fetchPriority="high" className="h-full w-full object-cover" />
                <motion.div
                  className="absolute inset-0 bg-obsidiana"
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0.45 - progreso * 0.3 }}
                  transition={{ duration: 0.2 }}
                />
                {/* Ya abierta (por ejemplo, al volver desde la carta) la ilustración no queda muda: nombre e indicación abajo */}
                <div
                  className="portada-pie"
                  aria-hidden="true"
                  style={{ opacity: Math.min(1, Math.max(0, (progreso - 0.9) * 10)) }}
                >
                  <span className="portada-pie-nombre">{titulo[0]} <em>{titulo[1]}</em></span>
                  {pista && <span className="portada-pie-pista">Desliza para ver más</span>}
                </div>
              </div>

              <div
                ref={pie}
                className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center gap-1 text-center"
                style={{ top: `calc(50% + ${desfase + altoVisible / 2 + 18}px)` }}
              >
                {arriba && (
                  <p className="eyebrow" style={{ transform: `translateX(-${desplazamientoTexto}vw)` }}>{arriba}</p>
                )}
                {pista && (
                  <p className="portada-pista" style={{ transform: `translateX(${desplazamientoTexto}vw)` }}>
                    {pista}
                  </p>
                )}
                {acciones && (
                  <div
                    className="portada-acciones"
                    style={{ opacity: Math.max(0, 1 - progreso * 2.5), pointerEvents: progreso > 0.3 ? "none" : "auto" }}
                  >
                    {acciones}
                  </div>
                )}
              </div>

              <div className="relative z-10 w-full" data-enter style={{ transform: `translateY(${desfase}px)` }}>
              <h1 className="flex w-full flex-col items-center justify-center gap-3 text-center" aria-label={tituloCompleto}>
                <span
                  aria-hidden="true"
                  className="block text-[clamp(40px,7vw,104px)] leading-none font-medium tracking-[0.18em] text-marfil uppercase"
                  style={{ transform: `translateX(-${desplazamientoTexto}vw)`, marginRight: "-0.18em" }}
                >
                  {titulo[0]}
                </span>
                <span
                  aria-hidden="true"
                  className="block text-[clamp(32px,5.4vw,80px)] leading-none font-medium text-oro italic"
                  style={{ transform: `translateX(${desplazamientoTexto}vw)` }}
                >
                  {titulo[1]}
                </span>
              </h1>
              </div>
            </div>

            <motion.div
              ref={contenido}
              className="w-full"
              initial={{ opacity: empiezaAbierto ? 1 : 0 }}
              animate={{ opacity: mostrarContenido ? 1 : 0 }}
              transition={{ duration: 0.7 }}
            >
              {children}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
