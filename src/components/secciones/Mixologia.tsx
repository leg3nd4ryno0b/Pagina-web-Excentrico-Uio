import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Spotlight from "@/components/ui/spotlight";

// Mixología con plantas amazónicas.
// - Fondo: la barra real (public/img/barra-mixologia.webp), que se acerca despacio al desplazarse.
// - Hojas amazónicas en los bordes que se mecen y se mueven con el mouse (profundidad).
// - Al centro, el cóctel elegido en video: bucles de 4 s renderizados en Unreal Engine (Path Tracer) a partir de la
//   foto real del Bloody Mary y del estilo de fotos del local (ver docs/cocteles-unreal-v2.md). La tarjeta se inclina
//   un poco hacia el mouse. Al elegir otro cóctel, su video aparece encima con un fundido.
// - Si nadie toca nada, los cócteles se turnan solos cada 6 s (se detiene al primer toque o al pasar el mouse).
// Con "reducir movimiento": sin turnos automáticos ni video; se muestra la imagen fija de cada cóctel.

type Coctel = { id: string; nombre: string; tipo: string; descripcion: string; color: string };

// Colores tomados de los renders aprobados (el halo detrás del video y la gota de la lista).
const COCTELES: Coctel[] = [
  { id: "bloody", nombre: "Bloody Mary", tipo: "Cóctel", descripcion: "Con ishpingo, jamón serrano y tomate cherry.", color: "#e8a23c" },
  { id: "raices", nombre: "Raíces del Valle", tipo: "Mocktail", descripcion: "Pulpa de ovo, agua de kéfir y soda de toronja.", color: "#f0a848" },
  { id: "colmena", nombre: "Flor de Colmena", tipo: "Mocktail", descripcion: "Decorado con panal real.", color: "#c98a1e" },
];

const TURNO_MS = 6000;

// Hoja amazónica (tipo costilla de Adán simplificada): silueta, nervio central y nervios laterales.
function Hoja({ className }: { className: string }) {
  return (
    <svg className={"mix-hoja " + className} viewBox="0 0 120 260" aria-hidden="true">
      <path d="M60 255 C58 200 10 170 12 110 C14 55 48 18 60 4 C72 18 106 55 108 110 C110 170 62 200 60 255 Z" className="mix-hoja-lamina" />
      <path d="M60 252 L60 12" className="mix-hoja-nervio" />
      {[40, 70, 100, 130, 160, 190].map((y, i) => (
        <g key={y} className="mix-hoja-nervio">
          <path d={`M60 ${y + 10} Q${36 - i} ${y} ${22 + i * 2} ${y - 14}`} />
          <path d={`M60 ${y + 10} Q${84 + i} ${y} ${98 - i * 2} ${y - 14}`} />
        </g>
      ))}
    </svg>
  );
}

export default function Mixologia() {
  const seccion = useRef<HTMLElement>(null);
  const reducido = useReducedMotion();
  const enVista = useInView(seccion, { amount: 0.4 });
  const [activo, setActivo] = useState(0);
  const [tocado, setTocado] = useState(false);
  const coctel = COCTELES[activo];

  // Solo se reproduce el video del cóctel elegido, y solo mientras la sección se ve.
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === activo && enVista && !reducido) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [activo, enVista, reducido]);

  const elegir = (i: number, porUsuario: boolean) => {
    if (porUsuario) setTocado(true);
    setActivo(i);
  };

  // Turnos automáticos mientras nadie interactúa y la sección está a la vista.
  useEffect(() => {
    if (reducido || tocado || !enVista) return;
    const t = window.setTimeout(() => setActivo((a) => (a + 1) % COCTELES.length), TURNO_MS);
    return () => window.clearTimeout(t);
  }, [activo, tocado, enVista, reducido]);

  // Mouse: la tarjeta del video se inclina hacia el puntero y las hojas se desplazan.
  const px = useMotionValue(0); // -0.5 a 0.5
  const py = useMotionValue(0);
  const suaveX = useSpring(px, { stiffness: 90, damping: 16 });
  const suaveY = useSpring(py, { stiffness: 90, damping: 16 });
  const giroY = useTransform(suaveX, (v) => v * 10);
  const giroX = useTransform(suaveY, (v) => v * -8);
  const hojasX = useTransform(suaveX, (v) => v * -26);
  const hojasY = useTransform(suaveY, (v) => v * -18);
  const alMover = (e: PointerEvent<HTMLElement>) => {
    if (reducido || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const soltar = () => {
    px.set(0);
    py.set(0);
  };

  // Fondo: la foto se acerca un poco mientras la sección cruza la pantalla.
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start end", "end start"] });
  const zoomFondo = useTransform(scrollYProgress, [0, 1], reducido ? [1.05, 1.05] : [1.16, 1.02]);

  return (
    <section
      className={"mix mix-wow" + (enVista ? " en-vista" : "")}
      id="mixologia"
      ref={seccion}
      onPointerMove={alMover}
      onPointerLeave={soltar}
      style={{ ["--color-coctel" as string]: coctel.color }}
    >
      <motion.img
        className="mix-fondo"
        src="/img/barra-mixologia.webp"
        width={1195}
        height={896}
        loading="lazy"
        alt="La barra de Excéntrico: estanterías doradas iluminadas llenas de botellas, barra de mármol negro con luz roja, taburetes de terciopelo vino, una escultura blanca y paredes de madera"
        style={{ scale: zoomFondo }}
      />
      <div className="mix-velo" aria-hidden="true" />

      <motion.div className="mix-hojas" style={{ x: hojasX, y: hojasY }} aria-hidden="true">
        <Hoja className="h1" />
        <Hoja className="h2" />
        <Hoja className="h3" />
        <Hoja className="h4" />
      </motion.div>

      <div className="wrap mix-escena">
        <div
          className="mix-vaso"
          onClick={() => elegir((activo + 1) % COCTELES.length, true)}
          title="Toca para ver otro cóctel"
        >
          <div className="mix-halo" aria-hidden="true" />
          <motion.div className="mix-video" style={{ rotateX: giroX, rotateY: giroY }}>
            {COCTELES.map((c, i) => (
              <video
                key={c.id}
                ref={(el) => {
                  videos.current[i] = el;
                }}
                className={i === activo ? "visible" : ""}
                poster={`/video/cocteles/${c.id}.jpg`}
                muted
                loop
                playsInline
                preload={i === activo ? "auto" : "metadata"}
                aria-hidden={i !== activo}
                aria-label={i === activo ? `${c.nombre} servido sobre la barra de mármol negro` : undefined}
              >
                <source src={`/video/cocteles/${c.id}.webm`} type="video/webm" />
                <source src={`/video/cocteles/${c.id}.mp4`} type="video/mp4" />
              </video>
            ))}
          </motion.div>
        </div>

        <div className="mix-texto">
          <p className="eyebrow">Barra de Katherine Romero</p>
          <h2 className="section-title">Mixología con plantas amazónicas</h2>
          <p className="lead mix-lead">Ingredientes amazónicos y fermentados naturales, sin desperdicio.</p>
          <ul className="drink-list mix-lista" aria-label="Elige un cóctel para verlo">
            {COCTELES.map((c, i) => (
              <Spotlight como="li" tamano={220} key={c.id} className={i === activo ? "activo" : ""}>
                <button
                  type="button"
                  aria-pressed={i === activo}
                  onClick={() => elegir(i, true)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && elegir(i, true)}
                >
                  <span className="mix-gota" style={{ background: c.color, color: c.color }} aria-hidden="true" />
                  <span className="mix-nombre">
                    <strong>{c.nombre}</strong>
                    <small>{c.tipo}</small>
                  </span>
                  <span className="mix-desc">{c.descripcion}</span>
                </button>
              </Spotlight>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
