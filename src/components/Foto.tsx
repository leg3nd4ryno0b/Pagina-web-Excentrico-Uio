import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  arco?: boolean;
  prioridad?: boolean;
  className?: string;
};

/** Foto con marco (recto o en arco) y zoom suave al pasar el mouse. */
export default function Foto({ src, alt, ancho, alto, arco, prioridad, className }: Props) {
  return (
    <div className={cn("photo", arco && "arch", className)}>
      <img
        src={src}
        alt={alt}
        width={ancho}
        height={alto}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : undefined}
      />
    </div>
  );
}
