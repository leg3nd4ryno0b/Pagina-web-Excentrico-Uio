import LibroCarta from "@/components/LibroCarta";
import FondoCarta from "@/components/FondoCarta";
import Foto from "@/components/Foto";
import { pantalla } from "@/lib/utils";

// Sección de la carta en el inicio: el libro de Excéntrico sobre la aurora, entre dos platos reales del local.
// Dato de la línea: restaurante.json → cocina.estructura (Forbes Ecuador, ene. 2026).
export default function CartaAdelanto() {
  return (
    <section id="carta" style={pantalla}>
      <FondoCarta />
      <div className="wrap carta-minima">
        <div className="carta-cabeza">
          <h2 className="section-title">La carta</h2>
          <p className="lead">Cocina de fusión con productos ecuatorianos: siete entradas, ocho platos fuertes y tres postres.</p>
        </div>
        <div className="carta-escena">
          <div className="carta-plato carta-plato-1">
          <Foto
            arco
            className="carta-plato-foto"
            src="/img/plato-1.webp"
            ancho={765}
            alto={1020}
            sizes="(max-width: 760px) 44vw, 22vw"
            alt="Plato de Excéntrico en un bowl gris, con salsa cremosa, láminas crocantes y hierbas"
          />
          </div>
          <LibroCarta />
          <div className="carta-plato carta-plato-2">
          <Foto
            arco
            className="carta-plato-foto"
            src="/img/plato-2.webp"
            ancho={574}
            alto={1020}
            sizes="(max-width: 760px) 44vw, 22vw"
            alt="Hamburguesa con pan negro, papas fritas y salsa verde, junto a una lámpara dorada de mesa"
          />
          </div>
        </div>
      </div>
    </section>
  );
}
