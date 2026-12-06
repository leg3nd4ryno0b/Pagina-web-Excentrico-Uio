import Foto from "@/components/Foto";
import TarjetaInclinable from "@/components/ui/tarjeta-inclinable";

export default function Shows() {
  return (
    <section className="shows" id="shows">
      <div className="wrap">
        <p className="eyebrow">Cada noche en vivo</p>
        <h2 className="section-title">Música en vivo y acrobacia aérea</h2>
        <div className="shows-row">
          {/* Tarjetas que se inclinan en 3D hacia el cursor, con brillo (en el celular quedan planas) */}
          <TarjetaInclinable><strong>Tres elencos</strong><span>Ritmos tropicales, pop anglo y pop latino, en rotación.</span></TarjetaInclinable>
          <TarjetaInclinable><strong>DJ</strong><span>Para cerrar la noche frente a la ciudad.</span></TarjetaInclinable>
          <TarjetaInclinable>
            <strong>Acrobacia aérea</strong>
            <span>Sobre la barra del piso 10.</span>
          </TarjetaInclinable>
        </div>
        <Foto src="/img/barra-banda.webp" ancho={1360} alto={1020}
          alt="Barra con estanterías de botellas iluminadas en rojo mientras una banda toca en vivo al fondo" />
      </div>
    </section>
  );
}
