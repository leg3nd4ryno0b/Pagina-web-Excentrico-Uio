import { Link } from "react-router-dom";
import ScrollExpandMedia from "@/components/ui/scroll-expansion-hero";

// Portada aprobada: "Scroll Media Expansion Hero" de 21st.
// La escultura dentro del arco crece al bajar hasta llenar la pantalla; después aparece el texto.
export default function Portada() {
  return (
    <div id="inicio" className="portada">
      <ScrollExpandMedia
        mediaSrc="/img/arcos-cabeza.webp"
        mediaAlt="Escultura de una cabeza que emerge del espejo dentro de un arco de neón dorado, sobre una mesa redonda servida"
        bgImageSrc="/img/salon-rojo-piano.webp"
        titulo={["Excéntrico", "sobre La Pradera"]}
        tituloCompleto="Excéntrico: rooftop, restaurante y piano bar sobre La Pradera, Quito"
        arriba="Rooftop · Restaurante · Piano bar"
        pista="Desliza para entrar"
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
            <a className="btn btn-primary" href="#reservar">Reservar mesa</a>
            <Link className="btn btn-ghost" to="/carta">Ver la carta</Link>
          </div>
        </div>
      </ScrollExpandMedia>
    </div>
  );
}
