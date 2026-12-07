// Vaso con líquido animado para la sección de Mixología.
// - El líquido tiene dos olas que se mueven sin parar, burbujas que suben y dos hielos que flotan.
// - `nivel` (0 a 1) y `inclinacion` (grados) son valores de motion: la sección los mueve (llenado al llegar,
//   vaciado y rellenado al cambiar de cóctel, inclinación del líquido con el mouse).
// - Cada cóctel trae su color y su decoración en el borde (tomate cherry, rodaja de toronja o panal).
// Las burbujas toman la idea de "Floating Bubbles Background" de 21st.dev
// (https://21st.dev/@uniquesonu/components/floating-bubbles-background); el resto está hecho a medida.
// Con "reducir movimiento" las olas y burbujas quedan quietas (lo controla mixologia.css).

import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";

export type Coctel = {
  id: "bloody" | "raices" | "colmena";
  nombre: string;
  tipo: string;
  descripcion: string;
  color: string; // color del líquido
  claro: string; // color de la ola de atrás y de las burbujas
};

// Medidas del dibujo (viewBox 0 0 200 300). El interior del vaso es un trapecio un poco más ancho arriba.
const BORDE_Y = 46; // borde superior del vaso
const FONDO_Y = 262; // fondo interior
const ALTO = FONDO_Y - BORDE_Y;
const INTERIOR = "M34 46 L166 46 L156 262 Q156 266 152 266 L48 266 Q44 266 44 262 Z";

// Una ola de 400 de ancho (dos periodos de 200): al moverla 200 a la izquierda, se repite sin salto.
const ola = (amp: number) =>
  `M-200 0 Q-150 ${-amp} -100 0 T0 0 T100 0 T200 0 T300 0 T400 0 L400 260 L-200 260 Z`;

const BURBUJAS = [
  { x: 62, r: 3, d: 3.4, t: 0 },
  { x: 84, r: 2, d: 2.8, t: 0.9 },
  { x: 101, r: 3.5, d: 3.9, t: 1.6 },
  { x: 118, r: 2.2, d: 3.1, t: 0.4 },
  { x: 136, r: 2.8, d: 3.6, t: 2.1 },
  { x: 74, r: 1.6, d: 2.5, t: 1.2 },
  { x: 128, r: 1.8, d: 2.7, t: 2.6 },
  { x: 95, r: 2.4, d: 3.3, t: 3 },
];

export default function CopaLiquida({
  coctel,
  nivel,
  inclinacion,
  vertiendo = false,
}: {
  coctel: Coctel;
  nivel: MotionValue<number>;
  inclinacion: MotionValue<number>;
  /** Mientras es true, cae un chorro del cóctel desde arriba hasta la superficie. */
  vertiendo?: boolean;
}) {
  // Altura de la superficie del líquido dentro del vaso.
  const superficie = useTransform(nivel, (n) => FONDO_Y - n * ALTO);
  // Los hielos flotan justo bajo la superficie.
  const hieloY = useTransform(superficie, (s) => s + 6);
  // Las burbujas suben desde el fondo hasta la superficie: su recorrido depende del nivel.
  const recorrido = useTransform(nivel, (n) => `${-(n * ALTO - 12)}px`);
  // Chorro: desde fuera del dibujo (arriba) hasta la superficie del líquido.
  const largoChorro = useTransform(superficie, (s) => s + 90);

  return (
    <svg className="copa" viewBox="0 0 200 300" role="img" aria-label={`Vaso de ${coctel.nombre}`}>
      <defs>
        <clipPath id="copa-interior">
          <path d={INTERIOR} />
        </clipPath>
      </defs>

      {/* Sombra y reflejo del vaso sobre la barra */}
      <ellipse cx="100" cy="284" rx="70" ry="8" className="copa-sombra" />

      {/* Líquido: todo recortado por el interior del vaso, inclinado según el mouse */}
      <g clipPath="url(#copa-interior)">
        <motion.g style={{ rotate: inclinacion, originX: "100px", originY: "180px" }}>
          <motion.g style={{ y: superficie }}>
            {/* Ola de atrás, más clara, en sentido contrario */}
            <g className="ola ola-atras">
              <motion.path d={ola(5)} animate={{ fill: coctel.claro }} transition={{ duration: 0.6 }} opacity={0.55} />
            </g>
            {/* Ola principal */}
            <g className="ola ola-frente">
              <motion.path d={ola(vertiendo ? 12 : 8)} animate={{ fill: coctel.color }} transition={{ duration: 0.6 }} />
            </g>
          </motion.g>
          {/* Burbujas */}
          <g className="burbujas">
            {BURBUJAS.map((b, i) => (
              <motion.circle
                key={i}
                cx={b.x}
                cy={FONDO_Y - 6}
                r={b.r}
                className="burbuja"
                style={{ animationDuration: `${b.d}s`, animationDelay: `${b.t}s`, ["--recorrido" as string]: recorrido }}
                animate={{ fill: coctel.claro }}
              />
            ))}
          </g>
          {/* Hielos */}
          <motion.g style={{ y: hieloY }}>
            <rect className="hielo hielo-1" x="62" y="0" width="30" height="28" rx="6" />
            <rect className="hielo hielo-2" x="104" y="6" width="28" height="26" rx="6" />
          </motion.g>
        </motion.g>
      </g>

      {/* Chorro del cóctel al servir: baja desde arriba, se adelgaza al terminar */}
      <AnimatePresence>
        {vertiendo && (
          <motion.g
            key="chorro"
            initial={{ scaleY: 0, opacity: 1 }}
            animate={{ scaleY: 1, opacity: 1 }}
            exit={{ scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{ originX: "100px", originY: "-90px" }}
          >
            <motion.rect className="chorro" x="96" y="-90" width="8" rx="4" style={{ height: largoChorro }} animate={{ fill: coctel.color }} />
            <motion.rect className="chorro-brillo" x="98" y="-90" width="2" style={{ height: largoChorro }} />
            {/* Salpicadura donde cae */}
            <motion.g style={{ y: superficie }}>
              {[-14, -7, 7, 14].map((dx, i) => (
                <motion.circle key={i} cx={100 + dx} cy={0} r={2.2} className="gotita" style={{ animationDelay: `${i * 0.12}s` }} animate={{ fill: coctel.claro }} />
              ))}
            </motion.g>
          </motion.g>
        )}
      </AnimatePresence>

      {/* El vaso: contorno de vidrio, brillo y base gruesa */}
      <path d={INTERIOR} className="copa-vidrio" />
      <path d="M30 42 L170 42 L159 268 Q158 276 150 276 L50 276 Q42 276 41 268 Z" className="copa-contorno" />
      <path d="M46 60 L52 250" className="copa-brillo" />
      <path d="M150 64 L147 120" className="copa-brillo copa-brillo-fino" />

      {/* Decoración en el borde, distinta para cada cóctel */}
      <AnimatePresence mode="wait">
        <motion.g
          key={coctel.id}
          initial={{ y: -40, opacity: 0, rotate: -12 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -30, opacity: 0, rotate: 10 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          style={{ originX: "150px", originY: "40px" }}
        >
          {coctel.id === "bloody" && (
            // Tomate cherry en un palillo
            <g>
              <line x1="120" y1="58" x2="170" y2="6" className="palillo" />
              <circle cx="160" cy="18" r="13" fill="#c0262b" />
              <circle cx="155" cy="13" r="3.5" fill="#f26b6f" opacity="0.7" />
              <path d="M160 5 l4 5 l6 -1 l-4 5 l3 5 l-6 -2 l-4 4 l0 -6 l-6 -2 l6 -2 Z" fill="#2f6b3a" />
            </g>
          )}
          {coctel.id === "raices" && (
            // Rodaja de toronja en el borde
            <g transform="translate(150 40)">
              <circle r="24" fill="#f6c3a2" />
              <circle r="20" fill="#ef8a5b" />
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={i} x1="0" y1="0" x2={20 * Math.cos((i * Math.PI) / 4)} y2={20 * Math.sin((i * Math.PI) / 4)} stroke="#f6c3a2" strokeWidth="1.6" />
              ))}
            </g>
          )}
          {coctel.id === "colmena" && (
            // Trozo de panal real
            <g transform="translate(138 22)">
              {[[0, 0], [17, 0], [8.5, 15], [25.5, 15], [34, 0]].map(([x, y], i) => (
                <path
                  key={i}
                  transform={`translate(${x} ${y})`}
                  d="M0 -9 L8 -4.5 L8 4.5 L0 9 L-8 4.5 L-8 -4.5 Z"
                  fill="#e8b440"
                  stroke="#9c6a12"
                  strokeWidth="1.4"
                />
              ))}
              <path d="M8 24 q2 8 0 14" stroke="#e8b440" strokeWidth="3" strokeLinecap="round" fill="none" />
            </g>
          )}
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}
