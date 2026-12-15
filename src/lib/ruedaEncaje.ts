import { useEffect } from "react";

// Rueda del mouse con el encaje entre pantallas (scroll-snap "mandatory" en sitio.css).
// Con una rueda de mouse cada clic mueve ~100–200 px: el navegador busca el punto de encaje más cercano a donde
// terminaría el movimiento, que sigue siendo la misma sección, y la página vuelve a su sitio ("no me deja subir").
// Este ayudante mira el gesto completo: si terminó sin mover la página, la lleva a la sección siguiente o anterior.
// - La escucha es pasiva: nunca frena el desplazamiento.
// - No actúa si alguien manejó el gesto (la portada al abrirse, el video de Cómo llegar): esos eventos llegan cancelados.
// - No actúa arriba de todo (la portada maneja su propia rueda) ni con pantallas táctiles (ahí el encaje nativo funciona).
// - Dentro de una sección más alta que la pantalla la página sí se mueve, así que tampoco actúa.

const FIN_GESTO_MS = 160;

function paradas(): number[] {
  const p = [0];
  const texto = document.querySelector<HTMLElement>(".portada-texto");
  if (texto) p.push(texto.getBoundingClientRect().top + window.scrollY);
  document.querySelectorAll<HTMLElement>("main > section").forEach((s) => p.push(s.getBoundingClientRect().top + window.scrollY));
  const pie = document.querySelector<HTMLElement>(".site-footer");
  if (pie) p.push(document.documentElement.scrollHeight - window.innerHeight);
  return [...new Set(p.map((v) => Math.round(v)))].sort((a, b) => a - b);
}

export function useRuedaEncaje() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Posición "en reposo": la última en que la página se quedó quieta. El navegador mueve la página antes de que
    // llegue el evento de rueda, así que el punto de partida del gesto se toma de aquí y no de scrollY.
    let reposo = window.scrollY;
    let y0 = reposo;
    let suma = 0;
    let eventos: WheelEvent[] = [];
    let ruedaQuieta = true;
    let pendiente = false;
    let tRueda = 0;
    let tScroll = 0;

    const decidir = () => {
      if (!pendiente) return;
      pendiente = false;
      const quieta = Math.abs(window.scrollY - y0) < 4;
      const manejado = eventos.some((e) => e.defaultPrevented);
      eventos = [];
      if (!quieta || manejado || y0 < 5 || Math.abs(suma) < 1) return;
      const lista = paradas();
      const destino = suma > 0 ? lista.find((v) => v > y0 + 4) : [...lista].reverse().find((v) => v < y0 - 4);
      if (destino !== undefined) window.scrollTo({ top: destino, behavior: reducido ? "auto" : "smooth" });
    };

    const alDesplazar = () => {
      window.clearTimeout(tScroll);
      tScroll = window.setTimeout(() => {
        reposo = window.scrollY;
        if (ruedaQuieta) decidir();
      }, 120);
    };

    const alGirar = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (ruedaQuieta) {
        y0 = reposo;
        suma = 0;
        eventos = [];
      }
      ruedaQuieta = false;
      eventos.push(e);
      suma += e.deltaY;
      window.clearTimeout(tRueda);
      tRueda = window.setTimeout(() => {
        ruedaQuieta = true;
        pendiente = true;
        // Si la página ya está quieta se decide ahora; si no, cuando se detenga (alDesplazar)
        window.setTimeout(() => {
          if (Math.abs(window.scrollY - reposo) < 1) decidir();
        }, 130);
      }, FIN_GESTO_MS);
    };

    window.addEventListener("wheel", alGirar, { passive: true });
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      window.removeEventListener("wheel", alGirar);
      window.removeEventListener("scroll", alDesplazar);
      window.clearTimeout(tRueda);
      window.clearTimeout(tScroll);
    };
  }, []);
}
