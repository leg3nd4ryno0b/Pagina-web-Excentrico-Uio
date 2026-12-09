import { Link } from "react-router-dom";
import { pantalla } from "@/lib/utils";
import BotonMagnetico from "@/components/ui/boton-magnetico";

export default function Cierre() {
  return (
    <section className="closing" id="cierre" style={pantalla}>
      <div className="wrap">
        <p className="closing-word" aria-hidden="true">Excéntrico</p>
        <h2 className="sr-only">Te esperamos en Excéntrico</h2>
        <p className="cierre-lema">Sé audaz. Sé diferente. <em>Sé Excéntrico.</em></p>
        <p>Av. República y Martín Carrión · La Pradera, Quito</p>
        <div className="hero-actions">
          <BotonMagnetico className="btn btn-primary" href="#reservar">Reservar mesa</BotonMagnetico>
          <Link className="btn btn-ghost" to="/carta">Ver la carta</Link>
        </div>
      </div>
    </section>
  );
}
