# Cócteles en Unreal, versión 2: especificación para un resultado fotorrealista

La versión 1 (ver el README, 2026-12-07) salió gris, con manchas y sin parecido a los cócteles reales. Este documento corrige las causas y fija qué tiene que verse, cómo se construye y cómo se valida antes de renderizar.

## 1. Por qué falló la versión 1

| Problema | Causa | Corrección |
|---|---|---|
| Vidrio gris y opaco, como esmerilado | **Error conocido de Unreal 5.8:** el vidrio hecho con *Substrate* sale negro u opaco en el Path Tracer cuando tiene refracción. Lo confirmó el personal de Epic en el foro ("Substrate Glass Rendering Black and Opaque Only in Path Tracer in 5.8"). | **Substrate desactivado** en el proyecto (`r.Substrate=False` en `Config/DefaultEngine.ini`; respaldo en `C:\Users\julis\ExcentricoRender\DefaultEngine.ini.respaldo`). Se usa el vidrio clásico que documenta Epic (sección 4). |
| El vidrio no se distingue del fondo | Fondo totalmente negro: el vidrio solo se ve por lo que refleja y refracta, y no había nada que reflejar ni refractar. | Escenario real del local (sección 2): mármol negro con vetas, arcos de neón dorado desenfocados y luces de contorno. |
| Borde con "manchas negras pixeladas" | La tierra de jamón eran partículas sueltas, y el Bloody Mary real **no lleva tierra en el borde**. | Se quita del borde. La guarnición real va en un palillo (sección 3). |
| No se parecía al cóctel real | No había fotos; se diseñó a ciegas. | Ahora hay foto real del Bloody Mary y del estilo fotográfico del local (sección 2). |
| Llenado y chorro falsos | El chorro era una malla que se estiraba. | Sin chorro falso: animaciones en bucle de "reposo" con movimiento real (sección 5). |

## 2. Referencias (todas en `C:\Users\julis\ExcentricoRender\referencias\`)

- `web\bloody_mary_REAL_forbes.webp`: **el Bloody Mary real del local** (foto de Forbes Ecuador, diciembre de 2025). Es la referencia principal.
- `instagram\coctel_1.jpg` … `coctel_7.jpg` y `hoja_instagram.jpg`: sesión de fotos de cócteles publicada por el local (@excentrico_uio, post "No solo se trata de un cóctel…"). Marcan **el estilo**: barra de mármol negro con vetas blancas muy pulida (refleja el vaso como un espejo), arcos de neón dorado al fondo muy desenfocados, lámpara de mesa de bronce, luz cálida y fondo casi negro. No dicen qué cóctel es cada uno: no se usan para la forma de Raíces ni de Colmena.
- `sitio\`: fotos de la barra y del salón que ya usa la web (paleta dorada y roja).
- `assets\Marble016\`: textura de mármol negro con vetas blancas en 4K (ambientCG, licencia CC0).
- `assets\warm_bar_4k.hdr`: HDRI de un bar cálido de noche (Poly Haven, CC0), para reflejos e iluminación de ambiente.

## 3. Qué tiene que verse en cada cóctel

Medidas en centímetros de Unreal (1 unidad = 1 cm).

### Bloody Mary clásico (según la foto real)
- **Vaso:** highball recto y alto, de pared fina. Unos 6,5 cm de diámetro y 15 cm de alto, pared de 0,2 cm y fondo macizo de 0,8 cm. Borde liso, sin tierra.
- **Líquido:** jugo de tomate clarificado, **ámbar anaranjado translúcido** (no rojo, no amarillo pálido). Color de transmisión de referencia: `#E8A23C`, un poco turbio. Llenado hasta el 85 %.
- **Hielo:** 3 o 4 cubos transparentes asomando arriba.
- **Garnish:** palillo de bambú con nudo, cruzado en diagonal sobre el borde. Lleva una lámina crujiente de jamón serrano (rojo oscuro y brillante), una bolita blanca [confirmar qué es], un tomate cherry rojo y una hoja verde pequeña [confirmar: ¿albahaca?].
- **Base:** alfombrilla de bar de bronce con relieve en zigzag (se ve en la foto).
- Precio en la carta: $13. Vodka *fat-washed* con jamón serrano, jugo de tomate clarificado e ishpingo; el ishpingo no se ve.

### Raíces del Valle (sin foto: forma y vaso supuestos) [confirmar con foto del local]
- **Líquido:** pulpa de ovo, kéfir, soda de toronja, jarabe de leche y limón. **Opaco-turbio**, amarillo anaranjado (`#E9A048`) con dispersión interna (no transparente como el Bloody). Burbujas finas subiendo por la soda.
- **Vaso:** highball, igual al del Bloody para mantener la familia.
- **Garnish:** ninguno inventado. Si el local manda una foto, se agrega.

### Flor de la Colmena (sin foto del vaso) [confirmar con foto del local]
- **Vaso:** copa coupé.
- **Líquido:** hidromiel, azahar, jazmín, lima y miel. **Dorado miel transparente** (`#C98A1E`).
- **Espuma de jengibre:** capa blanca de unos 0,8 cm, con microburbujas.
- **Garnish:** trozo de panal real sobre la espuma, con celdas hexagonales y cera translúcida dorada. Es el único garnish confirmado por la prensa.

## 4. Cómo se construye

### Escenario (el mismo para los tres)
- **Barra:** plano grande con el material Marble016: color, normal (DX) y rugosidad. Rugosidad baja (0,05 a 0,15) para que el vaso se refleje.
- **Fondo:** 3 o 4 arcos de tubo de neón (material emisivo cálido, unos 2700 K, intensidad alta) a 2 o 3 m detrás del vaso, más algunos puntos de luz cálidos sueltos. Con apertura f/2 quedan como bokeh dorado, igual que en las fotos del local.
- **Luz:**
  - HDRI `warm_bar_4k.hdr` como Sky Light (baja intensidad), solo para reflejos.
  - **Dos rect lights verticales y estrechas detrás del vaso, a los lados:** son las que dibujan los bordes del vidrio. Sin ellas el vidrio no se ve.
  - Una key light cálida suave arriba y adelante.
  - Opcional: lámpara de mesa de bronce fuera de foco, como en las fotos.
- **Cámara:** CineCamera de 85 mm, sensor 4:5, f/2.0, a la altura de la barra y un poco por encima del borde del vaso, con foco en el líquido.

### Vidrio (clásico, Substrate desactivado; receta oficial de Epic para el Path Tracer)
- Shading Model **Default Lit** · Blend Mode **Translucent** · Lighting Mode **Surface Forward Shading** · Refraction Method **Index of Refraction**.
- Opacity **0**, Metallic **1**, Base Color **0,04** (gris), es decir ((1,5−1)/(1,5+1))². Roughness **0,02**. Index of Refraction **1,5**.
- La malla del vaso es un **sólido cerrado con grosor real**: pared exterior, pared interior y fondo grueso. Bordes redondeados y suficientes segmentos (128 alrededor) para que no se vean facetas.

### Líquido
- Malla cerrada aparte. Su pared toca la pared interior del vaso (puede solaparla 0,01 cm para evitar una capa de aire falsa) y tiene un menisco arriba.
- Material igual al del vidrio, pero con IOR **1,34** y Base Color 0,02.
- El color sale del nodo **Absorption Medium** (Transmittance Color, ajustado a la distancia), no de Base Color. Así el color es más intenso donde hay más líquido, como en la foto.
- Raíces del Valle: además, dispersión (subsurface o *volumetric* en el Path Tracer) para que se vea turbio.

### Hielo, espuma y garnish
- **Hielo:** cubos con bordes redondeados de 0,2 cm, IOR 1,31 y alguna burbuja de aire interna.
- **Espuma:** opaca, subsurface blanco cálido, con un normal de ruido fino.
- **Panal:** celdas hexagonales modeladas y cera con subsurface ámbar.
- **Tomate cherry:** subsurface rojo y muy brillante.
- **Jamón:** lámina ondulada con subsurface rojo oscuro, brillante.
- **Palillo:** bambú mate.

### Path Tracer
- Samples por píxel: **256** para la imagen de validación y **128 con el denoiser** para las secuencias.
- Max Bounces **32** o más: el vidrio con líquido necesita muchos rebotes de refracción.
- Activar "Reference Motion Blur" solo si hay movimiento rápido.
- Sin canal alfa: el vidrio necesita el fondo real para verse bien, así que se renderiza el cuadro completo.

## 5. Animación (bucles de "reposo", sin chorro falso)

6 s (180 cuadros a 30 fps) por cóctel, y el último cuadro empalma con el primero:
- Acercamiento de cámara muy lento (2 a 3 %) o giro de 5 a 8° alrededor del vaso, de ida y vuelta.
- Brillo que recorre el vidrio (una rect light que se desplaza).
- Bloody: el hielo se mueve 1 o 2 mm.
- Raíces: burbujas que suben y se reinician en bucle.
- Colmena: la espuma "respira" muy poco.
- Bokeh del fondo con un parpadeo cálido muy leve.

## 6. Validación antes de renderizar todo (obligatoria)

1. Renderizar **una imagen fija por cóctel** (1080×1350, 256 spp) en `C:\Users\julis\ExcentricoRender\v2\fijas\`.
2. Compararla con la foto real o con las referencias. Aprueba solo si:
   - el vidrio es transparente, tiene bordes nítidos y refracta el fondo;
   - el líquido tiene el color de la sección 3 y se ve más denso en el centro;
   - el mármol refleja el vaso;
   - el fondo dorado está desenfocado;
   - no hay ruido, manchas ni facetas.
3. Solo entonces se renderizan las secuencias. Salida en `C:\Users\julis\ExcentricoRender\v2\frames\<coctel>\`.

## 7. Entrega para la web
- Por cóctel: `public/video/cocteles/<coctel>.mp4` (H.264, CRF 20, `+faststart`), `<coctel>.webm` (VP9) y `<coctel>.jpg` (póster, primer cuadro). Menos de 3 MB por video.
- La integración en `Mixologia.tsx` se hace **después** de aprobar las imágenes fijas.
