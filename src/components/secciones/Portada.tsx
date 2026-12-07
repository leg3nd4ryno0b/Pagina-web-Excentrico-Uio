import { Link } from "react-router-dom";
import ScrollExpandMedia from "@/components/ui/scroll-expansion-hero";
import BotonMagnetico from "@/components/ui/boton-magnetico";

// Portada aprobada: "Scroll Media Expansion Hero" de 21st.
// La ilustración del brindis dentro del arco crece al bajar hasta llenar la pantalla; después aparece el texto.
export default function Portada() {
  return (
    <div id="inicio" className="portada">
      <ScrollExpandMedia
        mediaSrc="/img/portada-brindis.webp"
        mediaAlt="Ilustración de una pareja brindando con copas de cóctel en una mesa de Excéntrico, bajo los arcos de neón y las cabezas esculpidas del salón"
        tamano={[1672, 941]}
        bgImageSrc="/img/salon-rojo-piano.webp"
        titulo={["Excéntrico", "sobre La Pradera"]}
        tituloCompleto="Excéntrico: rooftop, restaurante y piano bar sobre La Pradera, Quito"
        arriba="Rooftop · Restaurante · Piano bar"
        pista="Desliza para entrar"
        acciones={
          <>
            <p className="portada-lugar">Edificio Presidente · Pisos 10 y 11</p>
            <BotonMagnetico className="btn btn-primary btn-sm portada-reservar" href="#reservar">Reservar mesa</BotonMagnetico>
          </>
        }
      >
        <div className="wrap portada-texto">
          <p className="eyebrow">Pisos 10 y 11 · Edificio Presidente</p>
          <p className="portada-frase">
            Rooftop, restaurante y piano bar sobre <em>La Pradera</em>
          </p>
          <p className="hero-fact">
            Cocina de fusión con productos 100&nbsp;% ecuatorianos, mixología amazónica y shows en vivo, en la Av.
            República y Martín Carrión, Quito.
          </p>
          <div className="hero-actions">
            <BotonMagnetico className="btn btn-primary" href="#reservar">Reservar mesa</BotonMagnetico>
            <Link className="btn btn-ghost" to="/carta">Ver la carta</Link>
          </div>
        </div>
      </ScrollExpandMedia>
    </div>
  );
}
