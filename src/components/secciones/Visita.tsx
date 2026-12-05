import Foto from "@/components/Foto";
import { restaurante, pendiente } from "@/data/restaurante";
import { pantalla } from "@/lib/utils";

export default function Visita() {
  const { ubicacion, contacto, horario } = restaurante;
  return (
    <section id="visita" style={pantalla}>
      <div className="wrap visit-grid">
        <div>
          <p className="eyebrow">Tu visita</p>
          <h2 className="section-title">Cómo llegar a Excéntrico</h2>
          <ul className="visit-list">
            <li>
              <span className="visit-label">Dirección</span>
              <span className="visit-value">{ubicacion.calle}, {ubicacion.sector}, {ubicacion.ciudad}</span>
            </li>
            <li>
              <span className="visit-label">Dónde subir</span>
              <span className="visit-value">{ubicacion.edificio}</span>
            </li>
            <li>
              <span className="visit-label">Horario</span>
              <span className="visit-value">
                {pendiente(horario.texto) || !horario.confirmado ? (
                  <em className="pending">[completar: horario oficial confirmado por la gerencia]</em>
                ) : (
                  horario.texto
                )}
              </span>
            </li>
            <li>
              <span className="visit-label">Reservas</span>
              <span className="visit-value">
                <a className="link-draw" href={contacto.telefono_enlace}>{contacto.telefono}</a>
              </span>
            </li>
          </ul>
          <div className="visit-actions">
            <a className="btn btn-primary" href={ubicacion.mapa} target="_blank" rel="noopener">Abrir en Google Maps</a>
            <a className="btn btn-ghost" href={contacto.telefono_enlace}>Llamar al local</a>
          </div>
        </div>
        <Foto
          className="visit-photo"
          src="/img/fachada.webp"
          ancho={574}
          alto={1020}
          alt="Entrada del Edificio Presidente de noche, con el logo de Excéntrico Rooftop iluminado sobre la puerta de vidrio"
        />
      </div>
    </section>
  );
}
