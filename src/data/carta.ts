// Carta real de Excéntrico, copiada del PDF "MENU_EXCENTRICO_FINAL_10%_8JUNIO.pdf".
// Se corrigieron los errores de escritura del PDF (pedido de la clienta). Precios en dólares.

export type Item = {
  nombre: string;
  descripcion?: string;
  /** Descripción en inglés (la carta es bilingüe en la cocina). */
  descripcionEn?: string;
  /** Línea extra bajo la descripción, por ejemplo "*Opción de Tartar Clásico o Excéntrico". */
  nota?: string;
  /** Precio único, o precio por copa cuando la sección tiene dos columnas. */
  precio?: number;
  /** Precio por botella (solo en secciones con dos columnas). */
  botella?: number;
};

export type Seccion = {
  titulo: string;
  /** Bloques con su propio subtítulo dentro de la sección (ej.: "Botellín - 187 ml"). */
  bloques: { subtitulo?: string; items: Item[] }[];
  /** Dos columnas de precio: copa y botella. */
  copaYBotella?: boolean;
  /** Línea al final, como "+$3,00 Mojito tradicional". */
  extra?: string;
};

export type Grupo = {
  id: string;
  /** Texto de la franja vertical, como en el menú impreso. */
  franja: string;
  color: "naranja" | "negro";
  /** Platos centrados (cocina) o nombre y precio en fila (bebidas). */
  estilo: "cocina" | "bebidas";
  secciones: (Seccion & { id: string })[];
};

const s = (titulo: string, items: Item[], extra?: string) => ({ titulo, bloques: [{ items }], extra });

export const bienvenida = {
  es: [
    "Arquitectura audaz, arte provocador y gastronomía sin fronteras se entrelazan para despertar tus sentidos.",
    "Descubre texturas inesperadas, coctelería contemporánea y shows que transforman cada instante en pura sorpresa.",
  ],
  lema: "Sé audaz. Sé diferente. Sé Excéntrico.",
};

export const carta: Grupo[] = [
  {
    id: "cocina",
    franja: "Cocina",
    color: "naranja",
    estilo: "cocina",
    secciones: [
      {
        id: "entradas",
        ...s("Entradas", [
          {
            nombre: "Locro Excéntrico",
            descripcion: "Crema de pomodoro fusionado con un potente fondo oscuro de res, espuma de queso, papa frita, cebolla sudada en especias dulces.",
            descripcionEn: "The Chef's Childhood, creamy tomato soup infused with a rich beef broth, cheese foam, crispy fried potatoes, sweet-spiced caramelized leek onions.",
            precio: 13,
          },
          {
            nombre: "Tartar de lomo madurado 21 días",
            descripcion: "Lomo fino madurado 21 días, yema de huevo texturizado, cebolla caramelizada con especias de la casa, mayonesa de soya, acompañado de rodajas de pan artesanal tostado.",
            nota: "*Opción de Tartar Clásico o Excéntrico",
            descripcionEn: "21-day aged Lomo Tartare, egg yolk, caramelized onion with house spices, soy mayonnaise served with toasted artisanal breads slices. *Choice of Classic or Excentric Tartare",
            precio: 16,
          },
          {
            nombre: "Gyosas de res",
            descripcion: "Ossobuco braseado y queso maduro, beurre blanc, demi-glace, ponzu de mango, limón, verde con salprieta y texturas de queso.",
            descripcionEn: "Braised ossobuco and mature cheese, beurre blanc, demi-glace, mango ponzu, lemon, green with salprieta and cheese textures.",
            precio: 16,
          },
          {
            nombre: "Camarón picante",
            descripcion: "Papa chaucha frita, huevo pochado, cebollas encurtidas, alioli ahumado, chulpi y hojas de mastuerzo.",
            // [confirmar] El inglés del menú impreso dice "green beans" y no menciona el camarón; el español dice papa chaucha. Revisar con el local.
            descripcionEn: "Fried green beans, poached egg, pickled onions, smoked aioli, chulpi and nasturtium leaves.",
            precio: 16,
          },
          {
            nombre: "Burrata de la casa",
            descripcion: "Tomates orgánicos en aceite de oliva, nuez pecana, miel de balsámico, jamón serrano crocante, peras cocinadas en especias, brotes de lechuga orgánica.",
            descripcionEn: "House Burrata, organic tomatoes in olive oil, pecan nuts, balsamic honey, crispy serrano ham, pear cooked in spices, organic lettuce sprouts.",
            precio: 18,
          },
          {
            nombre: "Tiradito de pesca blanca",
            descripcion: "Cremoso cítrico de coco, cebolla paiteña impregnada, chile y ají, palomita dulce y brotes de cilantro.",
            descripcionEn: "Creamy coconut citrus, impregnated paiteña onion, chili and ají, sweet popcorn and cilantro shoots.",
            precio: 19,
          },
          {
            nombre: "Tataki de lomo",
            descripcion: "Cremoso de puerro asado, aceite de oliva, mayonesa de aceituna, soya y jengibre, pepas de zambo, curd de naranja y miel de taxo.",
            descripcionEn: "Creamy roasted leek, olive oil, olive mayonnaise, soy and ginger, pumpkin seeds, orange curd and taxo honey.",
            precio: 19,
          },
          {
            nombre: "Tartar de atún",
            descripcion: "Cremoso de choclo, ponzu dulce de manzana, cremoso de aguacate, ceniza y pan tostado de la casa",
            descripcionEn: "Creamy corn, sweet apple ponzu, creamy avocado, ash and house toast",
            precio: 20,
          },
          {
            nombre: "Pulpo asado con esferas de papa",
            descripcion: "Demiglace con cerveza, cebolla encurtida, chile, alioli ahumado.",
            descripcionEn: "Grilled octopus with potato spheres, demi-glace à la bière, pickled onions, chilli pepper, smoked aioli.",
            precio: 20,
          },
        ]),
      },
      {
        id: "fuertes",
        ...s("Platos fuertes", [
          {
            nombre: "Calabaza y verduras",
            descripcion: "Brocolini y coliflor asada, esfera de papa frita, miel de naranjilla, puré de calabaza y portobello asado.",
            descripcionEn: "Squash and Vegetables, roasted broccolini and cauliflower, crispy potato sphere, naranjilla honey, squash purée, grilled and portobello mushroom.",
            precio: 13,
          },
          {
            nombre: "Raviolis de espinaca",
            descripcion: "Rellenos de queso, hongos y ossobuco, beurre blanc cítrico y calabaza.",
            descripcionEn: "Spinach Ravioli, filled with cheese, mushrooms, and ossobuco, served with citrus beurre blanc and squash.",
            precio: 16,
          },
          {
            nombre: "Hamburguesa Excéntrico",
            descripcion: "Blend 70/30 de pecho de res, pan brioche, salsa de miso y salprieta, pickles con chile, provolone y cebollas fritas.",
            descripcionEn: "Excéntrico Burger, 70/30 blend of beef brisket, brioche bread, miso and salprieta sauce, chili pickles, provolone and fried onions.",
            precio: 22,
          },
          {
            nombre: "Panceta ahumada en madera de manzano",
            descripcion: "Puré de garbanzo con sabor a mote pillo, demiglace, durazno y miel de taxo.",
            descripcionEn: "Smoked Pancetta in Apple Wood, chickpea purée with mote pillo flavor, demiglace, peach and taxo honey.",
            precio: 26,
          },
          {
            nombre: "Filete de pesca blanca ahumada",
            descripcion: "Costra de maduro, papa nabo sellado, cremoso andino y tomates orgánicos en mantequilla.",
            descripcionEn: "Ripe crust, sealed turnip potato, creamy Andean cheese and organic tomatoes in butter.",
            precio: 29,
          },
          {
            nombre: "Meloso de hongos con oreja de chancho",
            descripcion: "Oreja de chancho crocante, manzana salteada, alioli ahumado, kale y perejil.",
            descripcionEn: "Crispy pig's ear, sautéed apple, smoky aioli, kale and parsley.",
            precio: 29,
          },
          {
            nombre: "Risotto de camarón y pulpo",
            descripcion: "Nuez pecana tostada, alioli ahumado, bisque de camarón y limón.",
            descripcionEn: "Shrimp and Octopus Risotto, toasted pecan, smoked aioli, shrimp bisque and lime.",
            precio: 32,
          },
          {
            nombre: "Langostinos a la parrilla",
            descripcion: "Miel de naranjilla, aguacate asado, puré de zapallo, gel de limón y glaseado asiático.",
            descripcionEn: "Naranjilla honey, roasted avocado, pumpkin puree, lemon gel and asian glaze.",
            precio: 35,
          },
          {
            nombre: "Magret de pato",
            descripcion: "Salsa de chocolate y vino, mini yapingachos, cremoso de puerro asado, supremas de naranja y brotes.",
            descripcionEn: "Chocolate and wine sauce, mini yapingachos, roasted leek cream, orange supremes and sprouts.",
            precio: 37,
          },
          {
            nombre: "Angus ribeye argentino",
            descripcion: "300 gr. de corte angus, demiglace, papa trufada o vegetales a la brasa.",
            descripcionEn: "Argentine Angus Ribeye, 300g angus cut, demiglace, truffle potato or grilled vegetables.",
            precio: 48,
          },
        ]),
      },
      {
        id: "postres",
        ...s("Postres", [
          {
            nombre: "Flan Excéntrico",
            descripcion: "Crumble de galleta de avena y helado de canguil.",
            descripcionEn: "Oatmeal cookie crumble and popcorn ice cream.",
            precio: 8,
          },
          {
            nombre: "De la costa a los Andes",
            descripcion: "Chicharrón de coco de esmeraldas, nibs de cacao fino de Manabí garrapiñado, limón en dos texturas, sorbete de coco.",
            descripcionEn: "From the Coast to the Andes, coconut chicharrón from Esmeraldas, caramelized fine cacao nibs from Manabí, lemon in two textures and coconut sorbet.",
            precio: 10,
          },
          {
            nombre: "Dulce caos",
            descripcion: "Bizcocho de vainilla, chocolate 70%, manzana, merengue y sorbet de frutos rojos.",
            descripcionEn: "Vanilla sponge cake, 70% chocolate, apple, meringue and red fruit sorbet.",
            precio: 10,
          },
          {
            nombre: "Chocolate y café",
            descripcion: "Bizcocho de chocolate al 70% de cacao fino de aroma ecuatoriano en un almíbar de ron, ganache de café, gel de ron, crema inglesa de chocolate y cedrón.",
            descripcionEn: "Chocolate and Coffee, 70% ecuadorian fine aroma dark chocolate sponge cake, soaked in rum syrup, coffee ganache, rum gel, and english cream with chocolate and lemon verbena.",
            precio: 15,
          },
        ]),
      },
    ],
  },
  {
    id: "cocteles",
    franja: "Cócteles",
    color: "negro",
    estilo: "bebidas",
    secciones: [
      {
        id: "cocteles-casa",
        ...s("Cócteles de la casa", [
          { nombre: "Whisky sour", descripcion: "Whisky, jugo de limón, syrup.", precio: 13 },
          { nombre: "Screwdriver", descripcion: "Vodka, jugo de naranja, naranja en rodajas.", precio: 13 },
          { nombre: "Raspberry tequila mimosa", descripcion: "Espumante, Tequila, zumo de naranja, raspberry.", precio: 13 },
          { nombre: "Pisco sour", descripcion: "Pisco Ocucaje Italia, zumo de limón, clara de huevo, Angostura, syrup.", precio: 13 },
          { nombre: "Paloma", descripcion: "Tequila, Soda de toronja, limón, Tajín escarchado.", precio: 13 },
          { nombre: "Padrino", descripcion: "Whisky, Amaretto.", precio: 13 },
          { nombre: "Old fashion", descripcion: "Whisky Escocés, Angostura, syrup.", precio: 13 },
          { nombre: "Moscow mule", descripcion: "Vodka, Ginger Beer, Espuma de jengibre, limón.", precio: 13 },
          { nombre: "Margarita", descripcion: "Tequila, Triple sec, zumo de limón, syrup, Tajín escarchado.", precio: 13 },
          { nombre: "Manhattan", descripcion: "Whisky, Vermouth rosso, Angostura.", precio: 13 },
          { nombre: "Gin basil smash", descripcion: "Gin, cordial de albahaca morada.", precio: 13 },
          { nombre: "Cosmopolitan", descripcion: "Vodka Smirnoff, triple sec, jugo de cranberry", precio: 13 },
          { nombre: "Bloody Mary clásico", descripcion: "Vodka, fat washed jamón serrano, jugo de tomate clarificado, tierra jamón serrano y tomate cherry", precio: 13 },
          { nombre: "Aperol spritz", descripcion: "Aperol, espumante, agua con gas.", precio: 13 },
          { nombre: "Clover club", descripcion: "Gin, Cordial Frambuesa, Tierra de frutos rojos.", precio: 15 },
        ]),
      },
      {
        id: "mocktails",
        ...s("Sin alcohol", [
          { nombre: "Flor de la colmena", descripcion: "Hidromiel artesanal, infusión de flor de Azahar y Jazmín, jugo de lima, miel floral, espuma de jengibre, perfume de Mushuango.", precio: 9 },
          { nombre: "Nube andina", descripcion: "Pulpa de naranjilla, leche de coco, leche condensada, jarabe de leche, Aqua Faba, espuma de maracuyá.", precio: 9 },
          { nombre: "Raíces del valle", descripcion: "Pulpa de ovo, pectina, agua de kéfir, soda de toronja, jarabe de leche, jugo de limón.", precio: 9 },
          { nombre: "Mojito zero", descripcion: "Agua de coco, té de menta, limón, hierba buena, solución salina, Kombucha, nube de coco.", precio: 10 },
          { nombre: "Bloody Mary virgen", descripcion: "Jugo de tomate, agua de tomate, Tierra Jamón serrano, tomate cherry.", precio: 11 },
        ]),
      },
      {
        id: "cocteles-insignia",
        ...s("Cócteles insignia", [
          { nombre: "Black sour", descripcion: "Johnnie Walker Black Label, jugo de limón y syrup.", precio: 16 },
          { nombre: "Margarita beso de oro", descripcion: "Tequila José Cuervo Tradicional, Mezcal Ojo de Tigre Joven, Triple sec, polvo de oro.", precio: 20 },
          { nombre: "Golden champ", descripcion: "Johnnie Walker Gold Label Reserve, espumante extra brut, azúcar.", precio: 24 },
          { nombre: "Paloma Don Julio", descripcion: "Tequila Don Julio Blanco, jugo de toronja, jugo de limón, Tajín escarchado.", precio: 26 },
        ]),
      },
      {
        id: "cocteles-autor",
        ...s("Cócteles de autor", [
          { nombre: "Teresa tropical", descripcion: "Ron Santa Teresa, Campari, infusión de hierbaluisa, syrup cúrcuma, zumo de limón, espuma de maracuyá, tierra de hierbaluisa.", precio: 21 },
          { nombre: "Goose garden", descripcion: "Vodka Grey Goose, Midori, cordial de melón y shiso, dash agua con gas, perfume de mushuango y shiso.", precio: 21 },
          { nombre: "Red mist", descripcion: "Glenmorangie The Original, cordial de miel de abeja y fresas, dash agua con gas, aire de cerveza.", precio: 23.5 },
        ]),
      },
      {
        id: "cocteles-clasicos",
        ...s("Cócteles clásicos", [
          { nombre: "Carajillo", descripcion: "Licor 43, café expreso", precio: 16 },
          { nombre: "Martini Bombay", descripcion: "Gin Bombay, Vermouth extra dry.", precio: 16 },
          { nombre: "Negroni Bombay", descripcion: "Gin Bombay, Campari, Vermouth rosso.", precio: 16 },
          { nombre: "Manhattan Old Parr", descripcion: "Whisky Grand Old Parr, Vermouth rosso, Angostura.", precio: 17 },
          { nombre: "Martini espresso Grey Goose", descripcion: "Vodka Grey Goose, licor de café, café expreso.", precio: 17 },
          { nombre: "Paloma José Cuervo", descripcion: "Tequila José Cuervo Tradicional, soda de toronja, jugo de limón, Tajín escarchado", precio: 18 },
          { nombre: "Bloody Mary Grey Goose", descripcion: "Vodka Grey Goose, fat washed jamón serrano, jugo de tomate clarificado, tierra de jamón serrano y tomate cherry", precio: 18.5 },
          { nombre: "Boulevardier", descripcion: "Jack Daniel's, Campari, vermouth rosso.", precio: 18.5 },
          { nombre: "Cosmopolitan Grey Goose", descripcion: "Vodka Grey Goose, Triple sec, jugo de cranberry.", precio: 18.5 },
          { nombre: "Margarita José Cuervo", descripcion: "Tequila José Cuervo Tradicional, Triple sec, zumo de limón, syrup, Tajín escarchado.", precio: 18.5 },
          { nombre: "Old fashion Old Parr", descripcion: "Whisky Old Parr, Angostura, Syrup", precio: 18.5 },
          { nombre: "Padrino Old Parr", descripcion: "Whisky Old Parr, Amaretto.", precio: 18.5 },
          { nombre: "Bourbon fashion", descripcion: "Wild Turkey, azúcar, amargo de angostura", precio: 24 },
        ]),
      },
      {
        id: "soft",
        ...s("Soft", [
          { nombre: "Limonada natural", precio: 4 },
          { nombre: "Limonada imperial", precio: 5 },
          { nombre: "Limonada frutos rojos", precio: 5 },
          { nombre: "Limonada de coco", precio: 5 },
          { nombre: "San Felipe agua mineral", precio: 2.75 },
          { nombre: "Evian agua sin gas", precio: 3.75 },
          { nombre: "San Pellegrino agua con gas", precio: 3.75 },
          { nombre: "Coca Cola / Sprite", precio: 3.75 },
          { nombre: "Coca Cola Zero", precio: 3.75 },
          { nombre: "Cinchona tonic water", precio: 4.8 },
          { nombre: "Cinchona ginger ale", precio: 4.8 },
          { nombre: "Cinchona ginger beer", precio: 4.8 },
        ]),
      },
      {
        id: "energizantes",
        ...s("Energizantes", [
          { nombre: "Red Bull original", precio: 6 },
          { nombre: "Red Bull sugar free", precio: 6 },
          { nombre: "Red Bull green edition", precio: 7 },
        ]),
      },
      {
        id: "cafe",
        ...s("Café", [
          { nombre: "Espresso", precio: 3.75 },
          { nombre: "Doble espresso", precio: 4.75 },
          { nombre: "Americano", precio: 4.75 },
          { nombre: "Capuccino", precio: 4.75 },
          { nombre: "Mocaccino", precio: 4.75 },
          { nombre: "Affogato", precio: 6.5 },
        ]),
      },
      { id: "aromatica", ...s("Aromática", [{ nombre: "Aromática de la casa", precio: 5 }]) },
    ],
  },
  {
    id: "licores",
    franja: "Licores",
    color: "naranja",
    estilo: "bebidas",
    secciones: [
      {
        id: "vinos",
        titulo: "Vinos",
        bloques: [
          {
            subtitulo: "Botellín - 187 ml",
            items: [
              { nombre: "Calvet Sauvignon Blanc 187 ml.", precio: 15 },
              { nombre: "Calvet Merlot 187 ml.", precio: 15 },
            ],
          },
          {
            subtitulo: "Botella - 750 ml",
            items: [
              { nombre: "Marqués de Riscal vino tinto Tempranillo", precio: 50 },
              { nombre: "Marqués de Riscal vino Tempranillo rose", precio: 50 },
              { nombre: "Marqués de Riscal vino blanco Rueda", precio: 50 },
              { nombre: "Salentein Quintar Finca El Portillo Malbec", precio: 50 },
              { nombre: "Zonin Primitivo Puglia vino tinto", precio: 55 },
              { nombre: "Ramon Bilbao Verdejo blanco", precio: 55 },
              { nombre: "Ramon Bilbao Crianza tinto", precio: 55 },
              { nombre: "Marqués de Riscal Arienzo", precio: 60 },
              { nombre: "Navarro Correas Colección Privada Chardonnay", precio: 68 },
              { nombre: "Maison Castel Gran Reserva Pinot Noir", precio: 68 },
              { nombre: "Porto Cruz Ruby", precio: 68 },
              { nombre: "Silk Spice & Tinto Blend", precio: 68 },
              { nombre: "Maison Castel Rosé de Anjou", precio: 70 },
              { nombre: "Undurraga Sibaris Carmenere", precio: 70 },
              { nombre: "Navarro Correas Colección Privada Malbec", precio: 80 },
              { nombre: "Cono Sur Reserva Pinot Noir 75cl", precio: 80 },
              { nombre: "Ramon Bilbao Reserva tinto", precio: 95 },
              { nombre: "Mar de Frades Albariño blanco", precio: 95 },
              { nombre: "Salentein Reserve Malbec", precio: 95 },
              { nombre: "Luigi Bosca Insignia Cabernet Sauvignon", precio: 100 },
            ],
          },
        ],
      },
      {
        id: "champagne",
        titulo: "Champagne - Espumantes",
        bloques: [
          {
            subtitulo: "Botellín - 350 ml",
            items: [
              { nombre: "Chandon Mini Rosé (ARG)", precio: 27 },
              { nombre: "Moët & Chandon Imperial Brut (FRA)", precio: 117 },
              { nombre: "Moët & Chandon Rosé Imperial (FRA)", precio: 130 },
            ],
          },
          {
            subtitulo: "Botella - 750 ml",
            items: [
              { nombre: "Maison Castel Cuvée Gold Brut (FRA)", precio: 75 },
              { nombre: "Martini Rosé (ITA)", precio: 80 },
              { nombre: "Martini Prosecco (ITA) + Red Bull", precio: 80 },
              { nombre: "Chandon Demi Sec (ARG)", precio: 85 },
              { nombre: "Chandon Brut Rosé (ARG)", precio: 95 },
              { nombre: "Moët & Chandon Brut Imperial (FRA)", precio: 300 },
              { nombre: "Moët & Chandon Rosé Imperial (FRA)", precio: 360 },
              { nombre: "Dom Pérignon (FRA)", precio: 1000 },
              { nombre: "Dom Pérignon Blanc Etiqueta Luminosa (FRA)", precio: 1600 },
            ],
          },
        ],
      },
      {
        id: "whisky",
        copaYBotella: true,
        ...s("Whisky", [
          { nombre: "Grand Old Parr - Red Bull", precio: 15, botella: 175 },
          { nombre: "Buchanan's Deluxe - Red Bull", precio: 15, botella: 175 },
          { nombre: "Johnnie Walker Black Label - Red Bull", precio: 15, botella: 185 },
          { nombre: "Jack Daniel's", precio: 18, botella: 210 },
          { nombre: "Wild Turkey Bourbon", precio: 22, botella: 235 },
          { nombre: "Dewar's 18 años", precio: 20, botella: 235 },
          { nombre: "Johnnie Walker Swing", precio: 22, botella: 250 },
          { nombre: "Johnnie Walker Gold Label", precio: 24, botella: 270 },
          { nombre: "Johnnie Walker Blue Label", precio: 85, botella: 999 },
        ]),
      },
      {
        id: "single-malt",
        copaYBotella: true,
        ...s("Single malt", [
          { nombre: "Glenmorangie The Original", precio: 18, botella: 210 },
          { nombre: "Glenmorangie Lasanta", precio: 24, botella: 270 },
          { nombre: "Glenmorangie Nectar D'Or 15 años", precio: 32, botella: 360 },
        ]),
      },
      {
        id: "ron",
        copaYBotella: true,
        ...s(
          "Ron",
          [
            { nombre: "San Miguel Solera", precio: 13, botella: 120 },
            { nombre: "Santa Teresa Solera", precio: 15, botella: 175 },
            { nombre: "Zacapa Ambar", precio: 18, botella: 210 },
            { nombre: "Zacapa 23 años Solera", precio: 32, botella: 360 },
            { nombre: "Zacapa XO Solera", precio: 48, botella: 530 },
          ],
          "+$3,00 Mojito tradicional",
        ),
      },
      {
        id: "vodka",
        copaYBotella: true,
        ...s(
          "Vodka",
          [
            { nombre: "Smirnoff Spicy Tamarind", botella: 125 },
            { nombre: "Grey Goose - Red Bull", precio: 15, botella: 175 },
            { nombre: "Belvedere", precio: 20, botella: 210 },
          ],
          "+$4,00 Moscow mule",
        ),
      },
      {
        id: "gin",
        copaYBotella: true,
        ...s(
          "Gin",
          [
            { nombre: "Bombay - Red Bull Red Edition", precio: 13, botella: 125 },
            { nombre: "Tanqueray London Dry", precio: 14, botella: 135 },
            { nombre: "Tanqueray Ten", precio: 16, botella: 190 },
          ],
          "+$3,00 Frutos rojos - naranja",
        ),
      },
      {
        id: "tequila",
        copaYBotella: true,
        ...s(
          "Tequila",
          [
            { nombre: "José Cuervo Tradicional", precio: 16, botella: 190 },
            { nombre: "Reserva 1800 Cristalino", precio: 22, botella: 230 },
            { nombre: "Patrón Silver", precio: 25, botella: 270 },
            { nombre: "Don Julio Blanco", precio: 25, botella: 285 },
            { nombre: "Patrón Reposado", precio: 28, botella: 325 },
            { nombre: "Don Julio Reposado", precio: 28, botella: 325 },
            { nombre: "Don Julio 70", botella: 480 },
            { nombre: "Don Julio 1942", botella: 900 },
          ],
          "+$3,00 Sangrita / cantarito / paloma",
        ),
      },
      {
        id: "mezcal",
        copaYBotella: true,
        ...s(
          "Mezcal",
          [
            { nombre: "Mezcal Ojo de Tigre Joven", precio: 20, botella: 210 },
            { nombre: "Don Ramón", precio: 25, botella: 285 },
          ],
          "+$3,00 Sangrita / cantarito / paloma",
        ),
      },
      {
        id: "aguardiente",
        copaYBotella: true,
        ...s("Aguardiente", [{ nombre: "Antioqueño Real Amarillo", precio: 11, botella: 125 }]),
      },
      {
        id: "licores-cremas",
        copaYBotella: true,
        ...s("Licores & cremas", [
          { nombre: "Branca Fernet", precio: 13, botella: 120 },
          { nombre: "Crema de whisky Baileys", precio: 13, botella: 120 },
          { nombre: "Chinchón dulce", precio: 13 },
          { nombre: "Cointreau", precio: 15 },
        ]),
      },
      {
        id: "cognac",
        copaYBotella: true,
        ...s("Cognac", [
          { nombre: "Cognac Hennessy VS", precio: 23, botella: 250 },
          { nombre: "Cognac Hennessy XO", precio: 80, botella: 900 },
        ]),
      },
      {
        id: "cerveza",
        ...s(
          "Cerveza",
          [
            { nombre: "Estrella Damm Free (España)", precio: 6 },
            { nombre: "Latitud Cero", precio: 6 },
            { nombre: "Peroni (Italia)", precio: 7 },
            { nombre: "Estrella Damm (España)", precio: 8 },
          ],
          "+$3,00 Chelada",
        ),
      },
    ],
  },
];

// Siempre con signo de dólar y coma decimal, igual que los suplementos de la carta impresa ("+$3,00").
export const formatoPrecio = (n: number) => "$" + n.toFixed(2).replace(".", ",");

// Nota de precios que se muestra al principio y al final de la carta.
// Falta que el local confirme si los precios ya incluyen IVA y servicio: hasta entonces queda como pendiente.
export const notaPrecios = {
  moneda: "Precios en dólares estadounidenses (USD).",
  impuestos: "[completar: ¿los precios incluyen IVA y servicio?]",
};
