import Foto from "@/components/Foto";
import { restaurante } from "@/data/restaurante";
import { pantalla } from "@/lib/utils";

// "Quiénes somos": la historia y el equipo del local, con sus redes sociales.
// Todos los datos vienen del documento "excentrico_uio y Negocios Quito.pdf" (Forbes Ecuador, ene. 2026)
// y de la bienvenida del menú impreso. No agregar datos sin fuente.
const equipo = [
  { nombre: "Fredy Díaz y Marco Rosero", rol: "Fundadores · marketing y gerencia general" },
  { nombre: "José Rodríguez", rol: "Chef · cocina de fusión ecuatoriana" },
  { nombre: "Katherine Romero", rol: "Mixología · ingredientes amazónicos" },
];

export default function Nosotros() {
  const { contacto } = restaurante;
  return (
    <section id="nosotros" style={pantalla}>
      <div className="wrap nosotros-grid">
        <div>
          <p className="eyebrow">Quiénes somos</p>
          <h2 className="section-title">
            Arquitectura audaz, arte provocador y <em>gastronomía sin fronteras</em>
          </h2>
          <p className="lead nosotros-texto">
            Excéntrico abrió en julio de 2025 sobre La Pradera, de la mano de dos socios con más de 15 años de trayectoria
            juntos en el entretenimiento. Hoy lo hacen posible 24 colaboradores y tres elencos musicales que rotan cada
            noche.
          </p>
          <ul className="nosotros-equipo">
            {equipo.map((p) => (
              <li key={p.nombre}>
                <span className="nosotros-nombre">{p.nombre}</span>
                <span className="nosotros-rol">{p.rol}</span>
              </li>
            ))}
          </ul>
          <div className="nosotros-redes">
            <p className="nosotros-lema">Sé audaz. Sé diferente. Sé Excéntrico.</p>
            <div className="hero-actions">
              <a className="btn btn-ghost" href={contacto.instagram} target="_blank" rel="noopener">Síguenos en Instagram</a>
              <a className="btn btn-ghost" href={contacto.tiktok} target="_blank" rel="noopener">Míranos en TikTok</a>
            </div>
          </div>
        </div>
        <Foto
          arco
          className="nosotros-foto"
          src="/img/salon-mesa-redonda.webp"
          ancho={1020}
          alto={1020}
          alt="Mesa redonda servida junto a la barra iluminada, con el mural de flores y la ciudad de noche al fondo"
        />
      </div>
    </section>
  );
}
