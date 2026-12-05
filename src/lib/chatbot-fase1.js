// Excéntrico UIO · asistente del sitio
// Fase 1 (actual): responde solo con lo que hay en data/restaurante.json, sin IA.
// Fase 2 (después): la función `responder` llamará a un endpoint del servidor (/api/chat)
// que guarda la clave de la IA en variables de entorno. La clave nunca va en este archivo.
(function () {
  const DATA_URL = new URL("../data/restaurante.json", document.currentScript.src).href;
  const AVATAR = new URL("../img/cabeza-escultura.png", document.currentScript.src).href;
  let datos = null;

  const pendiente = (v) => v == null || v === "" || /\[completar/i.test(String(v));
  const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ\s]/g, " ");

  function contacto() {
    const c = datos.contacto;
    return "Escríbele al equipo por WhatsApp o llama al " + c.telefono + ":\n" +
      '<a href="https://wa.me/' + c.whatsapp + '" target="_blank" rel="noopener">Abrir WhatsApp</a> · <a href="' + c.telefono_enlace + '">Llamar</a>';
  }

  function noSe() {
    return "No tengo ese dato confirmado y prefiero no inventarlo. " + contacto();
  }

  function listaPlatos() {
    const out = [];
    datos.menu.forEach((cat) => cat.platos.forEach((p) => out.push({ cat: cat.nombre, ...p })));
    return out;
  }

  // Cada intención: palabras clave y la respuesta armada SOLO con los datos.
  const intenciones = [
    {
      id: "saludo",
      claves: ["hola", "buenas", "buenos dias", "buenas noches", "hey"],
      responder: () => "¡Hola! Soy el asistente de " + datos.nombre + ". Puedo contarte sobre la carta, la ubicación, los horarios, los shows y cómo reservar. ¿Qué quieres saber?",
    },
    {
      id: "horario",
      claves: ["horario", "hora", "abren", "abierto", "cierran", "cierra", "atienden", "dias"],
      responder: () => {
        const h = datos.horario;
        if (!h.confirmado || pendiente(h.texto)) {
          return "El horario oficial todavía no está confirmado en este sitio. " + contacto();
        }
        return "Nuestro horario: " + h.texto;
      },
    },
    {
      id: "ubicacion",
      claves: ["donde", "ubicacion", "direccion", "llegar", "queda", "mapa", "edificio", "piso", "pisos"],
      responder: () => {
        const u = datos.ubicacion;
        return "Estamos en " + u.calle + ", sector " + u.sector + ", " + u.ciudad + ". Sube al " + u.edificio + ".\n" +
          '<a href="' + u.mapa + '" target="_blank" rel="noopener">Abrir en Google Maps</a>';
      },
    },
    {
      id: "reserva",
      claves: ["reserva", "reservar", "mesa", "cumpleanos", "aniversario", "evento", "grupo", "celebrar"],
      responder: () => "Puedes reservar desde el formulario de reservas del sitio: se abre WhatsApp con tu mensaje listo para el " + datos.contacto.telefono + ". Si celebras un cumpleaños o aniversario, márcalo en el formulario.\n" +
        '<a href="index.html#reservar">Ir al formulario</a> · <a href="https://wa.me/' + datos.contacto.whatsapp + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>',
    },
    {
      id: "telefono",
      claves: ["telefono", "numero", "llamar", "whatsapp", "contacto", "celular"],
      responder: () => contacto(),
    },
    {
      id: "precio",
      claves: ["precio", "precios", "cuesta", "cuanto", "valor", "caro", "costo"],
      responder: () => "Los precios de cada plato aún no están cargados en la carta digital. Como referencia, " +
        datos.ticket_referencia.charAt(0).toLowerCase() + datos.ticket_referencia.slice(1) + " Para el precio exacto, " + contacto().charAt(0).toLowerCase() + contacto().slice(1),
    },
    {
      id: "shows",
      claves: ["show", "shows", "musica", "banda", "vivo", "dj", "acrobata", "acrobacia", "piano", "cartelera"],
      responder: () => {
        const s = datos.shows;
        let t = s.descripcion;
        if (pendiente(s.cartelera)) t += "\nLa cartelera de cada noche todavía no está publicada aquí. " + contacto();
        else t += "\n" + s.cartelera;
        return t;
      },
    },
    {
      id: "mixologia",
      claves: ["coctel", "cocteles", "trago", "tragos", "bebida", "bebidas", "mocktail", "mocktails", "barra", "bloody", "mixologia", "sin alcohol"],
      responder: () => {
        const bebidas = datos.menu.filter((c) => c.id === "cocteles" || c.id === "mocktails");
        const lineas = bebidas.flatMap((c) => c.platos.map((p) => "• " + p.nombre + " (" + c.nombre.toLowerCase() + ")" + (p.descripcion ? ": " + p.descripcion : "")));
        return datos.mixologia.concepto + " La barra es de " + datos.mixologia.autora + ".\n" + lineas.join("\n") +
          "\nEl resto de la carta de bebidas aún no está cargado.";
      },
    },
    {
      id: "chef",
      claves: ["chef", "cocina", "comida", "fusion", "ecuatoriana", "zero waste"],
      responder: () => datos.cocina.concepto + " La cocina está a cargo del chef " + datos.cocina.chef + ". " + datos.cocina.recomendacion,
    },
    {
      id: "menu",
      claves: ["menu", "carta", "platos", "plato", "comer", "entradas", "fuertes", "postres", "postre", "vegetariano", "vegano"],
      responder: () => {
        const destacados = datos.menu.find((c) => c.id === "destacados").platos.map((p) => "• " + p.nombre).join("\n");
        return "La carta tiene " + datos.cocina.estructura.charAt(0).toLowerCase() + datos.cocina.estructura.slice(1) + " Por ahora tengo cargados estos destacados del chef:\n" + destacados +
          '\nEl resto de platos, opciones especiales y precios aún no están en la carta digital.\n<a href="menu.html">Abrir la carta</a>';
      },
    },
    {
      id: "esculturas",
      claves: ["escultura", "esculturas", "estatua", "estatuas", "cabeza", "cabezas", "busto", "figura", "figuras", "arte", "mural", "murales", "decoracion"],
      responder: () => "Las esculturas emergen de los espejos del " + datos.pisos.find((p) => p.id === "piso-11").nombre.toLowerCase() + ", junto al piano de cola rojo y los murales de artistas ecuatorianos. " +
        "Si quieres una mesa cerca de ellas, pídelo al reservar.",
    },
  ];

  function buscarPlato(texto) {
    const t = normalizar(texto);
    return listaPlatos().find((p) => {
      const palabras = normalizar(p.nombre).split(/\s+/).filter((w) => w.length > 4);
      return palabras.some((w) => t.includes(w));
    });
  }

  async function responder(texto) {
    if (!datos) return "Estoy cargando la información del restaurante. Intenta de nuevo en un momento.";
    const t = " " + normalizar(texto) + " ";

    const plato = buscarPlato(texto);
    if (plato) {
      let r = plato.nombre + " está en " + plato.cat.toLowerCase() + ".";
      if (plato.descripcion) r += " " + plato.descripcion;
      r += pendiente(plato.precio) ? "\nSu precio aún no está cargado. " + contacto() : "\nPrecio: US$ " + plato.precio;
      return r;
    }

    let mejor = null;
    let puntos = 0;
    for (const it of intenciones) {
      const n = it.claves.filter((k) => t.includes(" " + k + " ") || t.includes(" " + k)).length;
      if (n > puntos) { mejor = it; puntos = n; }
    }
    return mejor ? mejor.responder() : noSe();
  }

  // ---------- Interfaz ----------
  const launcher = document.createElement("button");
  launcher.className = "chat-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.innerHTML = '<img src="' + AVATAR + '" alt=""><span>¿Te ayudo?</span>';

  const panel = document.createElement("div");
  panel.className = "chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Asistente de Excéntrico");
  panel.innerHTML =
    '<div class="chat-head"><img class="chat-avatar" src="' + AVATAR + '" alt=""><div><strong>Asistente de Excéntrico</strong><span>Responde con la información del local</span></div>' +
    '<button class="chat-close" type="button" aria-label="Cerrar el asistente">×</button></div>' +
    '<div class="chat-log" aria-live="polite"></div>' +
    '<div class="chat-chips"></div>' +
    '<form class="chat-form"><label class="sr-only" for="chat-input">Escribe tu pregunta</label>' +
    '<input id="chat-input" autocomplete="off" placeholder="Escribe tu pregunta">' +
    '<button type="submit" aria-label="Enviar pregunta">➤</button></form>';

  document.body.append(launcher, panel);
  const log = panel.querySelector(".chat-log");
  const input = panel.querySelector("#chat-input");
  const chips = panel.querySelector(".chat-chips");

  const add = (html, quien) => {
    const div = document.createElement("div");
    div.className = "msg " + quien;
    if (quien === "user") div.textContent = html;
    else div.innerHTML = html;
    log.append(div);
    log.scrollTop = log.scrollHeight;
  };

  const preguntar = async (q) => {
    if (!q.trim()) return;
    add(q, "user");
    add(await responder(q), "bot");
  };

  ["Ver la carta", "¿Dónde quedan?", "Horario", "Reservar mesa", "Shows", "Cócteles", "Esculturas"].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = c;
    b.addEventListener("click", () => preguntar(c));
    chips.append(b);
  });

  const abrir = () => {
    panel.classList.add("open");
    launcher.hidden = true;
    if (!log.children.length) add("¡Hola! Soy el asistente de Excéntrico. Pregúntame por la carta, la ubicación, los shows o cómo reservar.", "bot");
    input.focus();
  };
  const cerrar = () => {
    panel.classList.remove("open");
    launcher.hidden = false;
    launcher.focus();
  };

  launcher.addEventListener("click", abrir);
  panel.querySelector(".chat-close").addEventListener("click", cerrar);
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  panel.querySelector(".chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = "";
    preguntar(q);
  });

  fetch(DATA_URL)
    .then((r) => r.json())
    .then((j) => { datos = j; })
    .catch(() => { datos = null; });
})();
