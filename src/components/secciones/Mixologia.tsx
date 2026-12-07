import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import CopaLiquida, { type Coctel } from "@/components/ui/copa-liquida";
import Spotlight from "@/components/ui/spotlight";

// Mixología con plantas amazónicas.
// - Fondo: la barra real (public/img/barra-mixologia.webp), que se acerca despacio al desplazarse.
// - Hojas amazónicas en los bordes que se mecen y se mueven con el mouse (profundidad).
// - Un vaso sobre la barra: se llena al llegar a la sección. Al elegir un cóctel, se vacía y se vuelve a llenar
//   con el color de ese cóctel y su decoración. El líquido se inclina hacia donde está el mouse.
// - Si nadie toca nada, los cócteles se turnan solos cada 5 s (se detiene al primer toque o al pasar el mouse).
// Con "reducir movimiento": sin turnos automáticos, sin olas ni burbujas, el vaso lleno y quieto.

const COCTELES: Coctel[] = [
  { id: "bloody", nombre: "Bloody Mary", tipo: "Cóctel", descripcion: "Con ishpingo, jamón serrano y tomate cherry.", color: "#9b1c22", claro: "#d4464b" },
  { id: "raices", nombre: "Raíces del Valle", tipo: "Mocktail", descripcion: "Pulpa de ovo, agua de kéfir y soda de toronja.", color: "#e0783f", claro: "#f4a874" },
  { id: "colmena", nombre: "Flor de Colmena", tipo: "Mocktail", descripcion: "Decorado con panal real.", color: "#d99c2b", claro: "#f2cc6e" },
];

const LLENO = 0.74; // nivel del vaso lleno (deja ver el borde y la decoración)
const TURNO_MS = 5000;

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
  const enVista = useInView(seccion, { amount: 0.5 });
  const [activo, setActivo] = useState(0);
  const [tocado, setTocado] = useState(false);
  const coctel = COCTELES[activo];

  // Nivel del líquido: vacío hasta que la sección se ve; luego se llena.
  const nivel = useMotionValue(reducido ? LLENO : 0);
  const lleno = useRef(false);
  useEffect(() => {
    if (!enVista || lleno.current) return;
    lleno.current = true;
    if (reducido) return void nivel.set(LLENO);
    // El primer llenado también se sirve con chorro
    window.setTimeout(() => setVertiendo(true), 200);
    animate(nivel, LLENO, { duration: 1.8, ease: [0.3, 0.6, 0.4, 1], delay: 0.35 }).then(() => setVertiendo(false));
  }, [enVista, reducido, nivel]);

  // Cambiar de cóctel: el vaso baja, cambia de color y se vuelve a llenar.
  // Si se pasa el mouse por varios seguidos, no se amontonan: termina el servido y sirve el último elegido.
  const actual = useRef(0);
  const destino = useRef(0);
  const sirviendo = useRef(false);
  const [vertiendo, setVertiendo] = useState(false);
  const servir = () => {
    if (sirviendo.current || destino.current === actual.current) return;
    sirviendo.current = true;
    animate(nivel, 0.1, { duration: 0.4, ease: "easeIn" }).then(() => {
      actual.current = destino.current;
      setActivo(destino.current);
      setVertiendo(true);
      animate(nivel, LLENO, { duration: 1.3, ease: [0.3, 0.6, 0.4, 1] }).then(() => {
        setVertiendo(false);
        sirviendo.current = false;
        servir();
      });
    });
  };
  const elegir = (i: number, porUsuario: boolean) => {
    if (porUsuario) setTocado(true);
    destino.current = i;
    if (reducido) {
      actual.current = i;
      return setActivo(i);
    }
    servir();
  };

  // Turnos automáticos mientras nadie interactúa y la sección está a la vista.
  useEffect(() => {
    if (reducido || tocado || !enVista) return;
    const t = window.setTimeout(() => elegir((actual.current + 1) % COCTELES.length, false), TURNO_MS);
    return () => window.clearTimeout(t);
  }, [activo, tocado, enVista, reducido]);

  // Mouse: el líquido se inclina hacia el lado contrario (como al mover un vaso) y las hojas se desplazan.
  const px = useMotionValue(0); // -0.5 a 0.5
  const py = useMotionValue(0);
  const suaveX = useSpring(px, { stiffness: 90, damping: 14 });
  const suaveY = useSpring(py, { stiffness: 90, damping: 14 });
  const inclinacion = useTransform(suaveX, (v) => -v * 16);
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
        width={1360}
        height={1020}
        loading="lazy"
        alt="La barra de Excéntrico: estanterías doradas iluminadas llenas de botellas, barra de mármol negro con luz roja, taburetes de terciopelo y una escultura blanca"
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
        <div className="mix-vaso" onClick={() => elegir((actual.current + 1) % COCTELES.length, true)} title="Toca el vaso para servir otro cóctel">
          <div className="mix-halo" aria-hidden="true" />
          <CopaLiquida coctel={coctel} nivel={nivel} inclinacion={inclinacion} vertiendo={vertiendo} />
        </div>

        <div className="mix-texto">
          <p className="eyebrow">Barra de Katherine Romero</p>
          <h2 className="section-title">Mixología con plantas amazónicas</h2>
          <p className="lead mix-lead">Ingredientes amazónicos y fermentados naturales, sin desperdicio.</p>
          <ul className="drink-list mix-lista" aria-label="Elige un cóctel para servirlo en el vaso">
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
