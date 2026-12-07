# Animación hiperrealista de los cócteles (Unreal Engine)

Guía para hacer en Unreal Engine la animación de los tres cócteles de la sección **Mixología** y luego ponerla en la web.
Mientras no existan esos videos, la web sigue usando el vaso dibujado en SVG (`src/components/ui/copa-liquida.tsx`).

> **Antes de modelar, pedir al local (Katherine Romero, barra) una foto de cada cóctel recién servido**, con el vaso y la decoración reales.
> Para que sea hiperrealista, la referencia tiene que ser la bebida real, no una suposición. En esta guía se marca
> con **[confirmar]** todo lo que no está publicado.

## 1. Qué tiene cada cóctel (fuentes)

Fuentes: la carta oficial del local (PDF `MENU_EXCENTRICO_FINAL_10%_8JUNIO`, copiada en `src/data/carta.ts`) y Forbes Ecuador
("Lo extravagante y gourmet son el mood de este rooftop", dic. 2025, entrevista a la bartender Katherine Romero).
Su estilo: "coctelería sostenible con enfoque minimalista": presentaciones limpias, poca decoración, sabores protagonistas.

### Bloody Mary clásico (cóctel, $13)
- **Carta:** vodka, *fat washed* de jamón serrano, **jugo de tomate clarificado**, tierra de jamón serrano y tomate cherry.
- **Forbes:** lleva **ishpingo** ("canela amazónica"); bebida que refresca. Foto de Forbes: "Bloody Mary clásico con jamón serrano y tomate cherry".
- **Cómo se ve (deducido de los ingredientes):**
  - **No es rojo.** El jugo de tomate clarificado es casi **transparente, dorado pálido / color paja** (se filtra la pulpa y queda el "agua" del tomate). El vodka es incoloro. Resultado: líquido limpio, brillante, amarillo pajizo muy claro.
  - *Fat washed* de jamón: el vodka se infusiona con grasa de jamón y luego se congela y filtra; **no deja grasa visible** (quizá un brillo muy leve).
  - **Tierra de jamón serrano:** migas de jamón deshidratado, color rojo-teja oscuro, textura de "tierra". [confirmar si va en el borde del vaso, encima o al lado]
  - **Tomate cherry:** rojo brillante, probablemente en un palillo. [confirmar posición]
  - **Ishpingo:** el cáliz seco del fruto (el "sombrero"): una copita leñosa marrón de 1 a 2 cm. [confirmar si se ve en el vaso o solo aromatiza]
  - Vaso y hielo: [confirmar]

### Raíces del Valle (sin alcohol, $9)
- **Carta:** pulpa de **ovo**, pectina, **agua de kéfir**, **soda de toronja**, jarabe de leche, jugo de limón.
- **Forbes:** mocktail de autor de Katherine Romero.
- **Ingredientes:**
  - **Ovo** (*Spondias purpurea*, "ciruela" del valle de Ambuquí): por fuera rojo purpúreo al madurar; **pulpa amarilla, jugosa y agridulce**.
  - El agua de kéfir es un fermento natural con gas, algo turbio. La soda de toronja es efervescente y rosada muy pálida.
  - El **jarabe de leche** suele usarse para clarificar (técnica *milk punch*): deja la bebida sedosa y translúcida.
- **Cómo se ve (probable):** translúcido, **ámbar-durazno / amarillo anaranjado**, con **burbujas finas** que suben (kéfir + soda). [confirmar color, vaso, hielo y decoración]

### Flor de la Colmena (sin alcohol, $9)
(En la web se llama "Flor de Colmena"; en la carta, "Flor de la colmena".)
- **Carta:** hidromiel artesanal, infusión de flor de azahar y jazmín, jugo de lima, miel floral, **espuma de jengibre**, perfume de **mushuango**.
- **Forbes:** su decoración es **un pedazo de panal de miel de abeja**.
- **Ingredientes:**
  - El **mushuango** ("Mushuk angu") es una liana amazónica de aroma dulce; aquí va como "perfume", es decir, atomizado encima, y no se ve.
  - La hidromiel y la miel dan un color **miel dorado**. El azahar y el jazmín son infusiones claras y no cambian el color.
- **Cómo se ve (probable):** líquido **dorado miel**, limpio, con una **capa de espuma blanca de jengibre** arriba y **un trozo de panal** (celdas hexagonales de cera, con miel brillante escurriendo) sobre la espuma o en el borde. [confirmar vaso (por la espuma, quizá copa coupé o Nick & Nora) y si lleva hielo]

## 2. Qué animar (guion por cóctel)

Dos clips por cóctel, para que la web los combine:

1. **"Servido"** (3 a 4 s, una vez): el vaso vacío sobre la barra de mármol negro → el líquido cae y llena el vaso → la decoración cae en su sitio (tomate cherry, panal) → se asienta.
   - Bloody Mary: chorro dorado muy claro y limpio; al final, la tierra de jamón y el tomate.
   - Raíces del Valle: llenado con burbujas que suben con fuerza y se calman.
   - Flor de la Colmena: líquido miel; la espuma de jengibre se forma o se coloca encima; el panal se posa sobre la espuma y escurre una gota de miel.
2. **"Reposo"** (4 s, en bucle perfecto): el vaso lleno, quieto. Burbujas finas, un brillo de luz que recorre el vidrio y condensación con alguna gota que baja. El último cuadro debe empalmar con el primero.

## 3. Cómo hacerlo hiperrealista en Unreal

- **Líquido del servido:** las simulaciones de fluido se ven más reales hechas en **Houdini (FLIP)** o **Blender (Mantaflow/FLIP)** e importadas como **Alembic / Geometry Cache**. También se puede probar **Niagara Fluids** dentro de Unreal, pero para primeros planos de un vaso suele quedar menos fino.
- **Materiales:**
  - Vidrio con grosor real, IOR ≈ 1,5.
  - Líquido translúcido con refracción y absorción por profundidad (más intenso donde hay más líquido), IOR ≈ 1,33 a 1,36.
  - Hielo con IOR ≈ 1,31 y pequeñas burbujas o grietas dentro.
  - Panal de cera con subsuperficie (*subsurface*) y miel brillante.
  - Espuma con *subsurface* blanco y microburbujas.
- **Render final con Path Tracer** (desde Movie Render Queue / Movie Render Graph): da refracciones, cáusticas y vidrio realistas. Usar suficientes muestras para que no haya ruido en el vidrio.
- **Luz igual a la foto de fondo** (`public/img/barra-mixologia.webp`), para que el vaso parezca estar en esa barra:
  - luz principal **dorada cálida** desde atrás y arriba (las estanterías doradas);
  - **contraluz roja** desde abajo (la luz LED roja del borde de la barra);
  - ambiente oscuro;
  - reflejo del mármol negro bajo el vaso.
- **Cámara:** 3/4, apenas por debajo del borde del vaso, lente de unos 85 mm, poca profundidad de campo.

## 4. Qué entregar para la web

- **Formato:** 1080 × 1350 px (vertical 4:5), 30 cuadros por segundo, **con fondo transparente (canal alfa)**. El vaso va encima de la foto de la barra, así que no debe traer fondo.
  - Renderizar como secuencia **PNG o EXR con alfa** (en Unreal: activar el soporte de canal alfa en el posprocesado del proyecto).
- **Archivos por cóctel** (6 en total):
  - `bloody-servido.webm`, `bloody-reposo.webm`
  - `raices-servido.webm`, `raices-reposo.webm`
  - `colmena-servido.webm`, `colmena-reposo.webm`
  - **WebM VP9 con alfa** (Chrome, Edge, Firefox). Ejemplo con ffmpeg:
    `ffmpeg -framerate 30 -i bloody_%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 2M bloody-servido.webm`
  - Para **Safari / iPhone**: la misma animación en **MOV HEVC con alfa** (se exporta desde una Mac, con Compressor o `avconvert`).
  - Una **imagen fija** (PNG con alfa) del vaso lleno de cada cóctel, para "reducir movimiento" y mientras carga el video.
- **Peso:** apuntar a menos de 3 MB por clip.
- Guardar en `public/video/cocteles/`.

## 5. Cómo se pondrá en la web (cuando estén los videos)

En `Mixologia.tsx`, el vaso SVG se reemplaza por un `<video>` por cóctel, sin sonido y con `playsinline`:
- Al elegir un cóctel se reproduce su "servido" y al terminar se pasa a su "reposo" en bucle.
- Solo se carga el video del cóctel elegido; los demás se precargan cuando la sección está cerca.
- Se pausa cuando la sección no está a la vista.
- Con "reducir movimiento" se muestra la imagen fija.
- La foto de fondo, las hojas, la lista y los turnos automáticos se quedan como están.

No se puede hacer el render de Unreal desde este proyecto: lo hace quien tenga Unreal Engine instalado, siguiendo esta guía.
