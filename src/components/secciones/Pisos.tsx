import Foto from "@/components/Foto";
import { restaurante } from "@/data/restaurante";
import { pantalla } from "@/lib/utils";

const fotos: Record<string, { src: string; alt: string }> = {
  "piso-10": { src: "/img/barra-roja-acrobata.webp", alt: "Barra iluminada en rojo con una acróbata suspendida en un aro sobre el salón" },
  "piso-11": { src: "/img/salon-rojo-piano.webp", alt: "Salón con luz roja, piano de cola rojo junto a los ventanales y mural floral de gran formato" },
};

export default function Pisos() {
  return (
    <section id="pisos" style={pantalla}>
      <div className="wrap">
        <div className="floors-head">
          <div>
            <p className="eyebrow">Dos escenarios</p>
            <h2 className="section-title">Elige tu piso antes de subir</h2>
          </div>
          <p className="lead">Cada piso tiene su propio ambiente. Dinos en tu reserva dónde quieres estar.</p>
        </div>
        <div className="floors-grid">
          {restaurante.pisos.map((p) => (
            <article className="floor" key={p.id}>
              <Foto src={fotos[p.id].src} alt={fotos[p.id].alt} ancho={765} alto={1020} />
              <div>
                <h3>{p.nombre}</h3>
                <p>{p.descripcion}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
