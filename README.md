# Excéntrico UIO · sitio web (demo)

Sitio del rooftop, restaurante y piano bar Excéntrico (La Pradera, Quito): página principal, carta digital para el QR de cada mesa y, más adelante, un chatbot.

Hecho con Vite, React, TypeScript, Tailwind y componentes de [21st.dev](https://21st.dev).

## Ejecutarlo en tu computadora

Necesitas Node 22 o superior.

```powershell
npm.cmd install
npm.cmd run dev
```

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

## Clave de la IA (para el chatbot, fase 2)

La clave nunca va en el código del navegador. Irá en una función del servidor y se configurará como variable de entorno (por ejemplo en Vercel), nunca en un archivo que se suba a Git. El archivo `.env` ya está en `.gitignore`.
