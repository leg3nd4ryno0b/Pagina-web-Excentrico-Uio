import { useRef } from "react";
import { useReducedMotion } from "motion/react";
import { restaurante, pendiente } from "@/data/restaurante";
import BotonMagnetico from "@/components/ui/boton-magnetico";
import { useVideoDesplazamiento } from "@/lib/useVideoDesplazamiento";

// "Cómo llegar": una pantalla con el video del acercamiento al edificio (de la calle a la puerta de Excéntrico).
// - Video de Julian hecho con Gemini (gemini_generated_video_133a9a29.mp4), en public/video/llegar.mp4,
//   un 40 % más rápido que el original (velocidad 1,4). Primer y último cuadro en llegar-inicio.jpg / llegar-fin.jpg.
// - Se inicia con el desplazamiento sin atrapar: un gesto lo inicia y el siguiente ya mueve la página
//   (src/lib/useVideoDesplazamiento.ts). Hacia arriba retrocede. Un toque en el video también lo inicia.
// - Computadora: video a la izquierda dentro de un arco (la forma de los arcos del local), con borde nítido y un filo dorado e información a la derecha.
// - Teléfono: video arriba; abajo, solo título, dirección y los dos botones.
// Con "reducir movimiento": la foto final (la puerta) y la información.

export default function Visita() {
  const { ubicacion, contacto, horario } = restaurante;
  const reducido = useReducedMotion();
  const seccion = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { estado, adelante } = useVideoDesplazamiento(seccion, video, { activo: !reducido, velocidad: 1.4 });

  return (
    <section id="visita" className="llegar-cine" ref={seccion} aria-labelledby="llegar-titulo">

      <div className="llegar-cine-escena" onClick={() => estado === "inicio" && adelante()}>
        <div className="llegar-cine-arco">
        {reducido ? (
          <img className="llegar-cine-video" src="/video/llegar-fin.jpg" width={720} height={1280}
            alt="Entrada de Excéntrico Rooftop de noche: puertas de vidrio bajo el logo iluminado" />
        ) : (
          <video ref={video} className="llegar-cine-video" muted playsInline preload="auto" poster="/video/llegar-inicio.jpg"
            aria-label="Acercamiento de noche desde la calle al Edificio Presidente, hasta la puerta de Excéntrico Rooftop">
            <source src="/video/llegar.mp4" type="video/mp4" />
          </video>
        )}
        </div>
        {!reducido && <p className={"llegar-cine-pista" + (estado === "inicio" ? "" : " oculta")}>Desliza para llegar</p>}
      </div>

      <div className="llegar-cine-texto">
        <h2 id="llegar-titulo">Cómo llegar a Excéntrico</h2>
        <p className="llegar-cine-calle">{ubicacion.calle}, {ubicacion.sector}</p>
        <ul className="visit-list llegar-cine-lista">
          <li>
            <span className="visit-label">Dónde subir</span>
            <span className="visit-value">{ubicacion.edificio}</span>
          </li>
          <li>
            <span className="visit-label">Horario</span>
            <span className="visit-value">
              {pendiente(horario.texto) || !horario.confirmado ? "Consulta el horario por WhatsApp" : horario.texto}
            </span>
          </li>
          <li>
            <span className="visit-label">Reservas</span>
            <span className="visit-value"><a className="link-draw" href={contacto.telefono_enlace}>{contacto.telefono}</a></span>
          </li>
        </ul>
        <div className="visit-actions">
          <BotonMagnetico className="btn btn-primary" href={ubicacion.mapa} target="_blank" rel="noopener">Abrir en Google Maps</BotonMagnetico>
          <a className="btn btn-ghost" href={contacto.telefono_enlace}>Llamar al local</a>
        </div>
      </div>
    </section>
  );
}
