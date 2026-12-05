# Excéntrico UIO · sitio web (demo)

Sitio del rooftop, restaurante y piano bar Excéntrico (La Pradera, Quito): página principal, carta digital para el QR de cada mesa y, más adelante, un chatbot.

Hecho con Vite, React, TypeScript, Tailwind y componentes de [21st.dev](https://21st.dev).

## Ejecutarlo en tu computadora

Necesitas Node 22 o superior.

```powershell
npm.cmd install
npm.cmd run dev
```

Si sale el error "Found another Vite dev process for this project", ya hay un servidor de esta misma carpeta corriendo: usa ese o ciérralo con `Ctrl + C` en su terminal.

Abre http://localhost:5173. Desde tu teléfono, conectado al mismo Wi-Fi, usa la dirección "Network" que muestra la terminal.

- Página principal: `/`
- Carta del QR: `/carta?mesa=12` (el número de mesa sale arriba a la derecha)

Para la versión final: `npm.cmd run build` (genera la carpeta `dist`).

## Dónde está cada cosa

- `src/data/restaurante.json`: todos los datos del local. Lo que falta confirmar dice `[completar: ...]`.
- `src/components/secciones/`: una sección de la página principal por archivo.
- `src/components/ui/`: componentes de 21st adaptados (la portada que se expande al bajar).
- `src/components/LibroCarta.tsx`: el libro de la carta en 3D y la entrada animada a la carta.
- `src/pages/Carta.tsx` y `src/data/carta.ts`: la carta del QR con los platos y precios reales.
- `src/styles/`: estilos del sitio (paleta, tipografía Bodoni Moda).
- `src/lib/chatbot-fase1.js`: el asistente sin IA, guardado para cuando hagamos el chatbot.

## Reglas para trabajar en el proyecto

1. **Antes de cambiar algo, lee este README completo**, sobre todo el registro de cambios: ahí está lo que ya se decidió y por qué.
2. **Después de cada cambio, anótalo abajo** en el registro: fecha, qué cambió, por qué y qué archivos tocaste. Lo más nuevo va arriba.
3. **Trabaja siempre en la misma carpeta del proyecto** y haz `git pull` antes de empezar. Si tienes dos copias, una se queda vieja y verás una versión antigua de la página.

## Registro de cambios

### 2026-12-05 · Carta: al tocar una pestaña o un botón, el título queda justo bajo la barra
- **Qué:** al tocar "Tequila" la carta empieza en Tequila: el título queda a 12 px de la barra. Antes quedaba unos 70 px más abajo y se veía el final de la sección anterior.
- **Por qué:** el `scroll-padding-top` de `html` en `sitio.css` (para la cabecera de la página principal) también actuaba en la carta y se sumaba al `scroll-margin-top`. Además, en las pestañas, el título va dentro de la hoja con 56 px de padding (24 en el móvil). Y las secciones aún no reveladas estaban desplazadas 18 px por la animación, por lo que Champagne y Whisky quedaban tapadas por la barra.
- **Cómo:** `Carta.tsx` pone en `html` un `scroll-padding-top` igual a la altura real de la barra y lo quita al salir de la carta. `.menu-seccion` tiene `scroll-margin-top: 12px`. `.menu-grupo` tiene `-44px` (en el móvil `-12px`), que descuenta el padding de la hoja. La animación de entrada mueve el contenido de la sección (`.menu-seccion > *`), no la sección. Esto reemplaza el `scroll-margin-top` con `--alto-barra` de la fase 2.
- **Espacio al final:** para que "Cerveza" (la última) también suba hasta la barra, `ajustarEspacioFinal` en `Carta.tsx` añade al padding de abajo de `.menu-fin` lo que falte. Se recalcula cuando cambia la barra, el contenido o la ventana. Mide con `offsetTop`, porque la animación de entrada (scale 0.98) falsea `getBoundingClientRect`.
- **Archivos:** `src/pages/Carta.tsx`, `src/styles/carta.css`.
- **Verificado a 390×844, 1440×900 y 1440×1200:** con las 3 pestañas, los 25 botones (Cerveza incluida) y saltos desde arriba del todo (cuando la barra se achica durante el salto), el título queda a 12-14 px de la barra. El resaltado sigue sin fallos (56 toques) y Cerveza sigue apareciendo y marcándose al llegar al final.

### 2026-12-05 · Carta: al tocar una pestaña o un botón se ilumina el tocado, no el anterior
- **Qué:** al tocar Cocina / Cócteles / Licores o un botón de sección, se ilumina al instante lo que tocaste (y la fila de botones cambia a esa parte). Antes seguía iluminado el anterior y, mientras la página bajaba, se iban iluminando las secciones por las que pasaba.
- **Por qué:** el resaltado solo lo decidían los detectores de la franja de la pantalla, que cambian según lo que pasa por ella durante el desplazamiento. En el móvil, "Aromática" y "Aguardiente" (secciones cortas) terminaban además marcando la sección siguiente.
- **Cómo:** `elegirParte` y `elegirSeccion` marcan lo tocado y fijan el resaltado (`fijado`) hasta 150 ms después del último movimiento (o 1 s si la página no se mueve). Mientras está fijado, los detectores y la regla de "final de página" no cambian nada. Al desplazarse con el dedo o la rueda, todo funciona como antes.
- **Archivos:** `src/pages/Carta.tsx`.
- **Verificado a 390×844 y 1440×900:** 56 toques (6 pestañas y los 25 botones en los dos sentidos): lo tocado se ilumina a los 0,25 s, durante el salto y al final, sin ningún fallo. Después, al subir con la rueda, el resaltado vuelve a seguir la página (Cerveza → Ron / Whisky).

### 2026-12-05 · Carta: la sección "Cerveza" no aparecía
- **Qué:** "Cerveza" se veía en blanco en escritorio. Ahora aparece y su botón se marca al llegar al final de la carta.
- **Por qué:** cada sección empieza con `opacity: 0` y se revelaba solo al cruzar la franja del 25-40 % de la pantalla. Cerveza es la última y es corta: en 1440×900 su borde de arriba no sube más allá del 45 %, así que nunca se revelaba y el botón activo se quedaba en "Cognac".
- **Cómo:** en `Carta.tsx` hay dos detectores. Uno revela cada sección en cuanto asoma por abajo (`rootMargin: 0 0 -10% 0`). El otro sigue usando la franja de arriba para el botón activo. Al llegar al final de la página (`estaAlFinal()`), la última sección queda activa y la franja no la cambia.
- **Archivos:** `src/pages/Carta.tsx`.
- **Verificado a 390×844, 1440×900 y 1440×1200:** al bajar hasta el final, Cerveza se ve y está activa; ninguna sección queda oculta; al subir 1800 px, el botón activo vuelve a cambiar (Vodka o Ron); al tocar "Licores" y luego "Cerveza", queda activa.

### 2026-12-05 · Carta: la franja vertical ya no queda pegada a la barra
- **Qué:** al bajar, el texto vertical de la franja (Cocina, Cócteles, Licores) se detiene siempre a 32 px bajo la barra de pestañas.
- **Por qué:** la franja usaba un `top` fijo (150 px en escritorio, 160 px en el móvil), pero la barra mide 176 px en escritorio y 101 px en el móvil al bajar. En escritorio el texto quedaba a 2 px de la barra.
- **Cómo:** `.menu-franja span` usa `top: calc(var(--alto-barra) + 4px)`; con los 28 px de padding, el texto queda a 32 px. `--alto-barra` es la altura real de la barra, que ya mide `Carta.tsx`. Se quitó el `top: 160px` del móvil.
- **Archivos:** `src/styles/carta.css`.
- **Verificado a 390 px y a 1440 px:** en las tres partes, el texto empieza 32 px bajo la barra (101 → 133 px en el móvil, 176 → 208 px en escritorio).

### 2026-12-04 · Revisión de diseño, fase 2: carta
- **Saltos dentro de la carta:** cada parte y sección se detiene justo bajo la barra fija. `scroll-margin-top` toma la altura real de `.menu-barra`, que se mide con `ResizeObserver` en la variable `--alto-barra`.
- **Bienvenida compacta en el móvil:** logo de 48 px y un solo párrafo; "Rooftop" oculto y el título solo para lectores de pantalla. Al bajar, en el móvil se oculta la fila del logo y la mesa, y la barra queda en unos 100 px.
- **"Mocktails" ahora se llama "Sin alcohol"** y es el segundo botón de Cócteles (el enlace `#mocktails` se mantiene). La fila de botones tiene un degradado a la derecha que indica que se desliza.
- **Franja de cocina:** dice "Cocina" en vez de "Entradas".
- **Botón "↑ Arriba"** (44×44) desde las 2 pantallas; al final de la carta, "Reservar otra visita" y "Volver al inicio".
- **Nombres de los tragos en el móvil** con letter-spacing de 0.05em.
- **Archivos:** `src/pages/Carta.tsx`, `src/styles/carta.css`, `src/data/carta.ts`.
- **Verificado a 390 px:** el precio del primer plato termina en 754 px de 780; la barra mide 101 px al bajar; tras tocar "Cócteles", "Cócteles de la casa" y "Whisky sour" se ven enteros bajo la barra; "Sin alcohol" se ve sin deslizar; "Raspberry tequila mimosa" ocupa 1 línea.

### 2026-12-04 · Revisión de diseño, fase 1: arreglos rápidos
- **Carta (móvil):** las pestañas y los botones de sección llegan con un solo toque. La fila de botones se centra con `scrollTo` sobre la propia fila; antes `scrollIntoView` cancelaba el desplazamiento de la página. Archivo: `src/pages/Carta.tsx`.
- **Pendientes ocultos:** ya no se ve ningún `[completar]` en `/` ni en `/carta`. Se quitaron el aviso de la cartelera en Shows y la línea de créditos de fotos del pie (queda un comentario en el código hasta tener el autor). Si el horario no está confirmado, "Cómo llegar" dice "Consulta el horario por WhatsApp". Archivos: `Shows.tsx`, `PieDePagina.tsx`, `Visita.tsx`.
- **Menú móvil:** se abre opaco y a pantalla completa. El desenfoque de la cabecera pasó a `.site-header::before`, porque el `backdrop-filter` encerraba al menú fijo en 48 px. Archivo: `sitio.css`.
- **Portada:** se mantiene el efecto aprobado y el fondo. Se abre con unas 4 vueltas de rueda (factor 0.0009 → 0.0025). Desde el primer segundo se ven "La Pradera · Pisos 10 y 11" y el botón "Reservar mesa"; el botón solo se muestra en escritorio, porque en el móvil ya está la barra de abajo. Si ya se abrió en la visita (`sessionStorage.portadaAbierta`), empieza abierta, por ejemplo al volver desde la carta. Archivos: `scroll-expansion-hero.tsx`, `Portada.tsx`.
- **Reserva:** solo de martes a sábado ("Abrimos de martes a sábado"). La hora es una lista cada 30 min, de `horario.abre` a `horario.limite_reserva`; si la fecha es hoy, solo horas futuras, y las de después de medianoche se marcan "(madrugada)" en el mensaje. Al enviar se muestra "Te abrimos WhatsApp… ¿No se abrió? Toca aquí"; en el teléfono WhatsApp se abre en la misma pestaña. El botón dice "Reservar por WhatsApp". Archivos: `Reserva.tsx`, `restaurante.json`.
- **Cabecera:** "Reservar" es un botón vino pequeño y se agregó "Cómo llegar" (`#visita`). Archivos: `Cabecera.tsx`, `sitio.css`.
- **Pendiente:** `horario.limite_reserva` = 01:30 es **provisional** (`[completar]` en `restaurante.json`); la gerencia debe confirmar la hora límite de reserva.
- **Verificado:** a 455 px (móvil) y a 1440 px (escritorio, en un marco): un toque en "Cócteles" lleva a `#cocteles` y "Mocktails" deja su título bajo la cabecera; la portada abre con 4 vueltas y al recargar empieza abierta; el botón "Reservar mesa" se ve sin desplazarse en escritorio; un lunes da error, 10:00 no está en la lista y martes 21:00, 6 personas y cumpleaños generan el mensaje correcto; el botón ocupa 1 línea; 0 textos `[completar` en `/` y `/carta`.

### 2026-12-04 · Sección "Horarios"
- **Qué:** nueva sección después de "Cómo llegar", con enlace en el menú. La palabra HORARIOS va en vertical (en el móvil, horizontal) junto a la lista de martes a lunes. Marca la noche de hoy y dice "Abierto ahora" o "Cerrado ahora · abrimos…" con la hora de Quito; de 00:00 a 03:00 cuenta como la noche anterior.
- **Fuente:** imagen de horarios publicada por @excentrico_uio: martes a sábado, de 17:30 a 03:00. Quedó en `restaurante.json → horario` (con `confirmado: true`).
- **También:** se quitó la fila de redes de la sección final; las redes quedan en el pie.
- **Archivos:** nuevo `src/components/secciones/Horarios.tsx`; editados `Inicio.tsx`, `Cabecera.tsx`, `Cierre.tsx`, `movimiento.ts`, `restaurante.json`, `sitio.css`.

### 2026-12-04 · Logo, libro mate, animaciones y redes
- **Logo:** la "E" de Excéntrico, con el fondo quitado (`public/img/logo-excentrico.png`), se usa como máscara (`.logo-e`) para pintarla en dorado, crema o tinta. Va en la cabecera, en la tapa y la última página del libro y en la carta (barra y bienvenida). Nuevos íconos de pestaña: `favicon.png` y `apple-touch-icon.png`.
- **Libro de la carta:** tapa negra mate con grano fino y dorado de estampado sin brillo. El interior de la tapa es del mismo negro (antes vino) y hay una contratapa algo más grande que las hojas, para que se lea como un libro de tapa dura. Archivos: `LibroCarta.tsx`, `libro.css`.
- **Ritmo:** solo la portada, la carta y el cierre ocupan una pantalla (`pantalla`); el resto toma la altura de su contenido.
- **Movimiento:** `src/lib/movimiento.ts` hace aparecer escalonados títulos, textos, listas y fotos al bajar, y da un paralaje suave a las fotos. Se desactiva con movimiento reducido.
- **Botones e interacciones:** el principal sigue vino plano, con una flecha que avanza; el secundario se rellena de dorado. Las fotos se acercan con el mouse, las listas se resaltan y la cabecera se compacta al bajar y marca la sección activa.
- **Redes:** `RedesSociales.tsx`, botones redondos que se estiran y muestran el nombre (Instagram, TikTok, WhatsApp), en el pie. En pantallas táctiles se ven abiertos.

### 2026-12-04 · Nueva sección "Quiénes somos" con las redes sociales
- **Qué:** se agregó la sección "Quiénes somos" después de "Cómo llegar", y el enlace "Quiénes somos" como primer elemento de la barra de arriba (lleva a `#nosotros`). Cuenta la historia del local, presenta al equipo (fundadores, chef y mixóloga) y tiene los botones a Instagram y TikTok.
- **Por qué:** se pidió una sección de redes sociales o de quiénes somos; se eligió "Quiénes somos" porque incluye las redes y además presenta al local.
- **Fuente de los datos:** el documento "excentrico_uio y Negocios Quito.pdf" (perfil de Forbes Ecuador, enero de 2026) y la bienvenida del menú impreso. **No agregues datos sin fuente** (cifras de inversión o ventas no se publican).
- **Archivos:** nuevo `src/components/secciones/Nosotros.tsx`; editados `src/pages/Inicio.tsx`, `src/components/Cabecera.tsx` y `src/styles/sitio.css` (estilos `.nosotros-*`).
- Usa la foto `salon-mesa-redonda.webp`, que había quedado sin usar.
- **Pendiente:** el enlace de Facebook no está confirmado (`[completar]` en `restaurante.json`); cuando se tenga, se puede agregar un tercer botón.

### 2026-12-04 · Se quitan "Los dos pisos" y "Esculturas" de la página principal
- **Qué:** se eliminaron las secciones "Elige tu piso antes de subir" (Piso 10 / Piso 11) y "Esculturas que te miran desde el espejo", y sus enlaces del menú de arriba ("Los dos pisos" y "Esculturas").
- **Por qué:** se consideraron innecesarias; la página queda más corta y directa.
- **Archivos:** borrados `src/components/secciones/Pisos.tsx` y `src/components/secciones/Esculturas.tsx`; editados `src/pages/Inicio.tsx`, `src/components/Cabecera.tsx` y `src/styles/sitio.css` (se quitaron sus estilos).
- **Se mantiene:** en el formulario de reserva sigue la opción de elegir piso (Piso 10 · barra y acróbatas / Piso 11 · piano y esculturas), y los datos de los pisos siguen en `src/data/restaurante.json` porque los usará el chatbot.
- **Fotos que quedaron sin usar** (siguen en `public/img/`, se pueden borrar si nadie las necesita): `barra-roja-acrobata.webp`, `busto-arcos.webp`, `barra-dorada-estatua.webp`, `arcos-cabeza.webp` (`salon-mesa-redonda.webp` se volvió a usar en "Quiénes somos").
- **No vuelvas a agregar** estas secciones sin hablarlo con el equipo.

### 2026-12-04 · Portada con la ilustración del brindis
- Dentro del arco que se expande al bajar va `public/img/portada-brindis.webp`. **El fondo detrás del arco se queda con la foto del salón rojo** (`salon-rojo-piano.webp`); no se cambia.
- Archivos: `src/components/secciones/Portada.tsx`, `src/components/ui/scroll-expansion-hero.tsx`, `index.html`.

### 2026-12-04 · Primera versión en React
- Página principal, carta digital (`/carta`) con los platos y precios reales del menú, libro de la carta en 3D con entrada animada y portada que se expande al bajar (componente de 21st adaptado).
- Decisiones de diseño: una sola tipografía (Bodoni Moda), paleta noche, dorado y vino, botón principal vino plano y sin brillo.

## Clave de la IA (para el chatbot, fase 2)

La clave nunca va en el código del navegador. Irá en una función del servidor y se configurará como variable de entorno (por ejemplo en Vercel), nunca en un archivo que se suba a Git. El archivo `.env` ya está en `.gitignore`.
