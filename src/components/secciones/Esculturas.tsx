import { useEffect, useRef, useState } from "react";
import Foto from "@/components/Foto";
import { pantalla } from "@/lib/utils";

// Momento aprobado por la clienta: los arcos se abren una vez sobre las esculturas
// cuando la sección entra en pantalla. Con movimiento reducido, las fotos se ven completas.
export default function Esculturas() {
  const escenario = useRef<HTMLDivElement>(null);
  const [cerrado, setCerrado] = useState(false);

  useEffect(() => {
    const el = escenario.current;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reducido || !("IntersectionObserver" in window)) return;
    setCerrado(true);
    const io = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setCerrado(false);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="statues" id="esculturas" style={pantalla}>
      <div className="wrap statues-grid">
        <div>
          <p className="eyebrow">Las figuras de la casa</p>
          <h2 className="section-title">Esculturas que te miran desde el espejo</h2>
          <p className="lead" style={{ marginTop: 24 }}>
            Cabezas que emergen de los espejos, un busto entre las botellas y una figura blanca que vigila la barra
            dorada. Búscalas en tu mesa: son parte del show.
          </p>
        </div>
        <div className={"statue-stage" + (cerrado ? " is-closed" : "")} ref={escenario}>
          <Foto arco className="reveal-arch" src="/img/busto-arcos.webp" ancho={765} alto={1020}
            alt="Busto clásico iluminado en rosa entre las botellas de la barra, frente a los arcos de neón" />
          <Foto arco className="reveal-arch" src="/img/barra-dorada-estatua.webp" ancho={1360} alto={1020}
            alt="Estatua blanca junto a la barra de mármol negro, con botellas en cubos dorados y techo de espejo" />
        </div>
      </div>
    </section>
  );
}
