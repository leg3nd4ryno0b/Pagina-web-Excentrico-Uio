# Resultado del rediseño visual (paso 8)

> Tipografía: Nunito Sans se probó y se descartó; todo el sitio sigue en Bodoni Moda.

Rama `redesign/visual`, 2026-12-13. Base: `design-inventory.md` y `docs/redesign/plan.md`.
Capturas de antes y después (locales, no se suben a Git): `docs/redesign/antes/`, `docs/redesign/despues/` y las comparaciones `docs/redesign/despues/comparacion-375.jpg` y `comparacion-1440.jpg`.

## 1. Colores: solo los de la paleta ✅

- Todos los colores salen de `src/styles/tokens.css` (paleta base del inventario, tonos derivados que ya existían y los colores de estado). `sitio.css`, `carta.css`, `libro.css` y el `@theme` de Tailwind solo ponen alias.
- **No queda ningún `#hex` suelto** fuera de `tokens.css` (comprobado con grep). Excepciones: el SVG de textura en data-URI de `libro.css` y `ui/copa-liquida.tsx`, que no se usa (sus colores van en atributos SVG; ver la sección 3).
- Las transparencias son `color-mix()` sobre los mismos tokens. **Ningún color nuevo.**
- Contraste (web-design-guidelines): todas las combinaciones de texto usadas pasan AA salvo una ⚠️:
  - **`--c-oro-tinta` (#9c7a22) sobre el papel del libro (#f3ece0): 3,43:1.** No se cambió (tu regla). Propuesta: usarlo solo en los filetes y adornos del libro, y para los textos pequeños del índice ("La carta", "Elige una parte") usar `--c-tinta-indice` (#5b4f49, 6,73:1), que ya está en la paleta del libro.

## 2. Imágenes: todas presentes ✅

| Imagen | Antes | Ahora |
|---|---|---|
| portada-brindis, salon-rojo-piano | Portada | Igual (+ copias 480/960 px) |
| salon-sofa-rojo | Quiénes somos (oculta en el celular) | El lugar, **visible también en el celular** |
| barra-roja-acrobata, barra-banda, cortina-dorada-ciudad, barra-dorada-estatua | Eventos (una oculta en el celular) | Noches en vivo, **las 5 visibles en el celular**, con el texto debajo |
| llegar.mp4 + llegar-inicio/fin.jpg | Cómo llegar | Igual |
| servir-*.mp4/.jpg | Mixología | Igual |
| logo-excentrico.png, favicon, apple-touch-icon | Cabecera, pie e íconos | Igual |
| **plato-1, plato-2** | Sin uso | **Movidas a La carta**, a los lados del libro, fundidas en la aurora (velo vino, borde inferior desvanecido, arco dorado separado) |
| **salon-mesa-redonda, arcos-cabeza, busto-arcos** | Sin uso | **Movidas a El lugar** (muro con el salón) |
| **barra-mixologia** | Sin uso | **Movida a El lugar** (el plan la ponía en Mixología, pero ahí reemplazaba la imagen del cóctel con movimiento reducido) |
| fachada | Sin uso | Se probó junto al formulario de reserva y **se quitó a pedido del usuario**: sigue sin uso, sin borrar |
| cabeza-escultura | Chat (quitado de la página) | Igual: el chat sigue fuera de la página |
| llegar-edificio/cerca/entrada, videos bloody/colmena/raices | Sin uso (los reemplazó el equipo) | Siguen sin mostrarse; **no se borraron** |

- **Originales intactos:** `git diff` de `public/` solo agrega `public/img/opt/` (20 copias WebP de 480 y 960 px). Sin AVIF: el Pillow de este equipo no trae codificador.
- Todas con `width` y `height`, `loading="lazy"` salvo la portada (`fetchpriority="high"`) y `alt` en español.
- Playwright en 375, 768 y 1440: **0 imágenes rotas, 0 errores 404, 0 estiradas, 0 sobreampliadas** (pantalla de densidad 1×). En celulares de densidad 2–3× las fotos de 765 px se ven algo blandas a todo el ancho: es el tamaño de los archivos originales.

## 3. Animaciones: todas existen ✅ (ninguna eliminada)

| Animación | Cambio |
|---|---|
| A1 Portada que se expande | Sin cambios de lógica; botones nuevos bajo el arco |
| A2 Bajada automática | Sin cambios |
| A3 Aparición al bajar | 50 ms → 60 ms entre elementos, 20 → 16 px, `ease-out` de Emil (0,5 s) |
| A4 Revelado de fotos (clip-path) | 1,3 s → 0,9 s, `ease-out`, 90 → 60 ms; se aplica también a las fotos nuevas |
| A5 Palabra del cierre | Igual, ahora sobre la palabra en dorado lleno |
| A6 Paralaje | Sin cambios (±6 %, solo fotos) |
| A7 Botón magnético | Igual; ahora también en "Escribir por WhatsApp" |
| A8 Luz que sigue al cursor | Sin cambios |
| A9/A10 Videos con el desplazamiento | Sin cambios |
| A11 Encaje entre pantallas | Sin cambios |
| A12 Cabecera que se compacta | 0,4 s → 0,25 s `ease-out` |
| A13 Libro de la carta | Sin cambios; atajos a 0,2 s `ease-out` |
| K1–K12 @keyframes | Todos siguen; los rebotes "Desliza para…" 2,4 s → 1,8 s |
| Hover (3.3) | Botones a 200 ms `ease-out` y suben 2 px (antes 3); flecha 3 px; zoom de foto ~3 % a 0,6 s, solo con mouse; `transition: all` eliminado |
| **Nueva:** presión de botones | `scale(.97)` a 160 ms |
| **Nueva:** descripción en la galería | Aparece con opacidad sin mover la foto (antes cambiaba su alto) |
| Sin uso (copa ilustrada, tarjeta inclinable, chat, desplazamiento sereno) | Se conservan en el código, sin reactivar |

- Movimiento reducido: el bloque global de `sitio.css` y los de `carta.css`, `libro.css` y `fondo-carta.css` siguen; los componentes con JS siguen consultando `useReducedMotion` o `matchMedia`.
- **review-animations (2026-12-13):** primero dio "Block" (7 hovers con movimiento sin gate, `width` animado en dos líneas, paralaje con variable en el contenedor, hovers de 400–600 ms, curvas `ease`, movimiento reducido en cero). Todo se corrigió sin eliminar animaciones.

## 4. Lo que no se rompió ✅

- Enlaces en el inicio: WhatsApp 6 (antes 3: se sumaron portada, bienvenida y cierre), Instagram 2, Facebook 1, TikTok 1, `tel:` 3, Google Maps 2 (se sumó la dirección del cierre), `/carta` 9.
- Sin cambios: `Carta.tsx`, la lógica del formulario de reserva, `src/data/*`, las rutas y las anclas. El chat (`Asistente.tsx`, n8n) sigue igual.

## 5. web-design-guidelines (corregido)

- `color-scheme: dark` en `html`, `text-wrap: balance` en los títulos, `touch-action: manipulation` en enlaces y botones, horas en cifras tabulares y `transition: all` eliminado.
- Botones y enlaces táctiles a 44 px (chips de la carta, índice y botones pequeños) y texto corrido a 16 px como mínimo.
- Revisado sin problemas: viewport sin bloqueo de zoom, `theme-color`, alt en todas las imágenes, etiquetas en los campos y foco visible.
- Sigue igual (está en el inventario): la foto grande de Eventos se acerca sola durante 18 s. Se pausa al pasar el mouse y se apaga con movimiento reducido.
