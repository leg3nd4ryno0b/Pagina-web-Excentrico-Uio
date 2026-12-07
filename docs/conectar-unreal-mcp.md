# Conectar Claude a Unreal Engine (Unreal MCP)

Con esto Claude (Claude Code, en la app de escritorio) puede **controlar el editor de Unreal** y hacer lo de
`docs/animacion-cocteles-unreal.md`: armar la escena de la barra, crear materiales, luces y cámara, animar en
Sequencer y renderizar.

Fuente: documentación oficial de Epic, **"Unreal MCP in Unreal Editor"** (Unreal Engine 5.9). Es una función
**experimental** de Epic: puede fallar o cambiar entre versiones.

## 0. Antes de empezar (revisado en esta laptop el 2026-12-06)

| Requisito | Esta laptop | ¿Alcanza? |
|---|---|---|
| Tarjeta gráfica con trazado de rayos (para el render realista con Path Tracer) | AMD Radeon RX 7700S, 8 GB | Sí |
| Memoria RAM (Epic recomienda 32 GB) | 16 GB | Justo; cerrar otros programas al renderizar |
| Espacio en disco (Unreal ocupa unos 60 GB + el proyecto) | **21 GB libres en C:** | **No.** Liberar espacio o instalar en otro disco |
| Unreal Engine 5.8 o más nuevo (la 5.8 también sirve) | **No está instalado** | Instalarlo (paso 1) |

- **No guardar el proyecto de Unreal dentro de OneDrive.** Pesa muchos GB y OneDrive intentaría sincronizarlo. Usar una carpeta como `C:\UE\ExcentricoCocteles` o un disco externo.
- Para convertir el render en video para la web hace falta **ffmpeg** (paso 7).

## 1. Instalar Unreal Engine

1. Abrir el **Epic Games Launcher** (ya está instalado, por Fortnite).
2. Ir a **Unreal Engine → Biblioteca** → **+** junto a "Versiones del motor" → elegir la versión más nueva (**5.9 o superior**) → **Instalar**. En "Ubicación", elegir un disco con espacio.
3. En las opciones de instalación se pueden desmarcar las plataformas que no se usan (Android, iOS, Linux) para ahorrar espacio.

## 2. Crear el proyecto

1. Abrir Unreal → **Cine, video y eventos en vivo** (Film / Video & Live Events) → **En blanco** (Blank).
2. Nombre: `ExcentricoCocteles`. Ubicación: fuera de OneDrive (ver el paso 0). **Crear.**

## 3. Activar los plugins

En Unreal: **Edit → Plugins**, buscar y marcar:
- **Unreal MCP** (suele venir activado)
- **All Toolsets** (da a Claude todas las herramientas: actores, materiales, Niagara, Sequencer...)
- **Python Editor Script Plugin** (permite a Claude usar scripts de Python en el editor)
- **Movie Render Queue** (para el render final)
- Opcional: **Niagara Fluids** (simulación de líquidos dentro de Unreal)

Reiniciar el editor cuando lo pida.

## 4. Comprobar que el servidor MCP está encendido

1. **Edit → Editor Preferences** y buscar **Model Context Protocol** (o escribir "Model Context" en el buscador de arriba). Según la versión está en:
   - **Unreal 5.8:** **General → Model Context Protocol**.
   - **Unreal 5.9 o más nuevo:** **Agentic Workflows → Model Context Protocol**.
2. Revisar que **Auto Start Server** esté activado. El servidor queda en `http://127.0.0.1:8000/mcp` cada vez que se abre el editor.
3. Si no arranca: en la consola del editor (abajo, "Cmd") escribir `ModelContextProtocol.StartServer`.
4. Si la sección no aparece en ningún lado, el plugin **Unreal MCP** no está activado: volver al paso 3 y reiniciar el editor.

Notas para **Unreal 5.8** (comprobadas en el foro de Epic):
- Si la página sale vacía, hacer clic en la pestaña **All** (al lado de "General").
- En **Server Url Path** va solo **`/mcp`**, no la dirección completa. Si dice `/http://127.0.0.1:8000/mcp`, el servidor queda en una ruta equivocada.
- La dirección tiene que terminar en **`/mcp`**. Con solo `:8000` la conexión se corta enseguida.
- El plugin **MCP Client Toolset** no hace falta: sirve para que Unreal se conecte a otros servidores, no para que Claude se conecte a Unreal.
- Prueba rápida: abrir `http://127.0.0.1:8000/mcp` en el navegador. Si responde **405** (método no permitido), el servidor está encendido.
- Esperar a que el editor termine de cargar (mapa y shaders) antes de abrir la sesión de Claude.

El servidor solo acepta conexiones de la misma computadora y no tiene contraseña. **Unreal tiene que estar abierto** para que Claude lo controle.

## 5. Conectar Claude

Claude Code carga los servidores MCP de un archivo **`.mcp.json`** en la carpeta donde se abre la sesión.
Como el trabajo es para esta web, se pone en la carpeta del proyecto web:

`C:\Users\julis\OneDrive\Escritorio\Pagina web Excentrico\Pagina-web-Excentrico-Uio\.mcp.json`

```json
{
  "mcpServers": {
    "unreal-mcp": {
      "type": "http",
      "url": "http://127.0.0.1:8000/mcp"
    }
  }
}
```

(Unreal también puede generar este archivo con **Generate Client Config** en la misma pantalla del paso 4, pero lo deja en la carpeta del proyecto de Unreal, no en la de la web.)

Luego:
1. Abrir Unreal con el proyecto `ExcentricoCocteles` (para que el servidor esté encendido).
2. En la app de Claude, pestaña **Code**, abrir **una sesión nueva** en la carpeta del proyecto web. Las sesiones ya abiertas no ven servidores nuevos.
3. Cuando Claude pregunte si confías en el servidor `unreal-mcp` de `.mcp.json`, **aprobarlo**.

## 6. Instalar el plugin "Unreal Engine Skills" (de Epic Games)

Está en el directorio de plugins de Claude: "Unreal Engine Skills", publicado por Epic Games.
Le enseña a Claude a usar bien las herramientas de Unreal (guardar antes y después de cambios grandes, no saturar el editor, etc.).
Se instala desde la tarjeta que Claude muestra en la conversación o desde el directorio de plugins de la app.

## 7. Instalar ffmpeg (para pasar el render a video web)

En PowerShell:

```powershell
winget install --id Gyan.FFmpeg
```

## 8. Probar la conexión

En la sesión nueva, pedirle a Claude:
- "¿Qué toolsets de Unreal tienes disponibles?"
- "Pon una luz puntual cálida en el centro del nivel."

Si responde con la lista de herramientas, o la luz aparece en Unreal, ya está conectado.
Si no la encuentra: revisar que Unreal esté abierto, que el paso 4 esté activado y que la sesión de Claude sea nueva.

## 9. Qué puede hacer Claude y qué no

**Puede** (con las herramientas del MCP):
- crear el nivel, el piso de mármol negro y la iluminación dorada y roja como en la foto de la barra;
- colocar la cámara (85 mm, 3/4);
- crear los materiales de vidrio, líquido, hielo, espuma y panal;
- animar en Sequencer (servido y reposo);
- montar efectos con Niagara (burbujas, gotas);
- lanzar el render con Movie Render Queue y Path Tracer;
- después, convertir los cuadros en videos WebM con ffmpeg y ponerlos en la web.

**Necesita a alguien** para:
- **Modelos 3D de calidad** (vaso, tomate cherry, panal, hielo): lo mejor es descargarlos de **Fab** (la tienda de Epic, con muchos gratis de Quixel Megascans). Eso requiere tu cuenta de Epic, así que lo haces tú, o eliges qué descargar y Claude lo coloca.
- **Fotos reales de cada cóctel** del local, como referencia (ver `docs/animacion-cocteles-unreal.md`).
- **Revisar el resultado:** Claude ve el editor con capturas de pantalla y ajusta, pero el "¿se ve real?" final es tuyo.

**Limitaciones honestas:**
- Un chorro de líquido hiperrealista suele hacerse en Houdini o Blender. Dentro de Unreal se puede con Niagara Fluids, pero requiere varios intentos.
- El render con Path Tracer en esta laptop puede tardar **varios minutos por cuadro**. Cada clip tiene 90 a 120 cuadros, así que conviene dejarlo renderizando de noche.
- Unreal MCP es experimental.
