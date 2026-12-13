# Plan del rediseño visual (paso 3) — pendiente de aprobación

Rama `redesign/visual`. Base: `design-inventory.md` y las capturas de `docs/redesign/antes/` (375, 768 y 1440 px, 2026-12-13).
Skills usadas: **design-taste-frontend** (principal), **frontend-design** (base), **emil-design-eng** y **review-animations** (movimiento), **playwright-cli** (verificación), **web-design-guidelines** (auditoría final).

---

## 0. Brief, completado solo con fuentes

| Campo | Lo que dicen las fuentes | Fuente |
|---|---|---|
| Qué es | "Rooftop, restaurante y piano bar" en los pisos 10 y 11 del Edificio Presidente, La Pradera | Instagram, Mundo Diners, `restaurante.json` |
| Ambiente | "Ecléctico y sofisticado"; "lo extravagante y gourmet son el mood"; tonos **rojos y dorados** que se repiten; iluminación pensada para "dar calidez e intimidad"; esculturas de cabezas que salen de espejos; murales de artistas ecuatorianos; ventanales con Quito de noche | Mundo Diners (dic. 2025); Forbes Ecuador (9 ene. 2026) |
| Protagonista | El piano de cola rojo (un sintetizador con forma de piano de cola), "centro de atención" de cada noche; acróbatas en un aro sobre la barra; tres elencos que rotan y DJ | Forbes, Mundo Diners |
| Público | Los fundadores lo pensaron como espacio "ideal para reuniones de altos ejecutivos y cierres de negocios" y quieren que sea un ícono para turistas. Consumo de unos US$ 50 por persona. El formulario actual ya contempla cumpleaños y aniversarios | Forbes; `restaurante.json` (Forbes y Restaurant Guru) |
| Objetivo | Que la persona vea la carta y escriba por WhatsApp | Tu brief |
| Lo que piden las reseñas | Elogian el ambiente, la vista, los cócteles y la música en vivo. Se quejan de enterarse del cover y del parqueadero al pagar (no confirmados: **no se publican**) | `docs/chatbot-investigacion.md` |

**No se inventa:** sin edades, citas, calificaciones ni cifras que no estén arriba. Lo marcado `[completar]` en los datos sigue igual.
**Falta de tu parte (opcional):** las 2–3 URLs de referencia. Si no las hay, sigo las referencias de "lugar" de la skill (Daunt Books, Prufrock, Gail's, Tartine…) solo en estructura, nunca en estilo.

## 1. Dónde mandan tus restricciones sobre las skills

design-taste-frontend está hecha para locales con **fondo claro y plano**, sin degradados, sin paralaje ni apariciones al bajar, con fotos de stock si faltan y sin teléfono real. Eso choca con la marca y con tus reglas, así que **en esos puntos gana el brief**:

| La skill pide | Se hace |
|---|---|
| Paleta clara "flour-terracotta" | Paleta actual (Restricción 1) |
| Nada se mueve al bajar; sin paralaje | Se conservan la aparición escalonada, el paralaje y los videos con el desplazamiento (Restricción 3), afinados |
| Fotos de stock si faltan | Ninguna: solo las fotos del local (Restricción 2) |
| Sin teléfono "real" | El número real se queda: es el canal de reservas |
| Sin degradados ni secciones oscuras | Se conservan los fondos oscuros y los degradados de la paleta |

**Lo que sí se toma de las skills:** una sección por pantalla, bordes izquierdo y derecho iguales, la visita completa (dirección, horario, cómo llegar) en un solo bloque, texto de listas a 16 px, una acción principal por pantalla, barra de acciones en el celular, ninguna palabra encima de las fotos, composiciones de fotos variadas y un solo "momento" tipográfico. De frontend-design: menos etiquetas en mayúsculas espaciadas, menos cadenas con "·", menos flechas → pegadas a cada botón, y un solo elemento atrevido. De Emil: interacciones de UI en menos de 300 ms con `ease-out`, ningún `transition: all` y respuesta al presionar los botones.

## 2. Dirección estética: "la noche en el piano rojo"

- **El elemento memorable (uno solo):** el **arco con filo dorado**. Ya está en la portada, en Cómo llegar y en Quiénes somos, y existe en el local (`arcos-cabeza.webp`, `busto-arcos.webp`). Será el marco de las fotos principales de cada sección. Todo lo demás queda quieto y sobrio: fondo obsidiana, líneas finas marfil y el dorado solo para lo importante.
- **Rojo y dorado con calidez**, como lo describe Forbes: el vino y el rojo para las acciones (WhatsApp, Ver la carta), el dorado para filos y títulos, nunca los dos compitiendo en el mismo bloque.
- **Más fotos reales del local:** hoy solo se ven 7 fotos; pasan a 14 con las 7 que existen sin uso (ver sección 4).
- **Copy:** directo y en segunda persona, sin frases de relleno. Se conservan los textos actuales salvo los que la skill marca como genéricos; todo cambio de texto se lista en el resumen.

## 3. Tipografía (necesita tu OK)

- **Bodoni Moda se queda para títulos, el logo y los números grandes.** Es la identidad del sitio y de la carta.
- **Propuesta: una sans de lectura para el texto corrido, las listas y los botones,** a 16 px como mínimo. Hoy todo va en Bodoni: a 13–15 px, sobre fondo oscuro y en el celular, sus trazos finos se leen mal (se ve en las capturas de Horarios y de la reserva). La skill sugiere **Nunito Sans** como pareja de una serif para restaurantes. Es de Google Fonts, igual que Bodoni: no agrega dependencias npm, solo un `<link>`.
- **Menos mayúsculas espaciadas:** las etiquetas ("DÓNDE SUBIR", "MARTES"…) pasan a tipo oración. Las mayúsculas quedan solo en el logo.
- **Alternativa si prefieres no sumar fuente:** todo en Bodoni, con el texto corrido a 17–18 px y peso 500.

## 4. Estructura de secciones (mobile-first) y dónde va cada imagen

Orden propuesto, pensado en el objetivo (carta → WhatsApp). **Cambia el orden de Julian** (hoy Quiénes somos va segundo): confírmalo con él.

| # | Sección (id sin cambios) | Qué muestra | Imágenes | Acción |
|---|---|---|---|---|
| 1 | Portada `#inicio` | Se conserva la portada que se expande. Debajo del arco, una frase con lo que es y dónde (por ejemplo: "Rooftop, restaurante y piano bar en los pisos 10 y 11 del Edificio Presidente, La Pradera") y el horario | `portada-brindis`, `salon-rojo-piano` (sin cambios) | **Ver la carta** + **Escribir por WhatsApp**, también visibles en el celular (hoy el celular no muestra botón) |
| 2 | La carta `#carta` (antes 5.º) | Libro de la carta como pieza central; al lado, dos fotos reales de platos | **`plato-1` y `plato-2` vuelven a mostrarse** (composición `pair`, en arco) | Abrir la carta |
| 3 | Mixología `#mixologia` | Se conserva: videos, menú y flechas | `servir-*.mp4/.jpg`; **`barra-mixologia` vuelve** como póster de respaldo y foto con movimiento reducido | — |
| 4 | Noches en vivo `#shows` | Galería de eventos: foto grande y cuatro pequeñas. **Los textos salen de encima de las fotos y van debajo** (la skill prohíbe palabras sobre fotos; además mejora el contraste) | las 5 de `eventos.ts` (sin cambios) | Cotizar un evento (WhatsApp) |
| 5 | El lugar `#nosotros` (antes 2.º) | Quiénes somos, el equipo y los pisos 10 y 11; en el celular la foto aparece arriba (hoy queda fuera de la pantalla) | `salon-sofa-rojo` + **vuelven `salon-mesa-redonda`, `arcos-cabeza` y `busto-arcos`** (composición `trio`) | — |
| 6 | Cómo llegar `#visita` + Horarios `#horarios` | Se conservan el video en arco y el bloque de Horarios con "abierto ahora". Quedan seguidos y con el mismo sistema visual | `llegar.mp4`, `llegar-inicio.jpg`, `llegar-fin.jpg`; **vuelve `fachada.webp`** (foto real de la puerta) como respaldo si el video no carga | Abrir en Google Maps, Llamar |
| 7 | Reserva `#reservar` | Mismo formulario y la misma lógica; solo cambia el estilo (campos de 44 px, texto de 16 px) | — | Reservar por WhatsApp |
| 8 | Cierre `#cierre` | La palabra EXCÉNTRICO deja de ser solo contorno (la skill lo marca como ilegible) y pasa a dorado lleno. Es el "momento" tipográfico | — | Escribir por WhatsApp |

- **Siguen sin mostrarse (pero no se borran):** `llegar-edificio/cerca/entrada.webp` y los videos `bloody/colmena/raices` (el equipo los reemplazó), y `cabeza-escultura.png`, que pertenece al chat (el chat sigue fuera de la página hasta que se decida).
- **Optimización:** se crean copias nuevas en AVIF/WebP en 2 tamaños dentro de `public/img/opt/`; **los originales no se tocan**. Se agregan `width`/`height`, `loading="lazy"` (salvo la portada) y textos alt en español donde falten.
- **Barra del celular:** Reservar, Carta, Llegar, Llamar se mantiene, con objetivos táctiles de 44 px.

## 5. Colores: un solo juego de variables

- Un solo archivo de tokens (`src/styles/tokens.css`) con la paleta del inventario, y alias para que `sitio.css`, `carta.css`, `libro.css` y Tailwind (`@theme`) lean de ahí. Se acaban los cuatro juegos repetidos y los valores sueltos.
- Las transparencias se escriben con `color-mix()` o `rgb(from var(--oro) r g b / .35)` sobre el mismo token, sin colores nuevos.
- Contraste: lo mido con web-design-guidelines en el paso 7. **Si un color de la paleta no da AA en algún uso, no lo cambio: te aviso y propongo dónde usarlo.** Sospechosos a revisar: `#968d84` y `#9a9087` sobre obsidiana y el dorado sobre vino.

## 6. Animaciones: cómo se adapta cada una (ninguna se elimina)

| Inventario | Adaptación |
|---|---|
| A1 Portada que se expande | Igual. El cuadro final con los dos botones queda dentro de la pantalla en 375 px |
| A2 Bajada automática | Igual |
| A3 Aparición escalonada | Se conserva el efecto: retraso entre elementos de 60 ms (hoy por índice, hasta 6), `ease-out` de Emil `cubic-bezier(.23,1,.32,1)`, 0,5 s, desplazamiento de 16 px. Se mueve en bloques (título, texto y luego fotos), no elemento por elemento |
| A4 Revelado de fotos con clip-path | Igual, aplicado a las fotos en arco nuevas; 0,9 s |
| A5 Palabra del cierre | Igual, sobre la palabra en dorado lleno |
| A6 Paralaje | Igual (±6 %), solo en fotos, nunca en texto |
| A7 Botón magnético | Igual en "Reservar" y en los botones principales; solo con mouse |
| A8 Luz que sigue al cursor (Horarios) | Igual |
| A9 / A10 Videos con el desplazamiento | Sin cambios de lógica; solo encuadre (arco y menú) |
| A11 Encaje entre pantallas | Igual (`mandatory` + `scroll-snap-stop`) |
| A12 Cabecera que se compacta | 0,4 s → 0,25 s `ease-out` |
| A13 Libro de la carta | Igual (ya cumple: tiempos de "pantalla completa", no de UI) |
| K1–K12 @keyframes | Todos se quedan; los rebotes "Desliza…" pasan a 1,8 s; `acercamiento-lento` y `deriva` iguales |
| Transiciones hover (3.3) | Todas se quedan; se quita `transition: all` (carta.css:65) por propiedades explícitas; hover de UI a 160–250 ms `ease-out`; zoom de foto 1,03 dentro de su marco |

**Nuevas (sutiles, del mismo estilo):**
1. Presión de los botones: `scale(.97)` a 160 ms (Emil, "los botones deben responder").
2. Subrayado que se dibuja en los enlaces de texto que hoy no lo tienen (ya existe `link-draw`: se extiende).

Todas respetan `prefers-reduced-motion`. Las paso por **review-animations** en el paso 5.

## 7. Lo que no se toca

Lógica, rutas (`/`, `/carta?mesa=N`), anclas, datos (`src/data/*`), el formulario de reserva y su mensaje de WhatsApp, enlaces a WhatsApp, Instagram, Facebook y TikTok, `tel:` y Google Maps, el chatbot (`Asistente.tsx` y n8n) y los videos.

## 8. Cómo lo voy a hacer

1. Tokens y tipografía (un commit).
2. Una sección por commit, mobile-first: Portada → Carta → Mixología → Noches en vivo → El lugar → Cómo llegar y Horarios → Reserva → Cierre → página `/carta`.
3. review-animations sobre todo lo que se mueve.
4. Capturas con Playwright en 375, 768 y 1440 por sección; máximo 3 rondas de corrección; revisión de errores 404 y de imágenes estiradas o pixeladas.
5. web-design-guidelines sobre los archivos tocados.
6. Checklist contra `design-inventory.md`, con capturas de antes y después.
