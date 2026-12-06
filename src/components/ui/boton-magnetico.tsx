// Botón magnético, adaptado de "Magnetic Button" de 21st.dev
// (Hirael, MIT, Mohammad Shehadeh: https://21st.dev/@mohammadshehadeh/components/magnetic-button).
// Con el mouse encima, el botón se inclina hacia el cursor y vuelve con un resorte al salir.
// Cambios respecto al original: sin @radix-ui/react-slot (se elige la etiqueta con `como`: enlace o botón),
// solo reacciona al mouse (en pantallas táctiles queda quieto), respeta "reducir movimiento" y usa
// las clases .btn del sitio en lugar de los estilos de shadcn.

import type { ComponentPropsWithoutRef, PointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";

const RESORTE = { stiffness: 200, damping: 15, mass: 0.1 };

type Comun = {
  /** Fuerza de atracción: fracción de la distancia del cursor al centro (0.3 = sutil). */
  fuerza?: number;
};
type ComoEnlace = Comun & { como?: "a" } & ComponentPropsWithoutRef<typeof motion.a>;
type ComoBoton = Comun & { como: "button" } & ComponentPropsWithoutRef<typeof motion.button>;

export default function BotonMagnetico({ fuerza = 0.3, como = "a", ...props }: ComoEnlace | ComoBoton) {
  const reducido = useReducedMotion();
  const x = useSpring(0, RESORTE);
  const y = useSpring(0, RESORTE);

  const alMover = (e: PointerEvent<HTMLElement>) => {
    if (reducido || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * fuerza);
    y.set((e.clientY - (r.top + r.height / 2)) * fuerza);
  };
  const soltar = () => {
    x.set(0);
    y.set(0);
  };

  const comunes = {
    "data-magnetico": "",
    onPointerMove: alMover,
    onPointerLeave: soltar,
    onBlur: soltar,
    style: { x, y, ...(props.style ?? {}) },
  };

  if (como === "button") {
    const { style: _s, ...resto } = props as ComponentPropsWithoutRef<typeof motion.button>;
    return <motion.button {...resto} {...comunes} />;
  }
  const { style: _s, ...resto } = props as ComponentPropsWithoutRef<typeof motion.a>;
  return <motion.a {...resto} {...comunes} />;
}
