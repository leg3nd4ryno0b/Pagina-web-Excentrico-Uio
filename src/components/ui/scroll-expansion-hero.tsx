// "Scroll media expansion hero" de 21st (arunachalam), adaptado a Excéntrico:
// - Vite en lugar de Next.js: <img> en lugar de next/image, "motion/react" en lugar de framer-motion.
// - Colores, tipografía y forma de arco del local en lugar del estilo original.
// - El scroll queda "atrapado" hasta que la foto se expande, igual que el original, pero sin romper:
//   los enlaces del menú (#reservar...), el teclado y la preferencia de movimiento reducido.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";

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

const CLAVE_ABIERTA = "portadaAbierta";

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
  // Empieza abierta con movimiento reducido, si se llega a una sección (#reservar) o si ya se abrió en esta visita.
  const empiezaAbierto =
    reducido ||
    (typeof window !== "undefined" && (window.location.hash.length > 1 || sessionStorage.getItem(CLAVE_ABIERTA) === "1"));

  const [progreso, setProgreso] = useState(empiezaAbierto ? 1 : 0);
  const [mostrarContenido, setMostrarContenido] = useState(empiezaAbierto);
  const [esMovil, setEsMovil] = useState(false);
  const expandido = useRef(empiezaAbierto);
  const progresoRef = useRef(empiezaAbierto ? 1 : 0);
  const toqueY = useRef(0);

  useEffect(() => {
    // La rueda, el dedo y el teclado mueven un OBJETIVO; el progreso visible lo sigue con suavidad cuadro a cuadro.
    // Así la expansión no avanza a saltos y se siente pausada aunque la rueda vaya a golpes.
    // La portada solo se da por abierta (y la página puede bajar) cuando la animación llegó al final.
    const objetivo = { valor: progresoRef.current };
    let cuadro = 0;

    const pintar = (p: number) => {
      progresoRef.current = p;
      setProgreso(p);
      if (p >= 1) {
        expandido.current = true;
        setMostrarContenido(true);
        sessionStorage.setItem(CLAVE_ABIERTA, "1");
      } else if (p < 0.75) {
        setMostrarContenido(false);
      }
    };
    const seguir = () => {
      const actual = progresoRef.current;
      const resto = objetivo.valor - actual;
      // Se acerca un 7 % de lo que falta por cuadro: arranque suave y llegada lenta.
      const siguiente = Math.abs(resto) < 0.002 ? objetivo.valor : actual + resto * 0.07;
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
      if (expandido.current && e.deltaY < 0 && window.scrollY <= 5) {
        expandido.current = false;
        e.preventDefault();
      } else if (!expandido.current) {
        e.preventDefault();
        // ≈ 9 vueltas de rueda para abrir (antes 4): más calma.
        const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
        aplicar(objetivo.valor + delta * 0.0011);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      toqueY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!toqueY.current) return;
      const y = e.touches[0].clientY;
      const delta = toqueY.current - y;
      if (expandido.current && delta < -20 && window.scrollY <= 5) {
        expandido.current = false;
        e.preventDefault();
      } else if (!expandido.current) {
        e.preventDefault();
        aplicar(objetivo.valor + delta * (delta < 0 ? 0.006 : 0.0035));
        toqueY.current = y;
      }
    };
    const onTouchEnd = () => {
      toqueY.current = 0;
    };
    const onScroll = () => {
      if (!expandido.current) window.scrollTo(0, 0);
    };
    // Teclado: flecha abajo, Av Pág o espacio expanden; Fin abre del todo.
    const onKey = (e: KeyboardEvent) => {
      if (expandido.current) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "End") abrirDelTodo();
      else if (TECLAS_BAJAR.includes(e.key)) {
        e.preventDefault();
        aplicar(objetivo.valor + 0.2);
      }
    };
    // Un enlace a otra sección (#reservar) abre la portada para que la página pueda bajar.
    const onClickAncla = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest('a[href*="#"]') : null;
      if (a && !expandido.current) abrirDelTodo();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll);
    window.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClickAncla, true);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClickAncla, true);
    };
  }, []);

  useEffect(() => {
    const revisar = () => setEsMovil(window.innerWidth < 768);
    revisar();
    window.addEventListener("resize", revisar);
    return () => window.removeEventListener("resize", revisar);
  }, []);

  const ancho = 300 + progreso * (esMovil ? 650 : 1250);
  const alto = 400 + progreso * (esMovil ? 200 : 400);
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
            <img src={bgImageSrc} alt="" width={tamano[0]} height={tamano[1]} className="h-screen w-screen object-cover" />
            <div className="absolute inset-0 bg-obsidiana/70" />
          </motion.div>

          <div className="relative z-10 mx-auto flex w-full flex-col items-center justify-start">
            <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center">
              <div
                className="absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
                style={{
                  width: `${ancho}px`,
                  height: `${alto}px`,
                  maxWidth: "95vw",
                  maxHeight: "85vh",
                  borderRadius: radio,
                  boxShadow: `0 0 ${Math.round(40 * (1 - progreso))}px rgba(212, 175, 55, ${0.45 * (1 - progreso)})`,
                  outline: `2px solid rgba(212, 175, 55, ${0.8 * (1 - progreso)})`,
                  outlineOffset: "6px",
                }}
              >
                <img src={mediaSrc} alt={mediaAlt} width={tamano[0]} height={tamano[1]} fetchPriority="high" className="h-full w-full object-cover" />
                <motion.div
                  className="absolute inset-0 bg-obsidiana"
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0.45 - progreso * 0.3 }}
                  transition={{ duration: 0.2 }}
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-[calc(50%+min(42.5vh,200px)+18px)] z-10 flex flex-col items-center gap-1 text-center">
                {arriba && (
                  <p className="eyebrow" style={{ transform: `translateX(-${desplazamientoTexto}vw)` }}>{arriba}</p>
                )}
                {pista && (
                  <p className="text-[13px] tracking-[0.2em] text-gris-calido uppercase" style={{ transform: `translateX(${desplazamientoTexto}vw)` }}>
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

              <div className="relative z-10 w-full" data-enter>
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
