// Eventos de Excéntrico. TODO sale de publicaciones de Instagram del local (@excentrico_uio); cada dato lleva su fuente.
// No agregar eventos sin fuente. Las fechas próximas se publican en Instagram: si hay una confirmada, va en "proximos".

const IG = "https://www.instagram.com/excentrico_uio/";

/** Lo que se repite: shows y noches habituales. */
export const habituales = [
  {
    titulo: "Miércoles · Open Mic",
    texto: "Un piano, un micrófono y un escenario: sube a cantar las canciones que te gustan.",
    fuente: IG + "reel/Ddo5kLGB8Qo/",
  },
  {
    titulo: "Banda Excéntrico",
    texto: "La banda de la casa, que debutó en nuestro primer aniversario.",
    fuente: IG + "p/De2D3RVoHWd/",
  },
  {
    titulo: "Piano & voz",
    texto: "Noches íntimas frente al piano rojo, como los shows de Rosario Ricci.",
    fuente: IG + "p/DccP1jnINJ5/",
  },
];

/** Fechas especiales ya realizadas (se muestran como pasadas). Lo más nuevo, primero.
 *  `imagen` (opcional): miniatura en public/img, sacada de la misma publicación de Instagram (360 px, WebP). */
export const recientes: { cuando: string; titulo: string; texto: string; fuente: string; imagen?: string; alt?: string }[] = [
  {
    cuando: "Nov – dic 2026",
    titulo: "Fiestas de Quito",
    texto: "Pregón con la Banda Excéntrico, noche de son cubano y Rumbolé con Amaya Lucena desde España.",
    fuente: IG + "p/Df0VLN6IIWc/",
    imagen: "/img/eventos-fiestas-quito.webp",
    alt: "Cartel de Excéntrico Rooftop para las Fiestas de Quito: «Celebra a Quito»",
  },
  { cuando: "Oct 2026", titulo: "Halloween", texto: "", fuente: IG + "p/DfkmzpxmKUd/" },
  {
    cuando: "Oct 2026",
    titulo: "Primer aniversario",
    texto: "Tres noches de música, arte y fiesta.",
    fuente: IG + "reel/DfDSRQqv20S/",
  },
];

/** Eventos privados y corporativos. */
export const privados = {
  texto: "Cotiza tus eventos corporativos y celebraciones: nos adaptamos a lo que necesites.",
  temporada: "Esta temporada, Menú de Navidad.",
  fuente: IG + "reel/DfmnTaoxgCE/",
};

/** Próximos eventos con fecha confirmada (vacío: la agenda se consulta en Instagram). */
export const proximos: { fecha: string; titulo: string; fuente: string }[] = [];
