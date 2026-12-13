import Foto from "@/components/Foto";
import { pantalla } from "@/lib/utils";

// "Quiénes somos": la historia, el equipo y el lugar (las redes están en el pie de página).
// Todos los datos vienen del documento "excentrico_uio y Negocios Quito.pdf" (Forbes Ecuador, ene. 2026)
// y de la bienvenida del menú impreso. No agregar datos sin fuente.
const equipo = [
  { nombre: "Fredy Díaz y Marco Rosero", rol: "Fundadores, a cargo del marketing y la gerencia general" },
  { nombre: "José Rodríguez", rol: "Chef de cocina de fusión ecuatoriana" },
  { nombre: "Katherine Romero", rol: "Mixología con ingredientes amazónicos" },
];

// El lugar en fotos reales del local: el salón grande en arco y cuatro rincones alrededor.
const rincones = [
  {
    src: "/img/salon-mesa-redonda.webp", ancho: 1020, alto: 1020,
    alt: "Mesa redonda servida en un sofá curvo color miel, con la barra iluminada en rojo y los ventanales al fondo",
  },
  {
    src: "/img/arcos-cabeza.webp", ancho: 765, alto: 1020,
    alt: "Arcos dorados iluminados con una cabeza esculpida que sale del espejo, sobre una mesa redonda servida",
  },
  {
    src: "/img/busto-arcos.webp", ancho: 765, alto: 1020,
    alt: "Barra con estantería de botellas, butacas rojas y lámparas de malla en espiral junto a los arcos dorados",
  },
  {
    src: "/img/barra-mixologia.webp", ancho: 1195, alto: 896,
    alt: "Barra de coctelería con botellas iluminadas en dorado y taburetes blancos",
  },
];

export default function Nosotros() {
  return (
    <section id="nosotros" style={pantalla}>
      <div className="wrap nosotros-grid">
        <div>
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
        </div>
        <div className="nosotros-muro">
          <Foto
            arco
            className="nosotros-foto"
            src="/img/salon-sofa-rojo.webp"
            ancho={1020}
            alto={1020}
            sizes="(max-width: 860px) 92vw, 24vw"
            alt="Sofá de terciopelo rojo alrededor de una mesa redonda servida, con la barra de botellas, la lámpara de flecos y la ciudad de noche al fondo"
          />
          <div className="nosotros-rincones">
            {rincones.map((r) => (
              <Foto key={r.src} className="nosotros-rincon" sizes="(max-width: 860px) 46vw, 12vw" {...r} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
