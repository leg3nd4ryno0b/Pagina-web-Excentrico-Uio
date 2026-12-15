import { useEffect } from "react";

// Desplazamiento "sereno" del inicio en computadora (mouse o trackpad):
// - Cada gesto de rueda lleva a la siguiente parada (cada sección y el texto de la portada)
//   con un movimiento ágil (0,42 a 0,65 s según la distancia) que responde al instante y frena al llegar.
//   (Reactivado el 2026-12-15 y más rápido: con el encaje nativo, un gesto corto de rueda o trackpad no pasaba de sección.)
// - Al llegar, la página se queda quieta: el mismo gesto (la inercia del trackpad o varias vueltas seguidas)
//   no la hace seguir. Hay que hacer un gesto nuevo (una pausa de la rueda) para avanzar otra vez.
// - Las flechas, Av Pág / Re Pág, el espacio y los enlaces internos (#reservar...) usan el mismo movimiento.
// En pantallas táctiles y con movimiento reducido no se activa: ahí sigue el encaje nativo de sitio.css.

const PARADAS = [
  "#inicio > div > section", // la pantalla de la portada
  ".portada-texto",
  "main > section",
].join(", ");

const UMBRAL_GESTO = 40; // px de rueda acumulados para decidir que el usuario quiere avanzar
const PAUSA_NUEVO_GESTO = 120; // ms sin rueda que separan un gesto del siguiente (filtra la inercia del trackpad)
const QUIETUD_MINIMA = 150; // ms que la página se queda quieta tras llegar, como mínimo
const TECLAS_BAJAR = ["ArrowDown", "PageDown", " ", "Spacebar"];
const TECLAS_SUBIR = ["ArrowUp", "PageUp"];

// Arranca suave y frena suave (ease-in-out): el paso entre secciones se siente amable y no un salto brusco.
const suave = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);

// Profundidad: la sección que se va se aleja (más chica y más oscura) y la que llega sube desde atrás.
// Las clases las anima sitio.css/lujo.css (.sereno-sale, .sereno-entra) con la misma duración del desplazamiento.
// La sección que ocupa el centro de la pantalla cuando la página está en y (la portada cuenta como una).
const seccionEn = (y: number) => {
  const centro = y + window.innerHeight / 2;
  return Array.from(document.querySelectorAll<HTMLElement>("#inicio, main > section")).find((s) => {
    const arriba = s.getBoundingClientRect().top + window.scrollY;
    return arriba <= centro && centro < arriba + s.offsetHeight;
  });
};

export function useDesplazamientoSereno() {
  useEffect(() => {
    const apuntaFino = window.matchMedia("(pointer: fine)").matches;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!apuntaFino || reducido) return;

    const html = document.documentElement;
    html.classList.add("sereno");

    let animando = false;
    let direccionActual: 1 | -1 = 1;
    let cuadro = 0;
    let bloqueado = false;
    let finUltimo = 0;
    let ultimoEvento = 0;
    let acumulado = 0;
    let deltaAnterior = 0;

    const paradas = () => {
      const max = html.scrollHeight - window.innerHeight;
      const ys = Array.from(document.querySelectorAll<HTMLElement>(PARADAS))
        .map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
        .concat([0, max])
        .filter((y) => y >= 0 && y <= max)
        .sort((a, b) => a - b);
      return ys.filter((y, i) => i === 0 || y - ys[i - 1] > 2);
    };

    const ir = (destino: number, alTerminar?: () => void) => {
      cancelAnimationFrame(cuadro);
      // Si un movimiento anterior se interrumpió (cambio de dirección), sus secciones vuelven a su estado
      document.querySelectorAll(".sereno-sale, .sereno-entra").forEach((el) => el.classList.remove("sereno-sale", "sereno-entra"));
      const inicio = window.scrollY;
      const distancia = destino - inicio;
      if (Math.abs(distancia) < 2) return;
      const duracion = Math.min(950, Math.max(800, 700 + Math.abs(distancia) * 0.12));
      direccionActual = distancia > 0 ? 1 : -1;
      // Profundidad (solo entre dos secciones distintas)
      const sale = seccionEn(inicio);
      const entra = seccionEn(destino);
      const conProfundidad = !!sale && !!entra && sale !== entra;
      html.style.setProperty("--sereno-dur", duracion + "ms");
      html.style.setProperty("--sereno-dir", String(direccionActual));
      if (conProfundidad) {
        entra!.classList.add("sereno-prepara");
        void entra!.offsetWidth; // aplica el estado inicial antes de animar
        entra!.classList.remove("sereno-prepara");
        entra!.classList.add("sereno-entra");
        sale!.classList.add("sereno-sale");
      }
      const t0 = performance.now();
      animando = true;
      const paso = (ahora: number) => {
        const t = Math.min(1, (ahora - t0) / duracion);
        window.scrollTo(0, inicio + distancia * suave(t));
        if (t < 1) {
          cuadro = requestAnimationFrame(paso);
        } else {
          animando = false;
          bloqueado = true;
          finUltimo = performance.now();
          acumulado = 0;
          if (conProfundidad) {
            entra!.classList.remove("sereno-entra");
            sale!.classList.add("sereno-reinicia"); // vuelve a su estado sin animación (ya está fuera de pantalla)
            sale!.classList.remove("sereno-sale");
            requestAnimationFrame(() => sale!.classList.remove("sereno-reinicia"));
          }
          alTerminar?.();
        }
      };
      cuadro = requestAnimationFrame(paso);
    };

    // Siguiente (o anterior) parada. Si está a más de 1,6 pantallas (una sección más alta que la pantalla),
    // avanza solo una pantalla para no saltarse contenido.
    const avanzar = (direccion: 1 | -1) => {
      const y = window.scrollY;
      const alto = window.innerHeight;
      const lista = paradas();
      const siguiente = direccion > 0 ? lista.find((p) => p > y + 2) : [...lista].reverse().find((p) => p < y - 2);
      if (siguiente === undefined) return;
      const destino = Math.abs(siguiente - y) > alto * 1.6 ? y + direccion * alto : siguiente;
      ir(destino);
    };

    const puedeMoverse = () => {
      if (animando) return false;
      if (!bloqueado) return true;
      const ahora = performance.now();
      return ahora - finUltimo > QUIETUD_MINIMA;
    };

    const alGirar = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zoom del navegador
      const ahora = performance.now();
      const pausa = ahora - ultimoEvento;
      ultimoEvento = ahora;
      // Gesto nuevo aunque la inercia del trackpad siga llegando: la inercia solo decrece; un deslizamiento nuevo
      // trae de golpe un salto más grande. Así no hay que esperar a que la inercia termine para volver a moverse.
      const magnitud = Math.abs(e.deltaY);
      const saltoNuevo = magnitud > 20 && magnitud > deltaAnterior * 1.8;
      deltaAnterior = magnitud;
      // La portada todavía se está abriendo: ella maneja la rueda. Ese gesto cuenta como "ya usado",
      // así que cuando la portada termine de abrirse, la página no sigue bajando sin una pausa.
      if (e.defaultPrevented) {
        bloqueado = true;
        finUltimo = ahora;
        return;
      }
      e.preventDefault();
      if (animando) {
        // Cambio de dirección a mitad de camino: vuelve de inmediato hacia la parada anterior.
        const dir = e.deltaY > 0 ? 1 : -1;
        if (dir !== direccionActual && Math.abs(e.deltaY) >= UMBRAL_GESTO) avanzar(dir);
        return;
      }
      // Tras llegar, solo un gesto nuevo (después de una pausa) puede volver a mover la página.
      if (bloqueado) {
        if ((pausa < PAUSA_NUEVO_GESTO && !saltoNuevo) || ahora - finUltimo < QUIETUD_MINIMA) return;
        bloqueado = false;
        acumulado = 0;
      }
      acumulado += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (Math.abs(acumulado) < UMBRAL_GESTO) return;
      avanzar(acumulado > 0 ? 1 : -1);
    };

    const alTeclear = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable], button")) return;
      const baja = TECLAS_BAJAR.includes(e.key) && !e.shiftKey;
      const sube = TECLAS_SUBIR.includes(e.key) || (e.key === " " && e.shiftKey);
      if (!baja && !sube) return;
      e.preventDefault();
      if (!puedeMoverse()) return;
      bloqueado = false;
      avanzar(baja ? 1 : -1);
    };

    // Enlaces internos (#reservar, #visita...): el mismo movimiento suave hasta la sección.
    const alHacerClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const id = a?.getAttribute("href")?.slice(1);
      const destino = id ? document.getElementById(id) : null;
      if (!a || !destino) return;
      e.preventDefault();
      history.pushState(null, "", "#" + id);
      // Espera un cuadro: la portada puede estar abriéndose por este mismo clic.
      requestAnimationFrame(() => {
        bloqueado = false;
        ir(Math.round(destino.getBoundingClientRect().top + window.scrollY), () => {
          destino.focus?.({ preventScroll: true });
        });
      });
    };

    window.addEventListener("wheel", alGirar, { passive: false });
    window.addEventListener("keydown", alTeclear);
    document.addEventListener("click", alHacerClic);
    return () => {
      cancelAnimationFrame(cuadro);
      html.classList.remove("sereno");
      window.removeEventListener("wheel", alGirar);
      window.removeEventListener("keydown", alTeclear);
      document.removeEventListener("click", alHacerClic);
    };
  }, []);
}
