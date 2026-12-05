import Foto from "@/components/Foto";
import { pantalla } from "@/lib/utils";

export default function Shows() {
  return (
    <section className="shows" id="shows" style={pantalla}>
      <div className="wrap">
        <p className="eyebrow">Cada noche en vivo</p>
        <h2 className="section-title">Música en vivo y acrobacia aérea</h2>
        <div className="shows-row">
          <div><strong>Tres elencos</strong><span>Ritmos tropicales, pop anglo y pop latino, en rotación.</span></div>
          <div><strong>DJ</strong><span>Para cerrar la noche frente a la ciudad.</span></div>
          <div>
            <strong>Acrobacia aérea</strong>
            <span>Sobre la barra del piso 10. <em className="pending">[completar: cartelera y horarios de cada show]</em></span>
          </div>
        </div>
        <Foto src="/img/barra-banda.webp" ancho={1360} alto={1020}
          alt="Barra con estanterías de botellas iluminadas en rojo mientras una banda toca en vivo al fondo" />
      </div>
    </section>
  );
}
