import { useEffect } from "react";

// Movimiento de la página principal:
// 1. Aparición al bajar: títulos, textos, listas y fotos entran escalonados la primera vez que se ven.
// 2. Paralaje suave: las fotos se desplazan un poco más lento que la página.
// La clase .revelar se pone desde aquí, así sin JavaScript (o con movimiento reducido) todo se ve normal.

const REVELAR = [
  ".eyebrow",
  ".section-title",
  ".lead",
  ".photo:not(.reveal-arch)",
  ".visit-list li",
  ".visit-actions",
  ".floor",
  ".drink-list li",
  ".shows-row > div",
  ".booking-form",
  ".closing .wrap > *",
  ".horarios-palabra",
  ".horarios-estado",
  ".horarios-lista li",
  ".galeria-item",
].join(", ");

export function useMovimientoPagina() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;

    // --- Aparición escalonada, sección por sección (se salta la portada que ya tiene su propia animación)
    const elementos: HTMLElement[] = [];
    main.querySelectorAll<HTMLElement>(":scope > section:not(:first-child)").forEach((seccion) => {
      seccion.querySelectorAll<HTMLElement>(REVELAR).forEach((el, i) => {
        if (el.closest(".libro-zona")) return;
        el.classList.add("revelar");
        el.style.setProperty("--i", String(Math.min(i, 6)));
        elementos.push(el);
      });
    });
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px 6% 0px", threshold: 0.01 },
    );
    elementos.forEach((el) => io.observe(el));

    // --- Paralaje de las fotos
    const fotos = Array.from(main.querySelectorAll<HTMLElement>(".photo"));
    let pendiente = 0;
    const mover = () => {
      pendiente = 0;
      const alto = window.innerHeight;
      for (const f of fotos) {
        const r = f.getBoundingClientRect();
        if (r.bottom < -100 || r.top > alto + 100) continue;
        // -1 cuando la foto entra por abajo, +1 cuando sale por arriba
        const avance = (alto / 2 - (r.top + r.height / 2)) / (alto / 2 + r.height / 2);
        // La variable va en la imagen misma (no en el contenedor): solo se recalcula ese elemento en cada cuadro
        (f.querySelector("img") ?? f).style.setProperty("--py", (avance * 6).toFixed(2) + "%");
      }
    };
    const alDesplazar = () => {
      if (!pendiente) pendiente = requestAnimationFrame(mover);
    };
    mover();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alDesplazar);

    return () => {
      io.disconnect();
      cancelAnimationFrame(pendiente);
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alDesplazar);
      elementos.forEach((el) => el.classList.remove("revelar", "visible"));
    };
  }, []);
}
