// Luz que sigue al cursor, adaptada de "Spotlight" de 21st.dev
// (https://21st.dev/@kevingirelli/components/spotlight).
// Una luz dorada suave va detrás del contenido siguiendo al mouse, y el borde más cercano se ilumina un poco.
// Solo actualiza dos variables CSS por cuadro (nada se vuelve a dibujar en React). Las pantallas táctiles la omiten;
// con el teclado, enfocar algo dentro también la enciende.
// Cambios respecto al original: sin @radix-ui/react-slot (se elige la etiqueta con `como`), color dorado del sitio
// y estilos en sitio.css (.spotlight*) en lugar de clases de Tailwind.

import { useEffect, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type PointerEvent, type ReactNode } from "react";

const MASCARA_BORDE = "linear-gradient(var(--c-negro) 0 0) content-box, linear-gradient(var(--c-negro) 0 0)";

type Props = HTMLAttributes<HTMLElement> & {
  /** Etiqueta del contenedor: div, ul, li... */
  como?: ElementType;
  /** Radio de la luz, en px. */
  tamano?: number;
  /** Color de la luz (cualquier color CSS). */
  color?: string;
  /** Ilumina también el borde más cercano al cursor. */
  borde?: boolean;
  children?: ReactNode;
};

export default function Spotlight({
  como: Etiqueta = "div",
  tamano = 320,
  color = "var(--c-oro)",
  borde = true,
  className,
  children,
  onPointerMove,
  ...props
}: Props) {
  const cuadro = useRef(0);
  useEffect(() => () => cancelAnimationFrame(cuadro.current), []);

  const circulo = `${tamano}px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%)`;
  const estiloBorde: CSSProperties = {
    background: `radial-gradient(${circulo}, color-mix(in oklab, ${color} 55%, transparent), transparent 60%)`,
    mask: MASCARA_BORDE,
    maskComposite: "exclude",
    WebkitMask: MASCARA_BORDE,
    WebkitMaskComposite: "xor",
  };

  return (
    <Etiqueta
      className={"spotlight" + (className ? " " + className : "")}
      onPointerMove={(e: PointerEvent<HTMLElement>) => {
        onPointerMove?.(e);
        if (e.pointerType === "touch") return;
        const el = e.currentTarget;
        const { clientX, clientY } = e;
        cancelAnimationFrame(cuadro.current);
        cuadro.current = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--spotlight-x", `${clientX - r.left}px`);
          el.style.setProperty("--spotlight-y", `${clientY - r.top}px`);
        });
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className="spotlight-luz"
        style={{ background: `radial-gradient(${circulo}, color-mix(in oklab, ${color} 14%, transparent), transparent 70%)` }}
      />
      {borde && <span aria-hidden="true" className="spotlight-luz spotlight-borde" style={estiloBorde} />}
      {children}
    </Etiqueta>
  );
}
