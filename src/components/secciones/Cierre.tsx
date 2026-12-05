import { Link } from "react-router-dom";
import { pantalla } from "@/lib/utils";
import RedesSociales from "@/components/RedesSociales";

export default function Cierre() {
  return (
    <section className="closing" id="cierre" style={pantalla}>
      <div className="wrap">
        <p className="closing-word" aria-hidden="true">Excéntrico</p>
        <h2 className="sr-only">Te esperamos en Excéntrico</h2>
        <p>Av. República y Martín Carrión · La Pradera, Quito</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#reservar">Reservar mesa</a>
          <Link className="btn btn-ghost" to="/carta">Ver la carta</Link>
        </div>
        <RedesSociales className="redes-cierre" />
      </div>
    </section>
  );
}
