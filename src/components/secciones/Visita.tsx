import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { restaurante, pendiente } from "@/data/restaurante";

// "Cómo llegar" ocupa una pantalla y su animación se reproduce SOLA al llegar a ella (no depende del scroll):
//   1. El edificio completo ocupa un lado a toda la altura (en el teléfono, todo el ancho) y al otro lado va la dirección.
//   2. Acercamiento continuo hacia la entrada: la foto de la puerta está colocada DENTRO de la foto del edificio,
//      en el lugar exacto de la entrada y a su misma escala, así que crecen juntas y la puerta va ganando nitidez.
//   3. La imagen se reduce a un arco a la izquierda (en el teléfono, arriba) y aparece la información para llegar.
// Se reproduce una vez por visita; si se vuelve a la sección, queda en el estado final.
// Imágenes provisionales: public/img/llegar-edificio.webp y llegar-entrada.webp (se cambiarán después).

// Guion de la animación (en segundos) y en qué punto del avance (0 → 1) está cada parada.
// avance 0 = edificio, 0.5 = puerta llenando el marco, 1 = final con la información.
const GUION = {
  verEdificio: 1.3, // el edificio quieto antes de acercarse
  acercarse: 3.2, // del edificio a la puerta
  verPuerta: 0.6, // pausa frente a la puerta
  alFinal: 2.4, // la puerta pasa al arco y aparece la información
};

// Foto del edificio (px) y rectángulo donde cae la foto de la entrada dentro de ella (px del edificio).
// Se calcó superponiendo ambas fotos: coinciden el logo "S", los bordes de la entrada y el pie de las puertas.
// SI CAMBIAS ALGUNA DE LAS DOS FOTOS, HAY QUE VOLVER A CALCAR ESTE RECTÁNGULO.
const EDIFICIO = { ancho: 1122, alto: 1402 };
const PUERTA_EN_EDIFICIO = { x: 488.8, y: 1016, ancho: 161, alto: 254 };
const FOTO_ENTRADA = { ancho: 1024, alto: 1536 };

type Medidas = { w: number; h: number; movil: boolean };

export default function Visita() {
  const { ubicacion, contacto, horario } = restaurante;
  const seccion = useRef<HTMLElement>(null);
  const reducido = useReducedMotion();
  const [m, setM] = useState<Medidas>({ w: 1440, h: 900, movil: false });

  useEffect(() => {
    const medir = () => setM({ w: window.innerWidth, h: window.innerHeight, movil: window.innerWidth <= 860 });
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // El avance lo mueve el tiempo, no el scroll: arranca cuando la sección está casi entera en pantalla.
  const avance = useMotionValue(0);
  useEffect(() => {
    const el = seccion.current;
    if (!el || reducido) return;
    let control: ReturnType<typeof animate> | undefined;
    const total = GUION.verEdificio + GUION.acercarse + GUION.verPuerta + GUION.alFinal;
    const t1 = GUION.verEdificio / total;
    const t2 = (GUION.verEdificio + GUION.acercarse) / total;
    const t3 = (GUION.verEdificio + GUION.acercarse + GUION.verPuerta) / total;
    const io = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        io.disconnect();
        control = animate(avance, [0, 0, 0.5, 0.5, 1], {
          duration: total,
          times: [0, t1, t2, t3, 1],
          // Acercamiento y paso al final con arranque y llegada suaves; las pausas, quietas.
          ease: ["linear", "easeInOut", "linear", "easeInOut"],
        });
      },
      { threshold: 0.85 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      control?.stop();
    };
  }, [reducido, avance]);

  // --- Marco de la imagen (en px): del edificio completo a un lado → arco final
  const razon = EDIFICIO.ancho / EDIFICIO.alto;
  const cabecera = m.movil ? 62 : 68;
  // Paso 1: edificio entero, sin espacios a los lados.
  // En escritorio empieza bajo la barra de arriba para que no tape la azotea roja.
  const altoEscritorio = m.h - cabecera;
  const inicio = m.movil
    ? { x: 0, y: cabecera, w: m.w, h: Math.min(m.w / razon, m.h * 0.62) }
    : { x: 0, y: cabecera, w: Math.min(altoEscritorio * razon, m.w * 0.55), h: altoEscritorio };
  // Paso 3: arco final (igual que antes).
  const fin = m.movil
    ? { x: m.w * 0.05, y: m.h * 0.11, w: m.w * 0.9, h: m.h * 0.3 }
    : { x: m.w * 0.06, y: m.h * 0.12, w: m.w * 0.4, h: m.h * 0.78 };

  const TRAMO_MARCO = [0.6, 0.88];
  const x = useTransform(avance, TRAMO_MARCO, [inicio.x, fin.x]);
  const y = useTransform(avance, TRAMO_MARCO, [inicio.y, fin.y]);
  const ancho = useTransform(avance, TRAMO_MARCO, [inicio.w, fin.w]);
  const alto = useTransform(avance, TRAMO_MARCO, [inicio.h, fin.h]);
  const radio = useTransform(avance, [0.64, 0.88], [0, 999]);
  const borderRadius = useMotionTemplate`${radio}px ${radio}px 6px 6px`;

  // --- Paso 1 → 2: acercamiento continuo
  // Dónde queda la puerta dentro del marco del paso 1 (el edificio se dibuja "cover" en el marco).
  const c = Math.max(inicio.w / EDIFICIO.ancho, inicio.h / EDIFICIO.alto);
  const ox = (inicio.w - EDIFICIO.ancho * c) / 2;
  const oy = (inicio.h - EDIFICIO.alto * c) / 2;
  const puerta = {
    x: ox + PUERTA_EN_EDIFICIO.x * c,
    y: oy + PUERTA_EN_EDIFICIO.y * c,
    w: PUERTA_EN_EDIFICIO.ancho * c,
    h: PUERTA_EN_EDIFICIO.alto * c,
  };
  const centroPuerta = { x: puerta.x + puerta.w / 2, y: puerta.y + puerta.h / 2 };
  // Zoom final: la puerta llena el marco (como "cover").
  const zoomFinal = Math.max(inicio.w / puerta.w, inicio.h / puerta.h);
  const TRAMO_ZOOM = [0, 0.5];
  // Escala exponencial: la velocidad del acercamiento se siente constante (como caminar hacia la puerta).
  const zoomLog = useTransform(avance, TRAMO_ZOOM, [0, Math.log(zoomFinal)]);
  const zoom = useTransform(zoomLog, (v) => Math.exp(v));
  // A la vez, la puerta se lleva al centro del marco, en proporción al zoom ya hecho.
  const fraccion = useTransform(zoom, (s) => (s - 1) / (zoomFinal - 1));
  const centrarX = useTransform(fraccion, (f) => f * (inicio.w / 2 - centroPuerta.x));
  const centrarY = useTransform(fraccion, (f) => f * (inicio.h / 2 - centroPuerta.y));
  // La foto de la puerta aparece mientras uno se acerca, con bordes difuminados que se cierran al llegar.
  const opacidadPuerta = useTransform(zoom, [1.6, Math.min(3.6, zoomFinal * 0.6)], [0, 1]);
  const pluma = useTransform(zoom, [zoomFinal * 0.55, zoomFinal * 0.97], [14, 0]);
  const mascara = useMotionTemplate`linear-gradient(to right, transparent, #000 ${pluma}%, #000 calc(100% - ${pluma}%), transparent), linear-gradient(to bottom, transparent, #000 ${pluma}%, #000 calc(100% - ${pluma}%), transparent)`;

  // --- Paso 2 → 3: relevo invisible a la capa de la entrada que se usa en el final aprobado.
  // En el relevo esa capa ocupa exactamente el mismo lugar que la puerta ampliada; luego pasa a "cover" del arco.
  const altoRelevo = (puerta.h * zoomFinal) / inicio.h; // en fracción del marco
  const arribaRelevo = (1 - altoRelevo) / 2;
  const anchoRelevo = (puerta.w * zoomFinal) / inicio.w;
  const izqRelevo = (1 - anchoRelevo) / 2;
  const izqEntrada = useTransform(avance, TRAMO_MARCO, [izqRelevo * 100, 0]);
  const anchoEntrada = useTransform(avance, TRAMO_MARCO, [anchoRelevo * 100, 100]);
  const leftEntrada = useMotionTemplate`${izqEntrada}%`;
  const widthEntrada = useMotionTemplate`${anchoEntrada}%`;
  const posFinal = m.movil ? 0.22 : 0.5; // encuadre vertical del arco final (en el teléfono, el letrero)
  const altoFin = (fin.w * (FOTO_ENTRADA.alto / FOTO_ENTRADA.ancho)) / fin.h;
  const arribaFin = -(altoFin - 1) * posFinal;
  const arribaEntrada = useTransform(avance, TRAMO_MARCO, [arribaRelevo * 100, arribaFin * 100]);
  const altoEntrada = useTransform(avance, TRAMO_MARCO, [altoRelevo * 100, altoFin * 100]);
  const topEntrada = useMotionTemplate`${arribaEntrada}%`;
  const heightEntrada = useMotionTemplate`${altoEntrada}%`;
  const opacidadRelevo = useTransform(avance, [0.52, 0.535], [0, 1]);
  const opacidadEdificio = useTransform(avance, [0.55, 0.57], [1, 0]);

  // --- Lado de la dirección (pasos 1 y 2) y la información final (paso 3)
  const opacidadPortadilla = useTransform(avance, [0, 0.05, 0.5, 0.62], [1, 1, 1, 0]);
  const subirPortadilla = useTransform(avance, [0.5, 0.62], [0, -30]);
  const opacidadInfo = useTransform(avance, [0.72, 0.94], [0, 1]);
  const desplazamientoInfo = useTransform(avance, [0.72, 0.94], [40, 0]);
  const clicsInfo = useTransform(avance, (v) => (v > 0.85 ? "auto" : "none"));

  const info = (
    <div className="llegar-info-contenido">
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
            {pendiente(horario.texto) || !horario.confirmado ? "Consulta el horario por WhatsApp" : horario.texto}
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
  );

  // Con movimiento reducido: sin animación, la foto de la entrada a un lado y la información al otro.
  if (reducido) {
    return (
      <section id="visita" className="llegar llegar-quieta">
        <div className="wrap visit-grid">
          {info}
          <img className="llegar-foto-quieta" src="/img/llegar-entrada.webp" width={1024} height={1536}
            alt="Entrada de Excéntrico Rooftop de noche: puertas de vidrio bajo el logo iluminado" />
        </div>
      </section>
    );
  }

  return (
    <section id="visita" className="llegar" ref={seccion}>
      <div className="llegar-escena">
        <motion.div className="llegar-marco" style={{ x, y, width: ancho, height: alto, borderRadius }}>
          {/* Pasos 1 y 2: el edificio y, dentro de él, la foto de la puerta en su lugar exacto. Se amplían juntos. */}
          <motion.div
            className="llegar-edificio"
            style={{
              scale: zoom,
              x: centrarX,
              y: centrarY,
              opacity: opacidadEdificio,
              transformOrigin: `${centroPuerta.x}px ${centroPuerta.y}px`,
            }}
          >
            <img src="/img/llegar-edificio.webp" width={EDIFICIO.ancho} height={EDIFICIO.alto}
              alt="Edificio Presidente de noche, con el rooftop de Excéntrico iluminado en rojo en los últimos pisos" />
            <motion.img
              className="llegar-puerta"
              src="/img/llegar-entrada.webp"
              alt=""
              aria-hidden="true"
              style={{
                left: puerta.x,
                top: puerta.y,
                width: puerta.w,
                height: puerta.h,
                opacity: opacidadPuerta,
                WebkitMaskImage: mascara,
                maskImage: mascara,
              }}
            />
          </motion.div>
          {/* Paso 3: la misma foto de la puerta, que releva a la anterior en el mismo lugar y luego se adapta al arco */}
          <motion.img className="llegar-entrada" src="/img/llegar-entrada.webp" width={FOTO_ENTRADA.ancho} height={FOTO_ENTRADA.alto}
            alt="Entrada de Excéntrico Rooftop: puertas de vidrio bajo el logo iluminado"
            style={{ opacity: opacidadRelevo, left: leftEntrada, width: widthEntrada, top: topEntrada, height: heightEntrada }} />
        </motion.div>

        {/* Al otro lado del edificio: la dirección en grande (pasos 1 y 2) */}
        <motion.div
          className="llegar-portadilla"
          style={{ opacity: opacidadPortadilla, y: subirPortadilla, left: m.movil ? 0 : inicio.w, top: m.movil ? inicio.y + inicio.h : 0 }}
          aria-hidden="true"
        >
          <p className="eyebrow">Tu visita</p>
          <p className="llegar-portadilla-calle">{ubicacion.calle}</p>
          <p className="llegar-portadilla-lugar">{ubicacion.sector} · {ubicacion.edificio}</p>
        </motion.div>

        {/* Paso 3: la información */}
        <motion.div className="llegar-info" style={{ opacity: opacidadInfo, pointerEvents: clicsInfo, x: m.movil ? 0 : desplazamientoInfo, y: m.movil ? desplazamientoInfo : 0 }}>
          {info}
        </motion.div>
      </div>
    </section>
  );
}
