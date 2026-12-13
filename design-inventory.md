# Inventario de diseño (Paso 0 del rediseño)

Hecho el 2026-12-13 sobre `main` en `86c4a8d`, rama `redesign/visual`. Es la línea base del rediseño: colores, imágenes y animaciones que deben conservarse.
Leyenda: **EN USO** = se ve hoy en el sitio · **SIN USO** = está en el repo pero hoy no aparece en ninguna página.

---

## 1. Colores

El sitio usa Tailwind 4 sin `tailwind.config`: los tokens están en `@theme` de `src/index.css`. La mayor parte del estilo está en CSS propio (`src/styles/*.css`) con sus propias variables, así que **hay cuatro juegos de variables con los mismos valores repetidos** (`index.css`, `sitio.css`, `carta.css`, `libro.css`).

### 1.1 Paleta base (variables)

| Color | Nombres actuales | Rol |
|---|---|---|
| `#0d0b0e` | `--color-obsidiana`, `--bg`, `--fondo` | Fondo principal (casi negro) |
| `#1a171c` | `--color-carbon`, `--surface` | Superficies: tarjetas, botón y panel del chat |
| `#14182b` | `--surface-2` | Superficie alternativa azulada |
| `#151217` | `--hoja` (carta) | Fondo de las hojas de la carta |
| `#151215` | `--tapa` (libro) | Tapa del libro de la carta |
| `#f5efe6` | `--color-marfil`, `--ink`, `--tinta` | Texto principal (marfil) |
| `#f3ece0` | `--papel` (libro) | Papel de las páginas del libro |
| `#1a1418` | `--tinta` (libro) | Texto sobre el papel del libro |
| `#b9b0a6` | `--color-gris-calido`, `--muted` | Texto secundario |
| `#cfc6ba` | `--tinta-suave` (carta) | Texto secundario de la carta |
| `#968d84` | `--tinta-tenue` (carta) | Texto terciario de la carta |
| `#d4af37` | `--color-oro`, `--gold`, `--oro` | **Acento principal (dorado)**: líneas, títulos, bordes, brillos |
| `rgba(212,175,55,.35)` | `--gold-soft`, `--oro-suave` | Brillo dorado suave |
| `#9c7a22` | `--oro-tinta` (libro) | Dorado oscuro: tinta del índice |
| `#b4975a` | `--oro-mate` (libro) | Dorado mate estampado en la tapa |
| `#5a1520` | `--color-vino`, `--vino` | Vino: botón "Reservar" de la barra del celular, manchas de fondo |
| `#661925` | `--color-vino-claro` | Vino claro: hover del botón primario |
| `#b81d24` | `--red` | Rojo: botón primario (CTA) |
| `#d0262e` | `--red-hover` | Rojo al pasar el mouse |
| `#1b2340` | `--color-azul-noche`, `--blue` | Azul noche: degradados de la portada y del hero |
| `#2a4d3e` | `--color-verde-selva`, `--green` | Verde selva: acentos de Mixología |
| `rgba(245,239,230,.14)` / `.09` | `--line`, `--linea` | Líneas divisorias (marfil translúcido) |

Tipografía (no es color, pero se mantiene): **Bodoni Moda** en todo el sitio (`--serif` = `--sans`).

### 1.2 Tonos derivados, sueltos en el CSS (sin variable)

| Color | Dónde | Rol |
|---|---|---|
| `#000` y `rgba(0,0,0,.25–.9)` | carta.css:58–59, mixologia.css:183–184, sitio.css:782–809, spotlight.tsx | Sombras y máscaras de degradado |
| `rgba(13,11,14,0–.94)` | varios | Velos de fondo (obsidiana translúcida) |
| `rgba(212,175,55,.04–.55)` | varios | Brillos dorados |
| `rgba(245,239,230,.03–.7)` | varios | Líneas y velos marfil |
| `#050405` | mixologia.css:38 | Fondo del marco del video de cócteles |
| `#120f13`, `#3a3238`, `#221d22` | sitio.css:507, 519 | Degradados del botón y del avatar del chat |
| `#10201a` | sitio.css:293 | Degradado verde oscuro de `.mix` |
| `#2a0d10` | sitio.css:351 | Degradado vino oscuro del cierre |
| `#1b1420` | sitio.css:361 | Degradado violeta oscuro de Horarios |
| `#6a1a26` → `#4a111b` | carta.css:90 | Franja "Cocina" de la carta (vino) |
| `#24305a` → `#151c38` | carta.css:91 | Franja "Cócteles" de la carta (azul noche) |
| `#2f5646` → `#1d3a2e` | carta.css:92 | Franja "Licores" de la carta (verde selva) |
| `#ecd27a` | carta.css:100 | Dorado claro: nombre de la franja Licores (por contraste) |
| `#e6ddcd`, `#d9cfbd` | libro.css:61 | Cantos de las hojas del libro |
| `#5b4f49` | libro.css:119, 131 | Texto pequeño del índice del libro |
| `#e9dcc0` | mixologia.css:56 | Palillo de la copa ilustrada (SIN USO, ver 3.4) |
| `rgba(60,40,20,0–.22)` | libro.css | Sombra cálida de las páginas |
| `rgba(184,29,36,.45/.6)`, `rgba(90,21,32,…)` | fondo-carta.css | Manchas rojo y vino de la aurora detrás del libro |
| `rgba(42,77,62,.35–.6)`, `rgba(120,180,150,.25)` | mixologia.css | Brillos verde selva |
| `rgba(255,255,255,.06–.5)` | varios | Reflejos blancos (vidrio, brillos) |

### 1.3 Colores con función propia, fuera de la paleta de marca ⚠️

| Color | Dónde | Rol |
|---|---|---|
| `#5fd38d` + `rgba(95,211,141,…)` | sitio.css:376–377 | Punto verde "Abierto ahora" en Horarios (con pulso) |
| `#8a7f76` | sitio.css:374 | Punto gris "Cerrado" en Horarios |
| `#9a9087` | sitio.css:391 | Días cerrados en Horarios (ajustado por contraste) |
| `#3fbf6f` | sitio.css:523 | Punto "en línea" del botón del chat |
| `#e8b04a` | sitio.css:269 | Texto `.pending` (datos por confirmar) |
| `#ff8a80` | sitio.css:331 | Error de un campo del formulario de reserva |
| `#c0262b`, `#f26b6f`, `#ef8a5b`, `#f6c3a2`, `#e8b440`, `#9c6a12`, `#2f6b3a` | copa-liquida.tsx | Colores de los tres cócteles ilustrados (SIN USO) |

**Pregunta 1:** ¿cuentan estos como parte de la paleta? Mi propuesta: los de estado (verde abierto, gris cerrado, error, por confirmar) **sí**, porque cumplen una función y no son de marca. Los de la copa ilustrada solo si esa ilustración vuelve.

---

## 2. Imágenes y recursos visuales

### 2.1 Fotos y videos EN USO

| Archivo | Peso | Dónde se usa | Texto alt actual |
|---|---|---|---|
| `/img/portada-brindis.webp` | 148 KB | Portada (`Portada.tsx` → `scroll-expansion-hero`): imagen que se expande. También `og:image` y `preload` en `index.html` | "Ilustración de una pareja brindando con copas de cóctel en una mesa de Excéntrico, bajo los arcos de neón y las cabezas esculpidas del salón" |
| `/img/salon-rojo-piano.webp` | 132 KB | Portada: fondo detrás del arco (`bgImageSrc`, alt `""` decorativo) **y** galería de Eventos (`eventos.ts`) | Eventos: "Piano de cola rojo junto a los ventanales, con el mural floral del salón" |
| `/img/salon-sofa-rojo.webp` | 96 KB | Quiénes somos (`Nosotros.tsx`, con `Foto`) | "Sofá de terciopelo rojo alrededor de una mesa redonda servida, con la barra de botellas, la lámpara de flecos y la ciudad de noche al fondo" |
| `/img/barra-roja-acrobata.webp` | 96 KB | Eventos, foto grande (`Shows.tsx` ← `eventos.ts`) | "Acróbata suspendida en un aro sobre la barra iluminada en rojo" |
| `/img/barra-banda.webp` | 220 KB | Eventos (galería) | "Noche en vivo en Excéntrico: barra con botellas iluminadas en rojo y una banda tocando al fondo" |
| `/img/cortina-dorada-ciudad.webp` | 284 KB | Eventos (galería) | "Cortina de malla dorada frente al ventanal, con Quito de noche al fondo" |
| `/img/barra-dorada-estatua.webp` | 208 KB | Eventos (galería) | "Barra dorada del local con una escultura blanca" |
| `/video/llegar.mp4` | 5,1 MB | Cómo llegar (`Visita.tsx`): video del acercamiento al edificio | `aria-label`: "Acercamiento de noche desde la calle al Edificio Presidente, hasta la puerta de Excéntrico Rooftop" |
| `/video/llegar-inicio.jpg` | 104 KB | Cómo llegar: `poster` del video | — (es el póster del video) |
| `/video/llegar-fin.jpg` | 76 KB | Cómo llegar: último cuadro, en lugar del video con "reducir movimiento" | "Entrada de Excéntrico Rooftop de noche: puertas de vidrio bajo el logo iluminado" |
| `/video/cocteles/servir-bloody.mp4` + `.jpg` | 4,7 MB + 64 KB | Mixología (`Mixologia.tsx`, ruta armada con `servir-${id}`): video principal y fondo desenfocado; el `.jpg` es póster/fondo | Fondo con `aria-hidden`; el principal tiene `aria-label` ("Bloody Mary preparándose sobre la barra"…) — corregido el 2026-12-13: el primer inventario decía que faltaba |
| `/video/cocteles/servir-colmena.mp4` + `.jpg` | 3,3 MB + 40 KB | Mixología (Flor de Colmena) | igual |
| `/video/cocteles/servir-raices.mp4` + `.jpg` | 3,5 MB + 40 KB | Mixología (Raíces del Valle) | igual |

### 2.2 Logo, íconos y gráficos EN USO

| Recurso | Dónde | Notas |
|---|---|---|
| `/img/logo-excentrico.png` | `sitio.css:93–95`: se usa como **máscara CSS** (`.brand-logo`) en la cabecera, el pie y la barra de la carta | Toma el color del texto (`currentColor`); sin alt porque va junto a la palabra "Excéntrico" |
| `/img/favicon.png`, `/img/apple-touch-icon.png` | `index.html` | Íconos de la pestaña y del inicio del iPhone |
| SVG en línea: íconos de Instagram, Facebook, TikTok y WhatsApp | `RedesSociales.tsx` (pie) | 4 SVG con su texto accesible en el enlace |
| SVG en línea: flechas | `Mixologia.tsx` | Botones "Cóctel anterior/siguiente" con `aria-label` |
| Grano de papel (SVG `feTurbulence` en data-URI) | `libro.css:15` (`--grano`) | Textura de la tapa y las hojas del libro |
| Aurora de manchas de color | `FondoCarta.tsx` + `fondo-carta.css` | Fondo animado detrás del libro de la carta (CSS puro) |
| Libro de la carta | `LibroCarta.tsx` + `libro.css` | Libro hecho en CSS/HTML (tapa, hojas, índice); no es imagen |

### 2.3 Archivos SIN USO hoy ⚠️

Ninguna página los muestra. Algunos quedaron así por cambios recientes del equipo:

| Archivo | Peso | Historia |
|---|---|---|
| `/img/cabeza-escultura.png` | 84 KB | Avatar del chat: `Asistente.tsx` existe, pero **el chat está quitado de `main.tsx`** (commit `aabfaef`) |
| `/img/llegar-edificio.webp`, `llegar-cerca.webp`, `llegar-entrada.webp` | 112 + 120 + 60 KB | Animación de "Cómo llegar" con fotos, reemplazada por el video (commit `86c4a8d`) |
| `/img/fachada.webp` | 96 KB | Fachada del edificio (versión anterior de "Cómo llegar") |
| `/img/barra-mixologia.webp` | 176 KB | Foto de la barra (Mixología anterior) |
| `/img/arcos-cabeza.webp`, `/img/busto-arcos.webp` | 112 + 136 KB | Arcos con escultura (versiones anteriores de la portada) |
| `/img/plato-1.webp`, `/img/plato-2.webp` | 92 + 104 KB | Platos (sección de carta anterior) |
| `/img/salon-mesa-redonda.webp` | 172 KB | Salón (Quiénes somos anterior) |
| `/video/cocteles/bloody|colmena|raices` `.mp4` + `.webm` + `.jpg` | ~2,3 MB en total | Videos de cócteles en Unreal (Mixología anterior), reemplazados por `servir-*` (commit `d4de0a5`) |

**Pregunta 2:** la Restricción 2 dice "todas las imágenes del inventario deben seguir apareciendo". ¿Incluye estas, que hoy no aparecen? Mi propuesta: **conservar los archivos sin borrarlos, pero no volver a mostrarlos** salvo los que encajen bien en el rediseño (por ejemplo, `plato-1/2` en un adelanto de la carta, o `fachada.webp` como póster de respaldo en Cómo llegar). Te diría cuáles en el plan.

---

## 3. Animaciones y transiciones

Hay tres tipos: **CSS** (`@keyframes` y `transition`), **librería `motion`** (`motion/react` v15, la sucesora de Framer Motion) y **JavaScript propio** (desplazamiento, `IntersectionObserver`, `requestAnimationFrame`). No hay GSAP ni AOS. La curva más usada es `--ease: cubic-bezier(0.22, 1, 0.36, 1)` (sale rápido y frena suave).

**Movimiento reducido:** `sitio.css:444` apaga **todas** las animaciones y transiciones CSS con `prefers-reduced-motion`; además `carta.css`, `libro.css` y `fondo-carta.css` tienen sus propios bloques, y los componentes JS consultan `useReducedMotion` o `matchMedia`.

### 3.1 Inicio: animaciones con JavaScript y `motion`

| # | Animación | Archivo | Elemento | Duración / easing | Qué hace |
|---|---|---|---|---|---|
| A1 | **Portada que se expande** | `ui/scroll-expansion-hero.tsx` (motion) | Imagen en arco `portada-brindis` + fondo `salon-rojo-piano` + título | Sigue al gesto cuadro a cuadro (suavizado propio); textos con `transition` de 0,1 s, 0,2 s y 0,7 s | Al bajar, la foto en arco crece hasta llenar la pantalla, el fondo se desvanece y el título se separa. Atrapa el desplazamiento hasta abrirse; respeta el teclado, los enlaces `#…` y el movimiento reducido |
| A2 | Bajada automática a la bienvenida | `scroll-expansion-hero.tsx` | Página | ~0,8 s, curva suave, una vez por visita | Al abrirse la portada, la página baja sola al texto de bienvenida; se cancela si el usuario sube |
| A3 | **Aparición escalonada al bajar** | `lib/movimiento.ts` + `sitio.css:428–436` | Títulos, textos, listas, fotos, filas de Shows, formulario, Horarios, galería (clase `.revelar`) | Opacidad 0,5 s y desplazamiento 0,6 s, `--ease`, con retraso por índice `--i` (hasta 6) | Entran escalonados la primera vez que se ven (`IntersectionObserver`, margen 6 %) |
| A4 | Revelado de fotos | `sitio.css:432` | `.photo` | Opacidad 0,9 s y `clip-path` 1,3 s, `--ease` | La foto se destapa de abajo hacia arriba (`inset(18% 0 0 0)` → sin recorte) |
| A5 | Revelado de la palabra del cierre | `sitio.css:436` | `.closing-word` | Opacidad 1,2 s y transform 1,4 s | Sube 32 px, crece de 0,96 a 1 y cierra el espaciado de letras (0,3em → normal) |
| A6 | **Paralaje de fotos** | `lib/movimiento.ts` | `.photo img` (`--py`) | Cada cuadro (`requestAnimationFrame`) | La foto se mueve ±6 % más lento que la página |
| A7 | **Botón magnético** | `ui/boton-magnetico.tsx` (motion `useSpring`) | "Reservar" (cabecera), botones de Portada, Cómo llegar y Cierre | Resorte | Con el mouse encima, el botón se inclina hacia el cursor y vuelve con un resorte. Solo con mouse; quieto con movimiento reducido |
| A8 | **Luz que sigue al cursor** | `ui/spotlight.tsx` + `.spotlight*` en `sitio.css` | Sección Horarios | Cada cuadro (2 variables CSS) | Brillo dorado detrás del contenido que sigue al mouse; el borde más cercano se ilumina. Apagado en pantallas táctiles |
| A9 | **Video de Cómo llegar con el desplazamiento** | `lib/useVideoDesplazamiento.ts` + `Visita.tsx` | `llegar.mp4` | Velocidad 1,4× | Con la sección encajada, el primer gesto hacia abajo reproduce el video sin mover la página; hacia arriba lo retrocede; al salir vuelve al inicio |
| A10 | **Video de Mixología con el desplazamiento** | `Mixologia.tsx` (motion `useInView`) | `servir-*.mp4` | 24 cuadros/s, gestos ignorados durante 650 ms | Igual que A9: un gesto prepara el cóctel y otro lo deshace. Al cambiar de cóctel, el nuevo se prepara solo |
| A11 | Encaje entre pantallas | `sitio.css:588–608` | `html.encaje`, secciones | Nativo del navegador | `scroll-snap: y mandatory` y `scroll-snap-stop: always`: cada gesto deja una sección centrada |
| A12 | Cabecera que se compacta | `Cabecera.tsx` + `sitio.css:76–86` | Barra superior, logo y palabra | Alto y borde 0,4 s; fondo 0,4 s; logo 0,4 s, `--ease` | Al bajar, la barra se reduce y se oscurece; marca la sección visible |
| A13 | Libro de la carta | `LibroCarta.tsx` + `libro.css` | Tapa, hojas y libro | Tapa 1,4 s y libro 1,3 s, `cubic-bezier(.6,.05,.25,1)`; hojas 1,15 s, `(.55,.05,.3,1)`; entrada 2,6 s `acercar` + `velo`, `(.65,0,.35,1)` | Al pasar el mouse (o con el primer toque) se abre la tapa y aparece el índice; un clic pasa las hojas, el libro se acerca y entra a `/carta` |
| — | Desplazamiento "sereno" | `lib/desplazamientoSereno.ts` | Página (computadora) | 0,55–0,85 s | **SIN USO:** desactivado en `Inicio.tsx` ("se sentía lento"); el CSS `html.encaje.sereno` sigue |

### 3.2 Inicio y carta: `@keyframes` CSS

| # | Nombre | Archivo | Elemento | Duración / easing | Qué hace |
|---|---|---|---|---|---|
| K1 | `enter` | sitio.css:190–191 | `[data-enter] > *` y `.chat-panel.open` | 0,45 s `--ease` (panel 0,35 s) | Aparece desde opacidad 0,55, subiendo 10 px |
| K2 | `pulso` | sitio.css:376–377 | Punto verde "Abierto ahora" en Horarios | 2 s ease-out, infinito | Onda verde que se expande alrededor del punto |
| K3 | `acercamiento-lento` | sitio.css:722–724 | Foto grande de Eventos (`.galeria-grande img`) | 18 s ease-in-out, infinito alternado | Acercamiento lento de 1 a 1,08 |
| K4 | `llegar-pista` | sitio.css:788–791 | Letrero "Desliza para llegar" | 2,4 s `--ease`, infinito | Rebote vertical de 5 px |
| K5 | `mix-pista` | mixologia.css:229–232 | Letrero "Desliza para servir" | 2,4 s `--ease`, infinito | Rebote vertical de 5 px |
| K6 | `mix-aparece` | mixologia.css:253–259 | Nombre del cóctel (celular) | 0,5 s `--ease` | Aparece subiendo 6 px |
| K7 | `latir` | mixologia.css:28–30 | Fondo desenfocado de Mixología | 4 s ease-in-out, infinito | La opacidad late entre 0,32 y 0,5 |
| K8 | `hoja-entra` | carta.css:71–72 | `.menu-entrada` en `/carta` | 0,45 s `cubic-bezier(.22,1,.36,1)` | La carta entra desde opacidad 0,55, subiendo 8 px |
| K9 | `latido` | libro.css:123–127 | Pie "Toca la carta" del libro abierto | 2,4 s ease-in-out, infinito | Parpadeo suave (opacidad 0,45 a la mitad) |
| K10 | `acercar` | libro.css:157–158 | Libro al entrar a la carta | 2,6 s `(.65,0,.35,1)` | El libro se acerca a cámara |
| K11 | `velo` | libro.css:164–166 | Velo sobre el libro | 2,6 s ease-in-out | Funde a negro en el último tercio |
| K12 | `deriva1/2/3` | fondo-carta.css:12–22 | 4 manchas de la aurora detrás del libro | (en `.m1–.m4`) infinitas | Manchas roja, dorada y vino que flotan y cambian de tamaño |

### 3.3 Transiciones de interacción (hover, foco, estado)

| Elemento | Archivo:línea | Duración / easing | Efecto |
|---|---|---|---|
| Enlaces del menú | sitio.css:104 | color 0,3 s `--ease` | Cambio de color |
| Botones `.btn` | sitio.css:116 | transform, fondo, borde 0,35 s | Hover y presión; `.btn-primary::after` mueve la flecha → (0,35 s) |
| Enlaces subrayados | sitio.css:146 | `background-size` 0,35 s | El subrayado crece de izquierda a derecha |
| Foto con zoom (`.photo img`) | sitio.css:164–170 | transform y filter 0,9 s | Zoom y brillo al pasar el mouse (más el paralaje A6) |
| Lista de Cómo llegar | sitio.css:221 | transform 0,4 s | Desplazamiento leve en hover |
| Tarjetas de pisos/bebidas | sitio.css:299, 311 | 0,4 s y 0,6 s | Elevación y una línea que crece |
| Barra de Horarios | sitio.css:385 | width 0,6 s | Barra del día que crece |
| Íconos de redes | sitio.css:408–415 | color 0,4 s; ícono 0,45 s; etiqueta 0,5 s | El ícono se expande y muestra el nombre de la red |
| Botón del chat | sitio.css:511 | 0,25 s | Elevación y brillo (chat quitado de la página) |
| Pie de fotos de Eventos | sitio.css:694, 700, 719, 735 | 0,3 s; 1,1 s; 0,5 s | La foto se amplía y aparece la descripción |
| Menú del celular (hamburguesa) | sitio.css:473 | 0,3 s | Las rayas se cruzan en una X |
| Carta: pestañas, botones y filas | carta.css:51, 65, 137, 145, 156, 177 | 0,3–0,35 s | Color, borde y fondo |
| Carta: secciones al bajar | carta.css:109–126 | opacidad 0,5 s; transform 0,8 s; filetes 1,2 s (retraso 0,2 s) `(.22,1,.36,1)` | La sección pasa de 0,25 a 1 de opacidad, sube 18 px y los filetes dorados se dibujan desde los lados |
| Mixología: menú y puntos | mixologia.css:84, 98, 198, 202, 213, 228, 235 | 0,2–0,8 s | Cóctel activo, línea de avance, flechas, letrero, puntos |
| Mixología: fondo | mixologia.css:27, 45 | 0,8 s y 0,7 s | Cambio de color del fondo y aparición del video |
| Libro: índice y botones | libro.css:174, 184 | 0,25–0,3 s | Hover del índice y de los enlaces bajo el libro |

### 3.4 Animaciones SIN USO hoy ⚠️

| Animación | Archivo | Por qué no se ve |
|---|---|---|
| Copa ilustrada con olas, burbujas, hielos, gotitas y hoja (`ola`, `ola-atras`, `subir`, `flotar`, `salpicar`, `mecer` + `motion`) | `ui/copa-liquida.tsx`, mixologia.css:57–153 | Mixología cambió a videos (`d4de0a5`); el componente no se importa |
| Tarjeta inclinable (inclinación 3D con brillo, `motion`) | `ui/tarjeta-inclinable.tsx` | No se importa; queda la clase `.inclinable` en el CSS de Shows |
| Puntos "escribiendo" del chat (`chat-punto`) y apertura del panel | sitio.css:543, 571–574 | El chat está quitado de `main.tsx` |
| Desplazamiento "sereno" | `lib/desplazamientoSereno.ts` | Desactivado en `Inicio.tsx` |

**Pregunta 3:** ¿estas cuentan como "animaciones a conservar"? Mi propuesta: no borrar ningún archivo ni reactivar nada sin tu OK. El chat lo trato aparte, porque quitarlo fue decisión del equipo.

---

## 4. Integraciones que no pueden romperse (para el checklist final)

- **WhatsApp** (los enlaces `wa.me` y `tel:` se arman en `src/data/restaurante.ts`): botón de la barra del celular, formulario de reserva (`Reserva.tsx` arma el mensaje y abre `wa.me`), "Cotizar un evento privado" (`Shows.tsx`) y el ícono del pie.
- **Instagram, Facebook y TikTok:** íconos de `RedesSociales.tsx` (pie). **No hay enlace a Messenger** en el código actual.
- **Llamar:** `tel:` en Cómo llegar, en la reserva y en la barra del celular. **Google Maps:** botón de Cómo llegar.
- **Chatbot:** `Asistente.tsx` y el webhook de n8n (`VITE_CHAT_URL`) se conservan, pero hoy **no se muestra** en la página.
- **Rutas:** `/`, `/carta` (con `?mesa=N` del QR), anclas `#inicio`, `#nosotros`, `#visita`, `#horarios`, `#carta`, `#mixologia`, `#shows`, `#reservar`, `#cierre`.
