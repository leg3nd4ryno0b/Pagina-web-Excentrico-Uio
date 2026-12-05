import LibroCarta from "@/components/LibroCarta";
import FondoCarta from "@/components/FondoCarta";
import { pantalla } from "@/lib/utils";

// Sección de la carta en el inicio: solo el libro de Excéntrico sobre la aurora.
export default function CartaAdelanto() {
  return (
    <section id="carta" style={pantalla}>
      <FondoCarta />
      <div className="wrap carta-minima">
        <h2 className="eyebrow">La carta</h2>
        <LibroCarta />
      </div>
    </section>
  );
}
