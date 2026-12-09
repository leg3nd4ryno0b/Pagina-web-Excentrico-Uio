import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { restaurante, pendiente } from "@/data/restaurante";
import BotonMagnetico from "@/components/ui/boton-magnetico";

// "Cómo llegar" ocupa una pantalla y su animación se reproduce SOLA al llegar a ella (no depende del scroll):
//   1. El edificio completo ocupa un lado a toda la altura (en el teléfono, todo el ancho) y al otro lado va la dirección.
//   2. Acercamiento continuo hacia la entrada, con tres fotos encajadas una dentro de otra (edificio → planta baja de
//      cerca → puerta), cada una en el lugar exacto de la anterior y a su misma escala: crecen juntas y la siguiente
//      aparece desde la puerta hacia afuera, así no se nota el cambio de foto.
//   3. Sin cambiar de forma (rectángulo, sin arco), la imagen se reduce a un rectángulo simétrico en la página
//      mientras sigue acercándose a las puertas. Las letras de la derecha cambian durante el paso 2, a la vez que el edificio.
// Se reproduce una vez por visita; si se vuelve a la sección, queda en el estado final.
// Los botones (Google Maps y Llamar) están visibles desde el primer momento, y un toque en la imagen salta al final.
// En teléfonos bajos el rectángulo final se achica lo necesario para que la información y los botones quepan enteros.
// Imágenes: public/img/llegar-edificio.webp, llegar-cerca.webp y llegar-entrada.webp.

// Guion de la animación (en segundos) y en qué punto del avance (0 → 1) está cada parada.
// avance 0 = edificio, 0.5 = puerta llenando el marco, 1 = final con la información.
const GUION = {
  // Total 2,5 s (antes 4,65 s): se ve completo sin hacer esperar
  verEdificio: 0.4, // el edificio quieto antes de acercarse
  acercarse: 1.4, // del edificio a la puerta
  verPuerta: 0.1, // un respiro frente a la puerta
  alFinal: 0.6, // el rectángulo se reduce y se centra mientras se acerca a las puertas
};

// Las tres fotos (px) y dónde cae cada una dentro de la anterior (px de la anterior).
// Las dos cercanas NO son fotos aparte: salen de la del edificio. Se recortó la planta baja (169, 368, 802 × 1002 px
// del edificio), se amplió ×4 con IA sin recomponer (comprobado con OpenCV: desvío medio 0,24 px) y de esa ampliación
// salen llegar-cerca.webp (reducida a ×2) y llegar-entrada.webp (recorte de la entrada a ×4). Por eso coinciden al
// píxel y el paso de una a otra no se nota. SI CAMBIAS ALGUNA FOTO, HAY QUE REHACER LAS OTRAS Y ESTOS RECTÁNGULOS.
const EDIFICIO = { ancho: 1122, alto: 1402 };
const CERCA_EN_EDIFICIO = { x: 169, y: 368, ancho: 802, alto: 1002 }; // llegar-cerca.webp
const FOTO_CERCA = { ancho: 1604, alto: 2004 };
const PUERTA_EN_CERCA = { x: 524, y: 1110, ancho: 520, alto: 780 }; // llegar-entrada.webp, en px de la foto de cerca
// Centro de la entrada dentro de la foto de cerca (%), desde donde aparece esa foto.
const ENTRADA_EN_CERCA = {
  x: ((PUERTA_EN_CERCA.x + PUERTA_EN_CERCA.ancho / 2) / FOTO_CERCA.ancho) * 100,
  y: ((PUERTA_EN_CERCA.y + PUERTA_EN_CERCA.alto / 2) / FOTO_CERCA.alto) * 100,
};
// La puerta en px del edificio, encadenando los dos calces.
const kCerca = CERCA_EN_EDIFICIO.ancho / FOTO_CERCA.ancho;
const kCercaY = CERCA_EN_EDIFICIO.alto / FOTO_CERCA.alto;
const PUERTA_EN_EDIFICIO = {
  x: CERCA_EN_EDIFICIO.x + PUERTA_EN_CERCA.x * kCerca,
  y: CERCA_EN_EDIFICIO.y + PUERTA_EN_CERCA.y * kCercaY,
  ancho: PUERTA_EN_CERCA.ancho * kCerca,
  alto: PUERTA_EN_CERCA.alto * kCercaY,
};
const FOTO_ENTRADA = { ancho: 1040, alto: 1560 };
// Acercamiento extra hacia las puertas de vidrio en el paso 3, y hacia dónde (en % de la foto de la entrada).
const ZOOM_EXTRA = 1.3;
const PUERTAS_EN_ENTRADA = "50% 60%";

type Medidas = { w: number; h: number; movil: boolean };

const BARRA_MOVIL = 56; // la barra fija de abajo en el teléfono
const ALTO_PORTADILLA_MOVIL = 210; // lo que necesita la dirección con sus botones bajo el edificio, en el teléfono

export default function Visita() {
  const { ubicacion, contacto, horario } = restaurante;
  const seccion = useRef<HTMLElement>(null);
  const reducido = useReducedMotion();
  const [m, setM] = useState<Medidas>({ w: 1440, h: 900, movil: false });
  // Alto real de la información final, para que en el teléfono quepa entera (se mide, no se adivina).
  const refInfo = useRef<HTMLDivElement>(null);
  const [altoInfo, setAltoInfo] = useState(420);
  useLayoutEffect(() => {
    const el = refInfo.current;
    if (!el) return;
    const medir = () => setAltoInfo(el.scrollHeight);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const control = useRef<ReturnType<typeof animate> | undefined>(undefined);

  useEffect(() => {
    // Ancho sin la barra de desplazamiento vertical (clientWidth): así los márgenes calculados quedan exactos.
    const medir = () => setM({ w: document.documentElement.clientWidth, h: window.innerHeight, movil: window.innerWidth <= 860 });
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  // El avance lo mueve el tiempo, no el scroll: arranca cuando la sección está casi entera en pantalla.
  const avance = useMotionValue(0);
  // En computadora la animación TERMINA al llegar a la puerta (avance 0.5): la puerta llena la imagen a la izquierda
  // y la información queda a la derecha (pedido expreso: "tiene que quedar así, hasta ahí").
  // En el teléfono sigue hasta 1: la imagen se reduce para que la información y los botones quepan debajo.
  const movilRef = useRef(m.movil);
  movilRef.current = m.movil;
  const meta = () => (movilRef.current ? 1 : 0.5);
  useEffect(() => {
    const el = seccion.current;
    if (!el || reducido) return;
    const io = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (movilRef.current) {
          const total = GUION.verEdificio + GUION.acercarse + GUION.verPuerta + GUION.alFinal;
          const t1 = GUION.verEdificio / total;
          const t2 = (GUION.verEdificio + GUION.acercarse) / total;
          const t3 = (GUION.verEdificio + GUION.acercarse + GUION.verPuerta) / total;
          control.current = animate(avance, [0, 0, 0.5, 0.5, 1], {
            duration: total,
            times: [0, t1, t2, t3, 1],
            // Acercamiento y paso al final con arranque y llegada suaves; las pausas, quietas.
            ease: ["linear", "easeInOut", "linear", "easeInOut"],
          });
        } else {
          const total = GUION.verEdificio + GUION.acercarse;
          control.current = animate(avance, [0, 0, 0.5], {
            duration: total,
            times: [0, GUION.verEdificio / total, 1],
            ease: ["linear", "easeInOut"],
          });
        }
      },
      { threshold: 0.85 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      control.current?.stop();
    };
  }, [reducido, avance]);

  // Un toque en la imagen salta al final (para quien tiene prisa).
  const saltarAlFinal = () => {
    if (avance.get() >= meta()) return;
    control.current?.stop();
    control.current = animate(avance, meta(), { duration: 0.9, ease: "easeInOut" });
  };

  // --- Marco de la imagen (en px): del edificio completo a un lado → rectángulo final centrado
  const razon = EDIFICIO.ancho / EDIFICIO.alto;
  const cabecera = m.movil ? 62 : 68;
  // Paso 1: edificio entero, sin espacios a los lados.
  // En escritorio empieza bajo la barra de arriba para que no tape la azotea roja.
  const altoEscritorio = m.h - cabecera;
  const inicio = m.movil
    ? { x: 0, y: cabecera, w: m.w, h: Math.max(200, Math.min(m.w / razon, m.h * 0.62, m.h - cabecera - BARRA_MOVIL - ALTO_PORTADILLA_MOVIL)) }
    : { x: 0, y: cabecera, w: Math.min(altoEscritorio * razon, m.w * 0.55), h: altoEscritorio };

  // Paso 3: el MISMO rectángulo de la puerta (misma proporción que el marco del paso 1, sin arco), más pequeño
  // y simétrico en la página:
  // - Escritorio: rectángulo + espacio + información forman un bloque centrado (mismo margen a izquierda y derecha),
  //   y el rectángulo queda centrado en vertical bajo la barra de arriba (mismo aire arriba y abajo).
  // - Teléfono: centrado de lado a lado, arriba; su alto es lo que sobra tras la información (96 px a 30 % de la pantalla).
  const proporcion = inicio.w / inicio.h;
  const separacion = Math.min(110, Math.max(48, m.w * 0.06));
  const altoFinalEscritorio = altoEscritorio * 0.8;
  const anchoFinalEscritorio = altoFinalEscritorio * proporcion;
  // En computadora la animación termina con el marco grande a la izquierda (avance 0.5): la información usa el espacio
  // que queda a su derecha, con 48 px de margen al borde (antes se salía de la pantalla en ventanas de ~1100 px).
  const anchoInfo = Math.min(m.w * 0.42, 620, m.w - inicio.w - separacion - 48);
  const margenEscritorio = (m.w - (anchoFinalEscritorio + separacion + anchoInfo)) / 2;
  const arribaMovil = cabecera + 10;
  const altoFinalMovil = Math.max(96, Math.min(m.h * 0.3, m.h - arribaMovil - 14 - altoInfo - BARRA_MOVIL - 6));
  const anchoFinalMovil = Math.min(m.w * 0.9, altoFinalMovil * proporcion);
  const fin = m.movil
    ? { x: (m.w - anchoFinalMovil) / 2, y: arribaMovil, w: anchoFinalMovil, h: altoFinalMovil }
    : { x: margenEscritorio, y: cabecera + (altoEscritorio - altoFinalEscritorio) / 2, w: anchoFinalEscritorio, h: altoFinalEscritorio };

  // Tramos del avance: 0 → 0.5 acercamiento a la puerta (no cambia); 0.5 → 1 el rectángulo se reduce y centra
  // mientras la imagen sigue acercándose a la puerta.
  const TRAMO_ZOOM = [0, 0.5];
  const TRAMO_MARCO = [0.5, 1];
  const x = useTransform(avance, TRAMO_MARCO, [inicio.x, fin.x]);
  const y = useTransform(avance, TRAMO_MARCO, [inicio.y, fin.y]);
  const ancho = useTransform(avance, TRAMO_MARCO, [inicio.w, fin.w]);
  const alto = useTransform(avance, TRAMO_MARCO, [inicio.h, fin.h]);

  // --- Paso 1 → 2: acercamiento continuo (igual que antes)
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
  // Escala exponencial: la velocidad del acercamiento se siente constante (como caminar hacia la puerta).
  const zoomLog = useTransform(avance, TRAMO_ZOOM, [0, Math.log(zoomFinal)]);
  const zoom = useTransform(zoomLog, (v) => Math.exp(v));
  // A la vez, la puerta se lleva al centro del marco, en proporción al zoom ya hecho.
  const fraccion = useTransform(zoom, (s) => (s - 1) / (zoomFinal - 1));
  const centrarX = useTransform(fraccion, (f) => f * (inicio.w / 2 - centroPuerta.x));
  const centrarY = useTransform(fraccion, (f) => f * (inicio.h / 2 - centroPuerta.y));
  // La foto de cerca (planta baja) aparece desde la entrada hacia afuera: un círculo difuminado que se agranda con el
  // acercamiento, así lo que no coincide con el edificio (letreros vecinos, poste) ya salió de cuadro cuando se ve.
  const cerca = {
    x: ox + CERCA_EN_EDIFICIO.x * c,
    y: oy + CERCA_EN_EDIFICIO.y * c,
    w: CERCA_EN_EDIFICIO.ancho * c,
    h: CERCA_EN_EDIFICIO.alto * c,
  };
  // Cada foto entra antes de que la anterior pierda nitidez (las de cerca tienen ×2 y ×4 de resolución).
  const opacidadCerca = useTransform(zoom, [1.1, 1.45], [0, 1]);
  const radioCerca = useTransform(zoom, [1.1, 2], [30, 170]);
  const mascaraCerca = useMotionTemplate`radial-gradient(ellipse ${radioCerca}% ${radioCerca}% at ${ENTRADA_EN_CERCA.x}% ${ENTRADA_EN_CERCA.y}%, #000 45%, transparent 100%)`;
  // La foto de la puerta aparece después, con bordes difuminados que se cierran al llegar.
  const opacidadPuerta = useTransform(zoom, [Math.min(1.9, zoomFinal * 0.45), Math.min(2.4, zoomFinal * 0.56)], [0, 1]);
  const pluma = useTransform(zoom, [zoomFinal * 0.55, zoomFinal * 0.97], [14, 0]);
  const mascara = useMotionTemplate`linear-gradient(to right, transparent, #000 ${pluma}%, #000 calc(100% - ${pluma}%), transparent), linear-gradient(to bottom, transparent, #000 ${pluma}%, #000 calc(100% - ${pluma}%), transparent)`;

  // --- Paso 2 → 3: relevo invisible a una capa propia con la foto de la entrada, en el mismo lugar que la puerta ampliada.
  // Como el rectángulo conserva su proporción, la capa se queda con las mismas medidas (en % del marco): la imagen no se
  // deforma ni se descuadra al reducirse. Encima, un acercamiento extra suave hacia las puertas de vidrio.
  const relevo = {
    left: ((1 - (puerta.w * zoomFinal) / inicio.w) / 2) * 100 + "%",
    width: ((puerta.w * zoomFinal) / inicio.w) * 100 + "%",
    top: ((1 - (puerta.h * zoomFinal) / inicio.h) / 2) * 100 + "%",
    height: ((puerta.h * zoomFinal) / inicio.h) * 100 + "%",
  };
  const zoomExtra = useTransform(avance, TRAMO_MARCO, [1, ZOOM_EXTRA]);
  const opacidadRelevo = useTransform(avance, [0.5, 0.505], [0, 1]);
  const opacidadEdificio = useTransform(avance, [0.505, 0.52], [1, 0]);

  // --- Las letras de la derecha cambian AL MISMO TIEMPO que el acercamiento (mismo tramo 0 → 0.5):
  // la dirección en grande se va en la primera mitad y la información llega en la segunda.
  const opacidadPortadilla = useTransform(avance, [0, 0.25], [1, 0]);
  const subirPortadilla = useTransform(avance, [0, 0.25], [0, -24]);
  const opacidadInfo = useTransform(avance, [0.25, 0.5], [0, 1]);
  const desplazamientoInfo = useTransform(avance, [0.25, 0.5], [24, 0]);
  // La información acompaña al rectángulo: al costado en escritorio, debajo en el teléfono.
  const izquierdaInfo = useTransform([x, ancho], ([px, pw]: number[]) => px + pw + separacion);
  const arribaInfo = useTransform([y, alto], ([py, ph]: number[]) => py + ph + 14);
  const clicsInfo = useTransform(avance, (v) => (v > 0.4 ? "auto" : "none"));
  const clicsPortadilla = useTransform(avance, (v) => (v < 0.2 ? "auto" : "none"));

  // Con enfocables = false (copia de la portadilla) no se alcanzan con el teclado: ya están en la información.
  const botones = (enfocables = true) => (
    <div className="visit-actions">
      <BotonMagnetico className="btn btn-primary" href={ubicacion.mapa} target="_blank" rel="noopener" tabIndex={enfocables ? undefined : -1}>Abrir en Google Maps</BotonMagnetico>
      <a className="btn btn-ghost" href={contacto.telefono_enlace} tabIndex={enfocables ? undefined : -1}>Llamar al local</a>
    </div>
  );

  const info = (
    <div className="llegar-info-contenido" ref={refInfo}>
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
        <li className="visit-reservas">
          <span className="visit-label">Reservas</span>
          <span className="visit-value">
            <a className="link-draw" href={contacto.telefono_enlace}>{contacto.telefono}</a>
          </span>
        </li>
      </ul>
      {botones()}
    </div>
  );

  // Con movimiento reducido: sin animación, la foto de la entrada a un lado y la información al otro.
  if (reducido) {
    return (
      <section id="visita" className="llegar llegar-quieta">
        <div className="wrap visit-grid">
          {info}
          <img className="llegar-foto-quieta" src="/img/llegar-entrada.webp" width={FOTO_ENTRADA.ancho} height={FOTO_ENTRADA.alto}
            alt="Entrada de Excéntrico Rooftop de noche: puertas de vidrio bajo el logo iluminado" />
        </div>
      </section>
    );
  }

  return (
    <section id="visita" className="llegar" ref={seccion}>
      <div className="llegar-escena">
        <motion.div className="llegar-marco" style={{ x, y, width: ancho, height: alto }}
          onClick={saltarAlFinal} title="Toca para ver la información">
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
              src="/img/llegar-cerca.webp"
              alt=""
              aria-hidden="true"
              style={{
                left: cerca.x,
                top: cerca.y,
                width: cerca.w,
                height: cerca.h,
                opacity: opacidadCerca,
                WebkitMaskImage: mascaraCerca,
                maskImage: mascaraCerca,
              }}
            />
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
          {/* Paso 3: la misma foto de la puerta, que releva a la anterior en el mismo lugar y se sigue acercando a las puertas */}
          <motion.img className="llegar-entrada" src="/img/llegar-entrada.webp" width={FOTO_ENTRADA.ancho} height={FOTO_ENTRADA.alto}
            alt="Entrada de Excéntrico Rooftop: puertas de vidrio bajo el logo iluminado"
            style={{ opacity: opacidadRelevo, ...relevo, scale: zoomExtra, transformOrigin: PUERTAS_EN_ENTRADA }} />
        </motion.div>

        {/* Al otro lado del edificio: la dirección en grande (pasos 1 y 2) */}
        <motion.div
          className="llegar-portadilla"
          style={{ opacity: opacidadPortadilla, y: subirPortadilla, pointerEvents: clicsPortadilla, left: m.movil ? 0 : inicio.w, top: m.movil ? inicio.y + inicio.h : 0 }}
          aria-hidden="true"
        >
          <p className="eyebrow">Tu visita</p>
          <p className="llegar-portadilla-calle">{ubicacion.calle}</p>
          <p className="llegar-portadilla-lugar">{ubicacion.sector} · {ubicacion.edificio}</p>
          {/* Los mismos botones del final, ya desde el principio: no hay que esperar la animación.
              (Para lectores de pantalla y teclado cuentan los de la información final.) */}
          <div className="llegar-portadilla-botones">{botones(false)}</div>
        </motion.div>

        {/* Paso 3: la información */}
        <motion.div
          className="llegar-info"
          style={{
            opacity: opacidadInfo,
            pointerEvents: clicsInfo,
            x: m.movil ? 0 : desplazamientoInfo,
            y: m.movil ? desplazamientoInfo : 0,
            // Siempre las cuatro medidas: al pasar de escritorio a teléfono no deben quedar restos de la otra disposición.
            ...(m.movil
              ? { top: arribaInfo, left: "5vw", right: "5vw", width: "auto" }
              : { top: 0, left: izquierdaInfo, right: "auto", width: anchoInfo }),
          }}
        >
          {info}
        </motion.div>
      </div>
    </section>
  );
}
