import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Spotlight from "@/components/ui/spotlight";

// Mixología con plantas amazónicas.
// - Fondo: la barra real (public/img/barra-mixologia.webp), que se acerca despacio al desplazarse.
// - Dos hojas amazónicas en primer plano, como en una foto: desenfocadas, casi negras y sin contornos dibujados.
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

const HOJA = "M100 416 C97 346 22 306 16 206 C10 112 58 44 100 6 C146 46 192 116 184 210 C176 306 103 344 100 416 Z";

// Hoja tropical en primer plano: solo la silueta, rellena con un degradado verde muy oscuro y un leve reflejo dorado.
// Sin nervios ni contornos (se veían dibujos); el desenfoque de mixologia.css la hace parecer una hoja real fuera de foco.
function Hoja({ className }: { className: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={"mix-hoja " + className} viewBox="0 0 200 420" aria-hidden="true">
      <defs>
        <linearGradient id={"hg" + id} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#3a6b48" />
          <stop offset="0.5" stopColor="#1c3d29" />
          <stop offset="1" stopColor="#0b1810" />
        </linearGradient>
        {/* Pliegue central: una mitad más iluminada y la otra en sombra, en vez de nervios dibujados */}
        <linearGradient id={"hp" + id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgba(255, 255, 255, 0.05)" />
          <stop offset="0.49" stopColor="rgba(255, 255, 255, 0.1)" />
          <stop offset="0.51" stopColor="rgba(0, 0, 0, 0.28)" />
          <stop offset="1" stopColor="rgba(0, 0, 0, 0.42)" />
        </linearGradient>
        <radialGradient id={"hl" + id} cx="0.3" cy="0.3" r="0.6">
          <stop offset="0" stopColor="rgba(232, 192, 90, 0.38)" />
          <stop offset="1" stopColor="rgba(232, 192, 90, 0)" />
        </radialGradient>
      </defs>
      <path d={HOJA} fill={`url(#hg${id})`} />
      <path d={HOJA} fill={`url(#hp${id})`} />
      <path d={HOJA} fill={`url(#hl${id})`} />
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

  // Mouse: la tarjeta del video se inclina hacia el puntero y las hojas se desplazan un poco (profundidad).
  const px = useMotionValue(0); // -0.5 a 0.5
  const py = useMotionValue(0);
  const suaveX = useSpring(px, { stiffness: 90, damping: 16 });
  const suaveY = useSpring(py, { stiffness: 90, damping: 16 });
  const giroY = useTransform(suaveX, (v) => v * 10);
  const giroX = useTransform(suaveY, (v) => v * -8);
  const hojasX = useTransform(suaveX, (v) => v * -22);
  const hojasY = useTransform(suaveY, (v) => v * -14);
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
