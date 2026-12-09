// Eventos de Excéntrico. TODO sale de publicaciones de Instagram del local (@excentrico_uio); cada dato lleva su fuente.
// No agregar eventos sin fuente. Las fechas próximas se publican en Instagram: si hay una confirmada, va en "proximos".

const IG = "https://www.instagram.com/excentrico_uio/";

/** Lema de la sección. Fuente: publicación del 11 de octubre de 2026 sobre el Piano Rojo
 *  ("fuimos los primeros en traer el concepto de Piano Bar a la ciudad de Quito"). Es lo que afirma el propio local. */
export const lema = { texto: "Fuimos los primeros en traer el piano bar a Quito.", fuente: IG + "reel/DeYVCACuBuf/" };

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

// La primera foto es la grande: la acrobacia aérea, lo que más distingue al local.
/** Galería de Eventos (fotos del local, en public/img). El pie dice qué se vive ahí; la fuente es la del evento. */
export const galeria: {
  src: string; ancho: number; alto: number; alt: string;
  etiqueta: string; titulo: string; texto: string; enlace?: "cotizar";
}[] = [
  {
    src: "/img/barra-roja-acrobata.webp", ancho: 765, alto: 1020,
    alt: "Acróbata suspendida en un aro sobre la barra iluminada en rojo",
    etiqueta: "Show", titulo: "Acrobacia aérea", texto: "Sobre la barra del piso 10.",
  },
  {
    src: "/img/salon-rojo-piano.webp", ancho: 765, alto: 1020,
    alt: "Piano de cola rojo junto a los ventanales, con el mural floral del salón",
    etiqueta: "Piano bar", titulo: "Piano & voz", texto: "Y los miércoles, Open Mic: sube a cantar.",
  },
  {
    src: "/img/barra-banda.webp", ancho: 1360, alto: 1020,
    alt: "Noche en vivo en Excéntrico: barra con botellas iluminadas en rojo y una banda tocando al fondo",
    etiqueta: "Cada noche", titulo: "Música en vivo", texto: "Banda Excéntrico y tres elencos en rotación.",
  },
  {
    src: "/img/cortina-dorada-ciudad.webp", ancho: 765, alto: 1020,
    alt: "Cortina de malla dorada frente al ventanal, con Quito de noche al fondo",
    etiqueta: "Al cierre", titulo: "DJ", texto: "Para cerrar la noche frente a la ciudad.",
  },
  {
    src: "/img/barra-dorada-estatua.webp", ancho: 1360, alto: 1020,
    alt: "Barra dorada del local con una escultura blanca",
    etiqueta: "A tu medida", titulo: "Eventos privados", texto: "Corporativos y celebraciones. Toca para cotizar.",
    enlace: "cotizar",
  },
];

/** Fechas especiales ya realizadas (se muestran como pasadas, sobre la foto). Lo más nuevo, primero. */
export const recientes: { cuando: string; titulo: string; texto: string; fuente: string }[] = [
  {
    cuando: "Nov – dic 2026",
    titulo: "Fiestas de Quito",
    texto: "Pregón con la Banda Excéntrico, noche de son cubano y Rumbolé con Amaya Lucena desde España.",
    fuente: IG + "p/Df0VLN6IIWc/",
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
