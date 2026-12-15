import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

// Video que se inicia con el desplazamiento sin atrapar al visitante (Cómo llegar; Mixología usa la misma idea).
// - Con la sección encajada en pantalla, el primer gesto hacia abajo inicia el video (la página no se mueve en ese
//   gesto) y el video sigue solo; el siguiente gesto ya mueve la página. Hacia arriba, igual: un gesto lo hace
//   retroceder solo y el siguiente sale.
// - Al salir de pantalla vuelve al inicio, para reproducirse otra vez al volver.
// - El video debe tener fotogramas clave seguidos (ffmpeg -g 4 -bf 0) para retroceder sin saltos.

const GESTO_MS = 650;

export type EstadoVideo = "inicio" | "moviendo" | "final";

export function useVideoDesplazamiento(
  seccion: RefObject<HTMLElement | null>,
  video: RefObject<HTMLVideoElement | null>,
  opciones: { activo: boolean; extras?: RefObject<HTMLVideoElement | null>[]; velocidad?: number },
) {
  const { activo } = opciones;
  const velocidad = opciones.velocidad ?? 1;
  const extras = opciones.extras ?? [];
  const extrasRef = useRef(extras);
  extrasRef.current = extras;
  const [estado, setEstado] = useState<EstadoVideo>("inicio");
  const sentido = useRef<0 | 1 | -1>(0);
  const raf = useRef(0);

  const cadaExtra = (f: (v: HTMLVideoElement) => void) =>
    extrasRef.current.forEach((r) => r.current && f(r.current));

  const adelante = useCallback(() => {
    const v = video.current;
    if (!v) return;
    cancelAnimationFrame(raf.current);
    sentido.current = 1;
    setEstado("moviendo");
    v.playbackRate = velocidad;
    v.play().catch(() => {});
    cadaExtra((e) => {
      e.currentTime = v.currentTime;
      e.playbackRate = velocidad;
      e.play().catch(() => {});
    });
  }, [video, velocidad]);

  const atras = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.pause();
    cadaExtra((e) => e.pause());
    sentido.current = -1;
    setEstado("moviendo");
    cancelAnimationFrame(raf.current);
    let antes = performance.now();
    let t = v.currentTime;
    const paso = (ahora: number) => {
      t = Math.max(0, t - ((ahora - antes) / 1000) * velocidad);
      antes = ahora;
      if (!v.seeking) {
        v.currentTime = t;
        cadaExtra((e) => (e.currentTime = t));
      }
      if (t <= 0) {
        sentido.current = 0;
        setEstado("inicio");
        return;
      }
      raf.current = requestAnimationFrame(paso);
    };
    raf.current = requestAnimationFrame(paso);
  }, [video, velocidad]);

  const reiniciar = useCallback(() => {
    cancelAnimationFrame(raf.current);
    sentido.current = 0;
    const v = video.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
    cadaExtra((e) => {
      e.pause();
      e.currentTime = 0;
    });
    setEstado("inicio");
  }, [video]);

  // Fin del video.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const alTerminar = () => {
      sentido.current = 0;
      setEstado("final");
      cadaExtra((e) => e.pause());
    };
    v.addEventListener("ended", alTerminar);
    return () => v.removeEventListener("ended", alTerminar);
  }, [video]);

  // Fuera de pantalla: vuelve al inicio.
  useEffect(() => {
    const el = seccion.current;
    if (!el || !activo) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) reiniciar();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [seccion, activo, reiniciar]);

  // Desplazamiento.
  useEffect(() => {
    if (!activo) return;
    const encajada = () => {
      const r = seccion.current?.getBoundingClientRect();
      return !!r && Math.abs(r.top) < 4;
    };
    let hasta = 0;
    const usar = (dir: 1 | -1) => {
      const v = video.current;
      if (performance.now() < hasta) return true;
      if (!v || !encajada() || !v.duration) return false;
      if (sentido.current === dir) return false;
      if (dir === 1 && v.currentTime < v.duration - 0.05) adelante();
      else if (dir === -1 && v.currentTime > 0.05) atras();
      else return false;
      hasta = performance.now() + GESTO_MS;
      return true;
    };
    const rueda = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (usar(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
    };
    let y0 = 0;
    const inicio = (e: TouchEvent) => (y0 = e.touches[0].clientY);
    const mover = (e: TouchEvent) => {
      const dy = y0 - e.touches[0].clientY;
      if (Math.abs(dy) < 12) return;
      if (usar(dy > 0 ? 1 : -1)) e.preventDefault();
    };
    const tecla = (e: KeyboardEvent) => {
      if (!encajada() || (e.target as HTMLElement)?.closest("input, textarea, select")) return;
      const abajo = ["ArrowDown", "PageDown", " "].includes(e.key);
      const arriba = ["ArrowUp", "PageUp"].includes(e.key);
      if ((abajo || arriba) && usar(abajo ? 1 : -1)) e.preventDefault();
    };
    // Las escuchas que pueden frenar el desplazamiento (no pasivas) solo existen mientras la sección está en
    // pantalla: en el resto de la página la rueda y el dedo desplazan sin esperar a JavaScript.
    let puestas = false;
    const poner = () => {
      if (puestas) return;
      puestas = true;
      // En captura: corren antes que el desplazamiento sereno (que respeta los gestos ya usados por el video)
      window.addEventListener("wheel", rueda, { passive: false, capture: true });
      window.addEventListener("touchstart", inicio, { passive: true });
      window.addEventListener("touchmove", mover, { passive: false });
      window.addEventListener("keydown", tecla, { capture: true });
    };
    const quitar = () => {
      if (!puestas) return;
      puestas = false;
      window.removeEventListener("wheel", rueda, { capture: true });
      window.removeEventListener("touchstart", inicio);
      window.removeEventListener("touchmove", mover);
      window.removeEventListener("keydown", tecla, { capture: true });
    };
    const el = seccion.current;
    const io = el ? new IntersectionObserver(([e]) => (e.isIntersecting ? poner() : quitar())) : null;
    if (el && io) io.observe(el);
    return () => {
      io?.disconnect();
      quitar();
      cancelAnimationFrame(raf.current);
    };
  }, [seccion, video, activo, adelante, atras]);

  return { estado, adelante, atras, reiniciar };
}
