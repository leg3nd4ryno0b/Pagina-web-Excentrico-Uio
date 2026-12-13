import { restaurante, enlaceWhatsApp } from "@/data/restaurante";
import { galeria, lema } from "@/data/eventos";
import { srcSetDe } from "@/components/Foto";

// Eventos como galería minimalista: una foto grande (con un acercamiento lento) y cuatro más pequeñas.
// Cada foto lleva debajo un pie corto con lo que se vive ahí (nunca texto encima de la foto); al pasar el mouse
// la foto se amplía y aparece la descripción.
// Fuentes de los eventos: Instagram del local (ver src/data/eventos.ts).
const COTIZAR = enlaceWhatsApp("Hola, quiero cotizar un evento en Excéntrico.");

export default function Shows() {
  return (
    <section className="shows galeria-eventos" id="shows">
      <div className="wrap">
        <div className="galeria-cabeza">
          <div>
            <h2 className="section-title">Noches en vivo sobre Quito</h2>
          </div>
          <p className="galeria-lema">{lema.texto}</p>
        </div>

        <ul className="galeria">
          {galeria.map((f, i) => {
            const contenido = (
              <>
                <span className="galeria-foto">
                  <img
                    src={f.src}
                    srcSet={srcSetDe(f.src, f.ancho)}
                    sizes={i === 0 ? "(max-width: 860px) 92vw, 46vw" : "(max-width: 860px) 46vw, 23vw"}
                    alt={f.alt}
                    width={f.ancho}
                    height={f.alto}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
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
          <a className="link-draw" href={restaurante.contacto.instagram} target="_blank" rel="noopener">Ver la agenda en Instagram</a>
        </div>
      </div>
    </section>
  );
}
