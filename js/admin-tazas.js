(() => {
    "use strict";

    window.crearPanelTazas = ({
        apiBaseUrl,
        obtenerAutorizacion,
        alExpirarSesion
    }) => {
        const formulario = document.querySelector("#formulario-diseno-taza");
        const campoImagen = document.querySelector("#taza-imagen");
        const vistaPrevia = document.querySelector("#vista-previa-diseno-taza");
        const mensaje = document.querySelector("#mensaje-diseno-taza");
        const botonPublicar = document.querySelector("#boton-publicar-diseno");
        const listado = document.querySelector("#listado-disenos-tazas");

        if (!formulario || !campoImagen || !vistaPrevia
                || !mensaje || !botonPublicar || !listado) {
            console.error("Faltan elementos del panel de diseños de tazas.");
            return { cargar() {}, limpiar() {} };
        }

        const campos = formulario.querySelectorAll("input, textarea");
        const endpoint = apiBaseUrl + "/disenos-tazas";
        const tiposPermitidos = new Set([
            "image/jpeg", "image/png", "image/webp"
        ]);

        let urlPrevia = "";
        let enviando = false;
        let numeroConsulta = 0;
        let controladorSesion = new AbortController();

        function mostrarMensaje(texto, tipo = "") {
            mensaje.textContent = texto;
            mensaje.className = "mensaje-formulario-producto";

            if (tipo) mensaje.classList.add("es-" + tipo);
        }

        function limpiarVistaPrevia() {
            if (urlPrevia) URL.revokeObjectURL(urlPrevia);

            urlPrevia = "";
            vistaPrevia.replaceChildren();
        }

        function validarImagen(archivo) {
            if (!archivo || archivo.size === 0) {
                return "Selecciona una imagen con contenido.";
            }

            if (!tiposPermitidos.has(archivo.type)) {
                return "Selecciona una imagen JPG, PNG o WebP.";
            }

            if (archivo.size > 8 * 1024 * 1024) {
                return "La imagen no puede superar los 8 MB.";
            }

            return "";
        }

        function cambiarEstadoEnvio(valor) {
            enviando = valor;

            campos.forEach((campo) => {
                campo.disabled = valor;
            });

            botonPublicar.disabled = valor || !obtenerAutorizacion();
            botonPublicar.textContent = valor
                ? "Publicando..."
                : "Publicar diseño";

            formulario.setAttribute("aria-busy", String(valor));
        }

        function mostrarEstadoListado(texto, reintentar = false) {
            const estado = document.createElement("div");
            estado.className = "estado-disenos-tazas";

            const parrafo = document.createElement("p");
            parrafo.textContent = texto;
            estado.append(parrafo);

            if (reintentar) {
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "boton-secundario";
                boton.textContent = "Reintentar";
                boton.addEventListener("click", cargar);
                estado.append(boton);
            }

            listado.replaceChildren(estado);
        }

        function renderizar(disenos) {
            listado.replaceChildren();

            if (disenos.length === 0) {
                mostrarEstadoListado("Todavía no hay diseños publicados.");
                return;
            }

            disenos.forEach((diseno) => {
                const tarjeta = document.createElement("article");
                tarjeta.className = "tarjeta-diseno-taza";

                const imagen = document.createElement("img");
                imagen.src = diseno.imagenUrl;
                imagen.alt = diseno.nombre;
                imagen.loading = "lazy";
                imagen.decoding = "async";

                const titulo = document.createElement("h3");
                titulo.textContent = diseno.nombre;

                tarjeta.append(imagen, titulo);

                if (diseno.descripcion) {
                    const descripcion = document.createElement("p");
                    descripcion.textContent = diseno.descripcion;
                    tarjeta.append(descripcion);
                }

                listado.append(tarjeta);
            });
        }

        async function cargar() {
            const autorizacion = obtenerAutorizacion();
            if (!autorizacion) return;

            if (!enviando) cambiarEstadoEnvio(false);

            const consulta = ++numeroConsulta;
            const signal = controladorSesion.signal;

            mostrarEstadoListado("Cargando diseños...");

            try {
                const respuesta = await fetch(endpoint, {
                    headers: {
                        Accept: "application/json",
                        Authorization: autorizacion
                    },
                    cache: "no-store",
                    signal
                });

                if (signal.aborted || consulta !== numeroConsulta) return;

                if (respuesta.status === 401 || respuesta.status === 403) {
                    alExpirarSesion();
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error("Error al cargar diseños.");
                }

                const disenos = await respuesta.json();

                if (signal.aborted || consulta !== numeroConsulta) return;

                if (!Array.isArray(disenos)) {
                    throw new Error("Respuesta inválida.");
                }

                renderizar(disenos);
            } catch {
                if (!signal.aborted && consulta === numeroConsulta) {
                    mostrarEstadoListado(
                        "No fue posible cargar los diseños.",
                        true
                    );
                }
            }
        }

        async function obtenerError(respuesta) {
            const generico =
                "No fue posible publicar el diseño. Inténtalo nuevamente.";

            if (respuesta.status !== 400) return generico;

            try {
                const datos = await respuesta.json();

                return datos.nombre || datos.descripcion || datos.imagen
                    || datos.detail || datos.message || generico;
            } catch {
                return generico;
            }
        }

        campoImagen.addEventListener("change", () => {
            limpiarVistaPrevia();

            const archivo = campoImagen.files[0];

            if (!archivo) {
                mostrarMensaje("");
                return;
            }

            const error = validarImagen(archivo);

            if (error) {
                campoImagen.value = "";
                mostrarMensaje(error, "error");
                return;
            }

            urlPrevia = URL.createObjectURL(archivo);

            const figura = document.createElement("figure");
            figura.className = "vista-previa-imagen";

            const imagen = document.createElement("img");
            imagen.src = urlPrevia;
            imagen.alt = "Vista previa del diseño seleccionado";

            const nombre = document.createElement("figcaption");
            nombre.textContent = archivo.name;

            figura.append(imagen, nombre);
            vistaPrevia.append(figura);
            mostrarMensaje("");
        });

        formulario.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            if (enviando || !formulario.reportValidity()) return;

            // Capturamos el formulario antes de deshabilitar sus campos.
            const datos = new FormData(formulario);
            const nombre = String(datos.get("nombre") || "").trim();
            const error = validarImagen(campoImagen.files[0]);

            if (!nombre || error) {
                mostrarMensaje(
                    error || "Escribe el nombre del diseño.",
                    "error"
                );
                return;
            }

            const autorizacion = obtenerAutorizacion();

            if (!autorizacion) {
                alExpirarSesion();
                return;
            }

            datos.set("nombre", nombre);

            const signal = controladorSesion.signal;
            cambiarEstadoEnvio(true);
            mostrarMensaje("Publicando diseño...");

            try {
                // El navegador genera el Content-Type de FormData.
                const respuesta = await fetch(endpoint, {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        Authorization: autorizacion
                    },
                    body: datos,
                    signal
                });

                if (signal.aborted) return;

                if (respuesta.status === 401 || respuesta.status === 403) {
                    alExpirarSesion();
                    return;
                }

                if (!respuesta.ok) {
                    throw new Error(await obtenerError(respuesta));
                }

                await respuesta.json();

                if (signal.aborted) return;

                formulario.reset();
                limpiarVistaPrevia();
                mostrarMensaje("Diseño publicado correctamente.", "exito");

                await cargar();
            } catch (error) {
                if (!signal.aborted) {
                    mostrarMensaje(error.message, "error");
                }
            } finally {
                if (!signal.aborted) cambiarEstadoEnvio(false);
            }
        });

        function limpiar() {
            // Cancela solicitudes y retira los datos al cerrar sesión.
            controladorSesion.abort();
            controladorSesion = new AbortController();
            numeroConsulta++;

            formulario.reset();
            limpiarVistaPrevia();
            mostrarMensaje("");
            listado.replaceChildren();
            cambiarEstadoEnvio(false);
        }

        return { cargar, limpiar };
    };
})();