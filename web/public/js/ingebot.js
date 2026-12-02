/* ============================================================
   INGEBOT — comportamiento de interfaz
   Configuración esperada en window.INGEBOT (la inyecta Blade):
   { csrf, modo, rutaMensaje, rutaModo, rutaVaciar, demo }
   ============================================================ */
(function () {
  "use strict";

  const cfg = window.INGEBOT || {};
  const CLAVE_TEMA = "ingebot:tema";

  /* Quien pidió menos animación en su sistema ve las imágenes quietas y se
     salta las secuencias: la aplicación funciona igual, sin movimiento. */
  const SIN_MOVIMIENTO =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (SIN_MOVIMIENTO) {
    document.querySelectorAll(".animacion img[data-quieto]").forEach(function (img) {
      const fuente = img.parentNode.querySelector("source");
      if (fuente) fuente.remove();
      img.src = img.dataset.quieto;
    });
  }

  function cabeceras() {
    return {
      "Content-Type": "application/json",
      "X-CSRF-TOKEN": cfg.csrf || "",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/json",
    };
  }

  /* ---------- Tema claro / oscuro ---------- */
  const Tema = {
    aplicar(valor, guardarEnServidor) {
      document.documentElement.setAttribute("data-theme", valor);
      document.querySelectorAll("[data-palanca-tema]").forEach((p) => {
        p.setAttribute("aria-pressed", valor === "dark" ? "true" : "false");
      });
      try { localStorage.setItem(CLAVE_TEMA, valor); } catch (e) {}
      if (guardarEnServidor && !cfg.demo && cfg.rutaTema) {
        fetch(cfg.rutaTema, {
          method: "POST",
          headers: cabeceras(),
          body: JSON.stringify({ tema: valor }),
        }).catch(function () {});
      }
    },
    actual() {
      return document.documentElement.getAttribute("data-theme") || "light";
    },
    alternar() {
      this.aplicar(this.actual() === "dark" ? "light" : "dark", true);
    },
  };

  document.querySelectorAll("[data-palanca-tema]").forEach((p) => {
    p.addEventListener("click", () => Tema.alternar());
  });
  Tema.aplicar(Tema.actual());

  /* ---------- Menú lateral ---------- */
  const rail = document.querySelector("[data-rail]");
  const velo = document.querySelector("[data-velo]");

  function abrirRail(abierto) {
    if (!rail) return;
    rail.classList.toggle("esta-abierto", abierto);
    if (velo) velo.classList.toggle("esta-abierto", abierto);
    const disparador = document.querySelector("[data-abrir-rail]");
    if (disparador) disparador.setAttribute("aria-expanded", String(abierto));
    document.body.style.overflow = abierto && window.innerWidth < 900 ? "hidden" : "";
  }

  document.querySelectorAll("[data-abrir-rail]").forEach((b) =>
    b.addEventListener("click", () => abrirRail(!rail.classList.contains("esta-abierto")))
  );
  if (velo) velo.addEventListener("click", () => abrirRail(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") abrirRail(false);
  });

  /* ---------- Secciones desplegables del menú ---------- */
  document.querySelectorAll("[data-desplegar]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const destino = document.getElementById(boton.getAttribute("data-desplegar"));
      if (!destino) return;
      const abierto = boton.getAttribute("aria-expanded") === "true";
      boton.setAttribute("aria-expanded", String(!abierto));
      destino.classList.toggle("oculto", abierto);
    });
  });

  /* ---------- Órbita de materias ---------- */
  const orbita = document.querySelector("[data-orbita]");
  if (orbita) {
    const ranuras = orbita.querySelectorAll(".orbita__ranura");
    ranuras.forEach((r, i) => r.style.setProperty("--ang", (360 / ranuras.length) * i + "deg"));
  }

  /* ---------- Chat ---------- */
  const hilo = document.querySelector("[data-hilo]");
  const formulario = document.querySelector("[data-redactor]");
  const texto = document.querySelector("[data-texto]");
  const enviar = document.querySelector("[data-enviar]");
  const selectorModo = document.querySelector("[data-modo-selector]");

  let modo = (selectorModo && selectorModo.dataset.modo) || cfg.modo || "bardok";

  function alFondo() {
    if (hilo) hilo.scrollTop = hilo.scrollHeight;
  }

  if (selectorModo) {
    const opciones = selectorModo.querySelectorAll(".choice-circle");

    opciones.forEach(function (opcion) {
      opcion.addEventListener("change", function () {
        if (!opcion.checked) return;

        modo = opcion.value;
        selectorModo.dataset.modo = modo;

        selectorModo.querySelectorAll(".choice").forEach(function (etiqueta) {
          etiqueta.classList.toggle(
            "esta-elegida",
            etiqueta.contains(opcion)
          );
        });

        anunciarModo(modo);

        if (!cfg.demo && cfg.rutaModo) {
          fetch(cfg.rutaModo, {
            method: "POST",
            headers: cabeceras(),
            body: JSON.stringify({ modo: modo }),
          }).catch(function () {});
        }
      });
    });
  }

  /**
   * Al mover el interruptor, la animación del cambio de ojos se reproduce en
   * la propia cara que responde en el chat, la última del hilo: sustituye al
   * icono mientras dura y luego queda con los ojos del modo nuevo, que es el
   * que va a contestar a partir de ese momento.
   */
  let anuncioModo = null;

  function caraQueResponde() {
    const caras = hilo.querySelectorAll(".mensaje:not(.mensaje--yo) .cara");
    return caras.length ? caras[caras.length - 1] : null;
  }

  function anunciarModo(nuevo) {
    if (!hilo || SIN_MOVIMIENTO) return;

    const caja = caraQueResponde();
    if (!caja) return;

    if (anuncioModo) {
      clearTimeout(anuncioModo.reloj);
      anuncioModo.caja.classList.remove("cara--cambiando");
    }

    caja.classList.add("cara--cambiando");
    ponerCara(caja, "ingebot-modo-" + nuevo + ".gif");

    const reloj = setTimeout(function () {
      caja.classList.remove("cara--cambiando");
      caja.dataset.cara = nuevo;
      ponerCara(caja, "ingebot-cara-" + nuevo + ".png");
      anuncioModo = null;
    }, MS_MODO[nuevo] || 2600);

    anuncioModo = { caja: caja, reloj: reloj };
  }

  /**
   * Traduce el formato Markdown que devuelve el modelo (**negritas**,
   * *cursivas*, `codigo`, viñetas) a HTML. Escapa primero el contenido para
   * que una respuesta no pueda inyectar marcado en la página.
   */
  function enriquecer(texto) {
    const escapado = String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    return escapado
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*\*(?!\s)([\s\S]+?)(?<!\s)\*\*/g, "<strong>$1</strong>")
      .replace(/__(?!\s)([\s\S]+?)(?<!\s)__/g, "<strong>$1</strong>")
      .replace(/(?<![*\w])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![*\w])/g, "<em>$1</em>")
      .replace(/(?<![_\w])_(?!\s)([^_\n]+?)(?<!\s)_(?![_\w])/g, "<em>$1</em>")
      .replace(/^\s{0,3}#{1,6}\s+(.+)$/gm, "<strong>$1</strong>")
      .replace(/^\s{0,3}[*-]\s+/gm, "\u2022 ")
      // Un asterisco solo puede ser una multiplicación: solo se quitan los dobles.
      .replace(/\*{2,}/g, "");
  }

  /* ---------- Cara del chatbot ---------- */
  /* Las seis imágenes de cabeza comparten lienzo y encuadre, así que para
     pasar de la cara quieta a la de habla o a la del cambio de ojos basta
     con cambiar el src. Reasignarlo reinicia el GIF en su primer cuadro. */
  const IMG = cfg.img || "/img/";
  const MS_MODO = { bardok: 2500, levia: 3060 };

  function nodoCara(modoCara) {
    const caja = document.createElement("span");
    caja.className = "cara";
    caja.dataset.cara = modoCara;

    const img = document.createElement("img");
    img.className = "cara__capa";
    img.alt = "";
    img.draggable = false;
    img.src = IMG + "ingebot-cara-" + modoCara + ".png";

    caja.appendChild(img);
    return caja;
  }

  function ponerCara(caja, archivo) {
    if (SIN_MOVIMIENTO) return;
    const img = caja && caja.querySelector(".cara__capa");
    if (img) img.src = IMG + archivo;
  }

  if (hilo && !SIN_MOVIMIENTO) {
    // Se precargan para que la primera reproducción no se quede en blanco.
    ["responde-bardok", "responde-levia", "modo-bardok", "modo-levia"].forEach(
      function (nombre) {
        const previa = new Image();
        previa.src = IMG + "ingebot-" + nombre + ".gif";
      }
    );
  }

  function nodoMensaje(quien, contenido, modoMensaje, temaMensaje) {
    const fila = document.createElement("div");
    fila.className = "mensaje" + (quien === "yo" ? " mensaje--yo" : "");

    const sello = document.createElement("div");
    if (quien === "yo") {
      const img = document.createElement("img");
      img.className = "avatar-usuario";
      img.src = cfg.avatar || "";
      img.alt = "";
      fila.appendChild(img);
    } else {
      sello.className = "sello";
      sello.appendChild(nodoCara(modoMensaje || "bardok"));
      fila.appendChild(sello);
    }

    const burbuja = document.createElement("div");
    burbuja.className =
      "burbuja " + (quien === "yo" ? "burbuja--yo" : "burbuja--" + (modoMensaje || "bardok"));

    if (quien !== "yo") {
      const firma = document.createElement("span");
      firma.className = "burbuja__firma";
      firma.textContent = (modoMensaje || "bardok").toUpperCase();

      if (temaMensaje) {
        const tema = document.createElement("span");
        tema.className = "burbuja__tema";
        tema.textContent = " \u2014 " + String(temaMensaje).toUpperCase();
        firma.appendChild(tema);
      }

      burbuja.appendChild(firma);
    }

    const cuerpo = document.createElement("span");
    cuerpo.className = "burbuja__texto";
    if (quien === "yo") {
      cuerpo.textContent = contenido;
    } else {
      cuerpo.innerHTML = enriquecer(contenido);
    }
    burbuja.appendChild(cuerpo);
    fila.appendChild(burbuja);
    return fila;
  }

  function puntosSuspensivos(modoMensaje) {
    const fila = nodoMensaje("bot", "", modoMensaje);
    const burbuja = fila.querySelector(".burbuja");
    burbuja.lastChild.innerHTML =
      '<span class="escribiendo"><span></span><span></span><span></span></span>';

    // El personaje habla mientras se genera la respuesta. Esta fila se retira
    // al llegar la respuesta, y la definitiva lleva la cara quieta: así la
    // animación se detiene exactamente cuando termina de responder.
    ponerCara(
      fila.querySelector(".cara"),
      "ingebot-responde-" + (modoMensaje || "bardok") + ".gif"
    );

    fila.dataset.provisional = "1";
    return fila;
  }

  function ajustarAlto() {
    if (!texto) return;
    texto.style.height = "auto";
    texto.style.height = Math.min(texto.scrollHeight, 140) + "px";
    if (enviar) enviar.disabled = texto.value.trim() === "";
  }

  if (texto) {
    texto.addEventListener("input", ajustarAlto);
    texto.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        formulario.requestSubmit();
      }
    });
    ajustarAlto();
  }

  if (formulario) {
    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const contenido = texto.value.trim();
      if (!contenido) return;

      texto.value = "";
      ajustarAlto();
      enviarConsulta(contenido);
    });
  }

  /**
   * Envía una consulta y pinta la conversación. La usan tanto el formulario
   * como el selector de temas; en ese segundo caso, extras lleva el número de
   * tema y subtema para que BARDOK responda de forma exacta.
   */
  async function enviarConsulta(contenido, extras) {
    if (!hilo) return;

    const vacio = hilo.querySelector(".hilo__vacio");
    if (vacio) vacio.remove();

    hilo.appendChild(nodoMensaje("yo", contenido));
    alFondo();

    const espera = puntosSuspensivos(modo);
    hilo.appendChild(espera);
    alFondo();

    try {
      const respuesta = await responder(contenido, extras);
      espera.remove();
      hilo.appendChild(nodoMensaje("bot", respuesta.texto, respuesta.modo || modo, respuesta.tema));
    } catch (err) {
      espera.remove();
      hilo.appendChild(
        nodoMensaje(
          "bot",
          "La conexión se interrumpió. Revisa tu red y vuelve a enviar la pregunta.",
          modo
        )
      );
    }
    alFondo();
  }

  async function responder(contenido, extras) {
    if (cfg.demo) {
      await new Promise((r) => setTimeout(r, 700));
      return {
        texto:
          modo === "bardok"
            ? "No cuento con esa información en mi base de datos. Activa a LEVIA para complementar tu solicitud y vuelve a preguntar."
            : "Claro. Vamos por partes: primero identificamos qué se pide, luego el método aplicable y al final revisamos el resultado.",
        modo: modo,
      };
    }

    const r = await fetch(cfg.rutaMensaje, {
      method: "POST",
      headers: cabeceras(),
      body: JSON.stringify(Object.assign({ contenido: contenido, modo: modo }, extras || {})),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const datos = await r.json();
    return { texto: datos.contenido, modo: datos.modo, tema: datos.tema };
  }

  alFondo();

  /* ---------- Selector de temas y subtemas ---------- */
  const selector = document.querySelector("[data-selector]");

  if (selector) {
    const pasoTemas = selector.querySelector('[data-paso="temas"]');
    const pasoSubtemas = selector.querySelector('[data-paso="subtemas"]');
    const baraja = selector.querySelector("[data-baraja]");
    const etiquetaTema = selector.querySelector("[data-tema-elegido]");
    const temas = window.INGEBOT_TEMAS || [];

    /** Abre la baraja de subtemas del tema elegido. */
    function mostrarSubtemas(numero, titulo) {
      const tema = temas.find((t) => String(t.numero) === String(numero));
      if (!tema) return;

      etiquetaTema.textContent = numero + ". " + titulo;
      baraja.innerHTML = "";

      const total = tema.subtemas.length;

      tema.subtemas.forEach((sub, i) => {
        const carta = document.createElement("button");
        carta.type = "button";
        carta.className = "carta";
        carta.dataset.tema = tema.numero;
        carta.dataset.subtema = sub.numero;
        carta.dataset.titulo = sub.titulo;

        // Curvatura del mazo: las cartas de los extremos se inclinan más.
        const centro = (total - 1) / 2;
        const desvio = total > 1 ? (i - centro) / centro : 0;
        carta.style.setProperty("--giro", (desvio * 5.5).toFixed(2) + "deg");
        carta.style.setProperty("--desplazo", Math.abs(desvio * 7).toFixed(1) + "px");
        carta.style.setProperty("--retardo", (i * 0.07).toFixed(2) + "s");

        carta.innerHTML =
          '<span class="carta__numero">' + sub.numero + "</span>" +
          '<span class="carta__titulo"></span>';
        carta.querySelector(".carta__titulo").textContent = sub.titulo;

        carta.addEventListener("click", () => elegirSubtema(carta));
        baraja.appendChild(carta);
      });

      pasoTemas.hidden = true;
      pasoSubtemas.hidden = false;
      baraja.classList.add("esta-repartiendo");
    }

    /** Al elegir, las demás cartas se descartan y se envía la consulta. */
    function elegirSubtema(carta) {
      baraja.querySelectorAll(".carta").forEach((otra) => {
        otra.classList.add(otra === carta ? "esta-elegida" : "esta-descartada");
        otra.disabled = true;
      });

      const consulta = carta.dataset.subtema + " " + carta.dataset.titulo;

      setTimeout(() => {
        selector.hidden = true;
        enviarConsulta(consulta, {
          tema: carta.dataset.tema,
          subtema: carta.dataset.subtema,
        });
      }, 620);
    }

    selector.querySelectorAll("[data-tema]").forEach((globo) => {
      globo.addEventListener("click", () =>
        mostrarSubtemas(globo.dataset.tema, globo.dataset.titulo)
      );
    });

    // Carrusel: la pista se desplaza con transform, un globo por clic. Al
    // llegar a un extremo continúa por el otro, de modo que el recorrido es
    // circular y las flechas nunca quedan sin efecto.
    const pista = selector.querySelector("[data-carrusel]");

    if (pista) {
      let posicion = 0;

      const visibles = () => {
        const valor = parseInt(
          getComputedStyle(pista).getPropertyValue("--visibles"), 10
        );
        return Number.isFinite(valor) && valor > 0 ? valor : 1;
      };

      const globos = () => pista.querySelectorAll(".globo").length;

      // Cuántas posiciones distintas tiene el recorrido.
      const topes = () => Math.max(0, globos() - visibles());

      const colocar = () => {
        const globo = pista.querySelector(".globo");
        if (!globo) return;

        const separacion = parseFloat(getComputedStyle(pista).gap) || 0;
        const paso = globo.getBoundingClientRect().width + separacion;

        pista.style.setProperty("--corrimiento", -(posicion * paso) + "px");
      };

      const girar = (sentido) => {
        const limite = topes();
        if (limite === 0) return;

        posicion += sentido;
        if (posicion > limite) posicion = 0;
        if (posicion < 0) posicion = limite;

        colocar();
      };

      selector.querySelectorAll("[data-girar]").forEach((flecha) => {
        flecha.addEventListener("click", () => girar(Number(flecha.dataset.girar)));
      });

      // Arrastre con el dedo, para el uso en móvil.
      let inicioX = null;
      pista.addEventListener("touchstart", (e) => {
        inicioX = e.touches[0].clientX;
      }, { passive: true });

      pista.addEventListener("touchend", (e) => {
        if (inicioX === null) return;
        const recorrido = e.changedTouches[0].clientX - inicioX;
        if (Math.abs(recorrido) > 40) girar(recorrido < 0 ? 1 : -1);
        inicioX = null;
      });

      // Las flechas se ocultan si todos los temas caben a la vez.
      const revisarFlechas = () => {
        const sobran = topes() > 0;
        selector.querySelectorAll(".carrusel__flecha").forEach((f) => {
          f.hidden = !sobran;
        });

        // Al cambiar el tamaño de pantalla cambia cuántos caben: si la
        // posición quedó fuera de rango, se corrige.
        if (posicion > topes()) posicion = topes();
        colocar();
      };

      revisarFlechas();
      window.addEventListener("resize", revisarFlechas);
    }

    // Botón de la barra inferior: vuelve a mostrar el selector sin borrar el chat.
    document.querySelectorAll("[data-abrir-selector]").forEach((boton) => {
      boton.addEventListener("click", () => {
        pasoSubtemas.hidden = true;
        pasoTemas.hidden = false;
        selector.hidden = false;
        selector.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    const volver = selector.querySelector("[data-volver]");
    if (volver) {
      volver.addEventListener("click", () => {
        pasoSubtemas.hidden = true;
        pasoTemas.hidden = false;
      });
    }
  }

  /* ---------- Vaciar chats ---------- */
  document.querySelectorAll("[data-vaciar]").forEach((boton) => {
    boton.addEventListener("click", (e) => {
      const ok = window.confirm(
        "Se cerrarán tus conversaciones en este dispositivo. El historial seguirá guardado en el servidor."
      );
      if (!ok) e.preventDefault();
    });
  });

  /* ---------- Elegir materia: el personaje salta y rompe la nube ---------- */
  /* Secuencia: la órbita gira hasta dejar la nube elegida sobre la cabeza,
     rodando como una rueda; el personaje salta; al llegar al punto más alto
     del salto (1360 ms dentro del GIF) la nube se deshace; luego se entra
     al chat. */
  const nucleo = document.querySelector("[data-nucleo]");

  if (orbita && nucleo) {
    const URL_SALTO = IMG + "ingebot-personaje-salto.gif";

    // El personaje empieza a tomar impulso mientras la nube todavía sube: así
    // la secuencia entera dura poco más de dos segundos en vez de tres.
    const MS_RODAR = 300;     // retardo antes de arrancar el salto
    const MS_GOLPE = 1360;    // punto más alto del salto, medido en el GIF
    const MS_SALIDA = 420;    // lo que tarda la nube en deshacerse

    // Se precarga en segundo plano: así el salto arranca sin esperar la red.
    const cuandoSobre = window.requestIdleCallback || function (f) { setTimeout(f, 1500); };
    cuandoSobre(function () {
      const previa = new Image();
      previa.src = URL_SALTO;
    });

    let enCurso = false;

    /** Ángulo actual de un elemento, leído de su matriz de transformación. */
    function anguloDe(elemento) {
      const valor = getComputedStyle(elemento).transform;
      const partes = valor && valor.match(/matrix\(([^)]+)\)/);
      if (!partes) return 0;
      const n = partes[1].split(",").map(parseFloat);
      return (Math.atan2(n[1], n[0]) * 180) / Math.PI;
    }

    function golpear(elegida, destino) {
      const ranura = elegida.closest(".orbita__ranura");
      const nubes = Array.prototype.slice.call(orbita.querySelectorAll(".nube"));

      // 1. Congelar el giro justo donde está, para partir de ahí.
      const desde = anguloDe(orbita);
      orbita.style.animation = "none";
      orbita.style.transform = "rotate(" + desde + "deg)";

      nubes.forEach(function (nube) {
        nube.style.animation = "none";
        nube.style.transform = "translate(-50%, -50%) rotate(" + -desde + "deg)";
      });

      // 2. Ángulo al que hay que llevar la órbita para que la nube elegida
      //    quede arriba (-90°), siempre avanzando, nunca retrocediendo.
      const ranuraAng = parseFloat(ranura.style.getPropertyValue("--ang")) || 0;
      let hasta = -90 - ranuraAng;
      while (hasta <= desde) hasta += 360;

      // La elegida rueda: en vez de compensar el giro de la órbita, se le
      // ajusta lo justo para que el recorrido sea un número entero de vueltas
      // y acabe derecha sobre la cabeza, con el nombre legible.
      const recorrido = hasta - desde;
      const vueltas = Math.max(1, Math.round(recorrido / 360)) * 360;
      const ajuste = vueltas - recorrido;

      // La nube elegida además se acerca al centro mientras sube, para que
      // acabe apoyada sobre la cabeza y el golpe se lea. La silueta no llena
      // toda su caja, así que sin esto quedaba un hueco visible.
      const sistema = orbita.closest(".sistema-solar");
      const radio = parseFloat(getComputedStyle(sistema).getPropertyValue("--r")) || 148;

      void orbita.offsetWidth; // fija el punto de partida antes de transicionar

      ranura.classList.add("ranura--acerca");
      ranura.style.transform =
        "rotate(" + ranuraAng + "deg) translate(" + (radio * 0.82).toFixed(1) +
        "px) rotate(" + -ranuraAng + "deg)";

      orbita.classList.add("orbita--dirigida");
      orbita.style.transform = "rotate(" + hasta + "deg)";

      nubes.forEach(function (nube) {
        if (nube === elegida) {
          nube.classList.add("nube--rueda");
          nube.style.transform =
            "translate(-50%, -50%) rotate(" + (-desde + ajuste) + "deg)";
          return;
        }
        nube.classList.add("nube--acompana");
        nube.style.transform = "translate(-50%, -50%) rotate(" + -hasta + "deg)";
      });

      // 3. El salto. Asignar el src en este momento hace que el GIF empiece
      //    por su primer cuadro y el golpe caiga donde debe.
      setTimeout(function () {
        const salto = document.createElement("img");
        salto.className = "personaje personaje--salto";
        salto.alt = "";
        salto.draggable = false;
        salto.src = URL_SALTO;
        nucleo.appendChild(salto);
        nucleo.classList.add("esta-saltando");
      }, MS_RODAR);

      // 4. La nube se deshace en el punto más alto del salto.
      setTimeout(function () {
        elegida.classList.remove("nube--rueda");
        elegida.classList.add("nube--golpeada");
        elegida.style.transform =
          "translate(-50%, -50%) rotate(" + (-desde + ajuste) + "deg) scale(1.45)";
      }, MS_RODAR + MS_GOLPE);

      // 5. Y se entra al chat.
      setTimeout(function () {
        window.location.href = destino;
      }, MS_RODAR + MS_GOLPE + MS_SALIDA);
    }

    orbita.querySelectorAll(".nube").forEach(function (nube) {
      nube.addEventListener("click", function (evento) {
        // Sin animación, o si ya hay una en marcha, el enlace hace su trabajo.
        if (SIN_MOVIMIENTO || enCurso) return;
        evento.preventDefault();
        enCurso = true;
        golpear(nube, nube.href);
      });
    });
  }

  /* ---------- Vista previa de la foto de perfil ---------- */
  const archivoFoto = document.querySelector("[data-foto]");
  if (archivoFoto) {
    archivoFoto.addEventListener("change", () => {
      const archivo = archivoFoto.files && archivoFoto.files[0];
      const destino = document.querySelector("[data-retrato]");
      if (archivo && destino) destino.src = URL.createObjectURL(archivo);
    });
  }
})();
