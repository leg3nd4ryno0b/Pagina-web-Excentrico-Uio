// Tarjeta que se inclina en 3D hacia el cursor, con un brillo que sigue al puntero.
// Basada en "Tilt Card" de 21st.dev (https://21st.dev/@my/components/tilt-card). Su código no se pudo descargar
// (límite diario gratuito de 21st), así que se escribió aquí siguiendo su descripción: inclinación hacia el
// cursor con resorte, brillo suave, plana en pantallas táctiles y con "reducir movimiento".

import type { HTMLAttributes, PointerEvent, ReactNode } from "react";
import { motion, useMotionTemplate, useReducedMotion, useSpring } from "motion/react";

const RESORTE = { stiffness: 220, damping: 20, mass: 0.4 };

type Props = Omit<HTMLAttributes<HTMLDivElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> & {
  /** Inclinación máxima, en grados. */
  maximo?: number;
  children?: ReactNode;
};

export default function TarjetaInclinable({ maximo = 8, className, children, ...props }: Props) {
  const reducido = useReducedMotion();
  const rotX = useSpring(0, RESORTE);
  const rotY = useSpring(0, RESORTE);
  const brilloX = useSpring(50, RESORTE);
  const brilloY = useSpring(50, RESORTE);
  const brilloOpacidad = useSpring(0, RESORTE);
  const brillo = useMotionTemplate`radial-gradient(260px circle at ${brilloX}% ${brilloY}%, color-mix(in srgb, var(--c-marfil) 14%, transparent), transparent 65%)`;

  const alMover = (e: PointerEvent<HTMLDivElement>) => {
    if (reducido || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0 a 1
    const py = (e.clientY - r.top) / r.height;
    rotY.set((px - 0.5) * 2 * maximo);
    rotX.set(-(py - 0.5) * 2 * maximo);
    brilloX.set(px * 100);
    brilloY.set(py * 100);
    brilloOpacidad.set(1);
  };
  const soltar = () => {
    rotX.set(0);
    rotY.set(0);
    brilloOpacidad.set(0);
  };

  return (
    <motion.div
      className={"inclinable" + (className ? " " + className : "")}
      style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
      onPointerMove={alMover}
      onPointerLeave={soltar}
      {...props}
    >
      {children}
      <motion.span aria-hidden="true" className="inclinable-brillo" style={{ background: brillo, opacity: brilloOpacidad }} />
    </motion.div>
  );
}
