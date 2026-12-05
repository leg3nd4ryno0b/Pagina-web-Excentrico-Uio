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
