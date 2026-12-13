import { cn } from "@/lib/utils";

// Copias optimizadas en public/img/opt/<nombre>-<ancho>.webp (480 y 960 px; los originales no se tocan).
// El navegador elige la más chica que le sirve; en pantallas grandes usa el original.
const COPIAS: Record<string, number[]> = {
  "portada-brindis": [480, 960],
  "salon-rojo-piano": [480],
  "salon-sofa-rojo": [480, 960],
  "barra-roja-acrobata": [480],
  "barra-banda": [480, 960],
  "cortina-dorada-ciudad": [480],
  "barra-dorada-estatua": [480, 960],
  "plato-1": [480],
  "plato-2": [480],
  "salon-mesa-redonda": [480, 960],
  "barra-mixologia": [480, 960],
  fachada: [480],
  "arcos-cabeza": [480],
  "busto-arcos": [480],
};

/** srcset con las copias optimizadas de una foto de /img (o undefined si no tiene copias). */
export function srcSetDe(src: string, ancho: number) {
  const nombre = /^\/img\/([^/]+)\.webp$/.exec(src)?.[1];
  const copias = nombre ? COPIAS[nombre] : undefined;
  if (!nombre || !copias) return undefined;
  return [...copias.map((w) => `/img/opt/${nombre}-${w}.webp ${w}w`), `${src} ${ancho}w`].join(", ");
}

type Props = {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  arco?: boolean;
  prioridad?: boolean;
  /** Ancho que ocupa en pantalla, para que el navegador elija la copia (atributo sizes). */
  sizes?: string;
  className?: string;
};

/** Foto con marco (recto o en arco), zoom suave al pasar el mouse y copias optimizadas. */
export default function Foto({ src, alt, ancho, alto, arco, prioridad, sizes, className }: Props) {
  return (
    <div className={cn("photo", arco && "arch", className)}>
      <img
        src={src}
        srcSet={srcSetDe(src, ancho)}
        sizes={sizes ?? "(max-width: 760px) 92vw, 45vw"}
        alt={alt}
        width={ancho}
        height={alto}
        loading={prioridad ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={prioridad ? "high" : undefined}
      />
    </div>
  );
}
