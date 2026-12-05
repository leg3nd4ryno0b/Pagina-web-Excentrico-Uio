import Foto from "@/components/Foto";
import { pantalla } from "@/lib/utils";

export default function Mixologia() {
  return (
    <section className="mix" id="mixologia" style={pantalla}>
      <div className="wrap mix-grid">
        <Foto src="/img/cortina-dorada-ciudad.webp" ancho={765} alto={1020}
          alt="Cortina de malla dorada con arcos de luz frente al ventanal, con Quito de noche al fondo" />
        <div>
          <p className="eyebrow">Barra de Katherine Romero</p>
          <h2 className="section-title">Mixología con plantas amazónicas</h2>
          <p className="lead" style={{ marginTop: 20 }}>Ingredientes amazónicos y fermentados naturales, sin desperdicio.</p>
          <ul className="drink-list">
            <li><strong>Bloody Mary</strong><span>Con ishpingo, jamón serrano y tomate cherry.</span></li>
            <li><strong>Raíces del Valle</strong><span>Mocktail de pulpa de ovo, agua de kéfir y soda de toronja.</span></li>
            <li><strong>Flor de Colmena</strong><span>Mocktail decorado con panal real.</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
