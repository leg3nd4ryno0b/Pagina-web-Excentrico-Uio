import { Link } from "react-router-dom";
import { pantalla } from "@/lib/utils";
import BotonMagnetico from "@/components/ui/boton-magnetico";
import { restaurante, enlaceWhatsApp } from "@/data/restaurante";

export default function Cierre() {
  return (
    <section className="closing" id="cierre" style={pantalla}>
      <div className="wrap">
        <p className="closing-word" aria-hidden="true">Excéntrico</p>
        <h2 className="sr-only">Te esperamos en Excéntrico</h2>
        <p className="cierre-lema">Sé audaz. Sé diferente. <em>Sé Excéntrico.</em></p>
        <p>
          <a className="link-draw cierre-direccion" href={restaurante.ubicacion.mapa} target="_blank" rel="noopener">
            Av. República y Martín Carrión, La Pradera, Quito
          </a>
        </p>
        <div className="hero-actions">
          <Link className="btn btn-ghost" to="/carta">Ver la carta</Link>
          <BotonMagnetico className="btn btn-primary" href={enlaceWhatsApp()} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp
          </BotonMagnetico>
        </div>
      </div>
    </section>
  );
}
