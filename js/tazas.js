(() => {
    "use strict";

    const seccion = document.querySelector("#tazas");
    const contenedor = document.querySelector("#catalogo-tazas");
    const buscador = document.querySelector("#buscador-tazas");
    const estado = document.querySelector("#estado-tazas");
    const actualizar = document.querySelector("#actualizar-tazas");

    if (!seccion || !contenedor || !buscador || !estado || !actualizar) return;

    const configuracion = window.beagiConfig || {};
    const endpoint = configuracion.apiBaseUrl.replace(/\/+$/, "")
        + "/disenos-tazas";
    const numero = String(configuracion.whatsappNumero || "")
        .replace(/\D/g, "");

    let disenos = [];
    let cargando = false;
    let cargado = false;

    const normalizar = (texto) => String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    function crearTarjeta(diseno) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "taza-tarjeta";

        const imagen = document.createElement("img");

        // La tarjeta usa una versión ligera; el enlace abre el original.
        imagen.src = typeof imagenTarjeta === "function"
            ? imagenTarjeta(diseno.imagenUrl)
            : diseno.imagenUrl;

        imagen.alt = diseno.nombre;
        imagen.loading = "lazy";
        imagen.decoding = "async";
        imagen.width = 600;
        imagen.height = 450;

        const informacion = document.createElement("div");
        informacion.className = "taza-informacion";

        const titulo = document.createElement("h3");
        titulo.textContent = diseno.nombre;
        informacion.append(titulo);

        if (diseno.descripcion) {
            const descripcion = document.createElement("p");
            descripcion.textContent = diseno.descripcion;
            informacion.append(descripcion);
        }

        const acciones = document.createElement("div");
        acciones.className = "taza-acciones";

        const probar = document.createElement("button");
        probar.type = "button";
        probar.className = "btn-principal taza-probar";
        probar.textContent = "Probar en taza";

        probar.addEventListener("click", () => {
            document.dispatchEvent(new CustomEvent("beagi:probar-taza", {
                detail: diseno
            }));
        });

        acciones.append(probar);

        const ver = document.createElement("a");
        ver.className = "btn-secundario";
        ver.href = diseno.imagenUrl;
        ver.target = "_blank";
        ver.rel = "noopener noreferrer";
        ver.textContent = "Ver diseño";
        ver.setAttribute(
            "aria-label",
            "Ver diseño completo: " + diseno.nombre
        );
        acciones.append(ver);

        if (numero) {
            const consultar = document.createElement("a");
            const texto = "Hola, me interesa una taza con el diseño "
                + diseno.nombre
                + ". Imagen de referencia: "
                + diseno.imagenUrl;

            consultar.className = "btn-wsp";
            consultar.href = "https://wa.me/" + numero
                + "?text=" + encodeURIComponent(texto);
            consultar.target = "_blank";
            consultar.rel = "noopener noreferrer";
            consultar.textContent = "Consultar";
            consultar.setAttribute(
                "aria-label",
                "Consultar por " + diseno.nombre
            );

            acciones.append(consultar);
        }

        informacion.append(acciones);
        tarjeta.append(imagen, informacion);
        return tarjeta;
    }

    function renderizar() {
        if (!cargado) return;

        const termino = normalizar(buscador.value.trim());
        const resultados = disenos.filter((diseno) =>
            normalizar(diseno.nombre + " " + (diseno.descripcion || ""))
                .includes(termino)
        );

        contenedor.replaceChildren(...resultados.map(crearTarjeta));
        estado.classList.remove("es-error");

        if (disenos.length === 0) {
            estado.textContent = "Estamos preparando nuevos diseños.";
        } else if (resultados.length === 0) {
            estado.textContent = "No encontramos diseños con esa búsqueda.";
        } else {
            estado.textContent = resultados.length === 1
                ? "1 diseño disponible."
                : resultados.length + " diseños disponibles.";
        }
    }

    async function cargar() {
        if (cargando) return;

        cargando = true;
        cargado = false;
        actualizar.disabled = true;
        buscador.disabled = true;
        estado.classList.remove("es-error");
        estado.textContent = "Cargando diseños...";
        contenedor.setAttribute("aria-busy", "true");

        try {
            const respuesta = await fetch(endpoint, {
                headers: { Accept: "application/json" },
                credentials: "omit",
                cache: "no-store"
            });

            if (!respuesta.ok) {
                throw new Error("No se pudo consultar el catálogo.");
            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {
                throw new Error("Respuesta inválida.");
            }

            disenos = datos;
            cargado = true;
            renderizar();
        } catch {
            contenedor.replaceChildren();
            estado.classList.add("es-error");
            estado.textContent =
                "No pudimos cargar los diseños. Pulsa Actualizar para reintentar.";
        } finally {
            cargando = false;
            actualizar.disabled = false;
            buscador.disabled = !cargado;
            contenedor.setAttribute("aria-busy", "false");
        }
    }

    buscador.disabled = true;
    buscador.addEventListener("input", renderizar);
    actualizar.addEventListener("click", cargar);

    // Consultamos el catálogo cuando el visitante abre esta sección.
    if ("IntersectionObserver" in window) {
        const observador = new IntersectionObserver((entradas) => {
            if (entradas.some((entrada) => entrada.isIntersecting)) {
                observador.disconnect();
                cargar();
            }
        });

        observador.observe(seccion);
    } else {
        cargar();
    }
})();