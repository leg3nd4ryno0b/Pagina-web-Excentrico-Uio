import { restaurante, enlaceWhatsApp } from "@/data/restaurante";
import { galeria } from "@/data/eventos";

// Eventos como galería minimalista: una foto grande (con un acercamiento lento) y cuatro más pequeñas.
// Cada foto lleva un pie corto con lo que se vive ahí; al pasar el mouse se amplía y aparece la descripción.
// Fuentes de los eventos: Instagram del local (ver src/data/eventos.ts).
const COTIZAR = enlaceWhatsApp("Hola, quiero cotizar un evento en Excéntrico.");

export default function Shows() {
  return (
    <section className="shows galeria-eventos" id="shows">
      <div className="wrap">
        <div className="galeria-cabeza">
          <div>
            <p className="eyebrow">Eventos</p>
            <h2 className="section-title">Noches en vivo sobre Quito</h2>
          </div>
          <p className="galeria-lema">Fuimos los primeros en traer el piano bar a Quito.</p>
        </div>

        <ul className="galeria">
          {galeria.map((f, i) => {
            const contenido = (
              <>
                <img src={f.src} alt={f.alt} width={f.ancho} height={f.alto} loading="lazy" />
                <span className="galeria-pie">
                  <span className="galeria-etiqueta">{f.etiqueta}</span>
                  <strong>{f.titulo}</strong>
                  <span className="galeria-texto">{f.texto}</span>
                </span>
              </>
            );
            return (
              <li key={f.src} className={"galeria-item" + (i === 0 ? " galeria-grande" : "")}>
                {f.enlace === "cotizar" ? (
                  <a className="galeria-marco" href={COTIZAR} target="_blank" rel="noopener" aria-label="Cotizar un evento privado por WhatsApp">
                    {contenido}
                  </a>
                ) : (
                  <figure className="galeria-marco">{contenido}</figure>
                )}
              </li>
            );
          })}
        </ul>

        <div className="galeria-acciones">
          <a className="btn btn-primary btn-sm" href={COTIZAR} target="_blank" rel="noopener">Cotizar un evento</a>
          <a className="link-draw" href={restaurante.contacto.instagram} target="_blank" rel="noopener">Agenda en Instagram →</a>
        </div>
      </div>
    </section>
  );
}
