(() => {
    "use strict";

    const urlVisor = new URL("visor-taza-3d.js", document.currentScript.src).href;
    const urlPlantilla = new URL(
        "plantilla-taza.js",
        document.currentScript.src
    ).href;

    window.crearPanelSolicitudesTazas = ({
        apiBaseUrl, obtenerAutorizacion, alExpirarSesion
    }) => {
        const buscar = (id) => document.getElementById(id);
        const listado = buscar("listado-solicitudes-tazas");
        const estado = buscar("estado-solicitudes-tazas");
        const actualizar = buscar("solicitudes-tazas-actualizar");
        const formulario = buscar("formulario-buscar-solicitud-taza");
        const numero = buscar("solicitud-taza-numero");
        const detalle = buscar("detalle-solicitud-taza");
        const titulo = buscar("titulo-solicitud-taza");
        const datos = buscar("datos-solicitud-taza");
        const observaciones = buscar("observaciones-solicitud-taza");
        const superficie = buscar("visor-solicitud-taza");
        const original = buscar("original-solicitud-taza");
        const estadoImagen = buscar("estado-imagen-solicitud-taza");
        const descargar = buscar("descargar-imagen-solicitud-taza");
        const restablecer = buscar("restablecer-vista-solicitud-taza");

        if ([listado, estado, actualizar, formulario, numero, detalle, titulo,
            datos, observaciones, superficie, original, estadoImagen,
            descargar, restablecer].some((elemento) => !elemento)) {
            console.error("Faltan elementos del panel de solicitudes de tazas.");
            return { cargar() {}, limpiar() {} };
        }

        const endpoint = apiBaseUrl + "/solicitudes-tazas";
        const fecha = new Intl.DateTimeFormat("es-CL", {
            dateStyle: "short", timeStyle: "short"
        });
        const extensiones = {
            "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"
        };

        let controlador = new AbortController();
        let urlImagen = "";
        let visor = null;
        let exportacionTaza = null;

        function crearBotonExportacion(texto) {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "boton-secundario";
            boton.textContent = texto;
            boton.hidden = true;
            return boton;
        }

        const botonPNG = crearBotonExportacion("Descargar plantilla PNG");
        const botonPDF = crearBotonExportacion("Descargar PDF A4");

        descargar.after(botonPNG, botonPDF);

        botonPNG.addEventListener("click", () => {
            const actual = exportacionTaza;
            if (!actual) return;

            actual.plantilla.toBlob((archivo) => {
                if (!archivo || exportacionTaza !== actual) return;

                const url = URL.createObjectURL(archivo);
                const enlace = document.createElement("a");

                enlace.href = url;
                enlace.download = "BeaGi-Solicitud-" + actual.id + ".png";

                document.body.appendChild(enlace);
                enlace.click();
                enlace.remove();

                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }, "image/png");
        });

        botonPDF.addEventListener("click", async () => {
            const actual = exportacionTaza;
            if (!actual || botonPDF.disabled) return;

            botonPDF.disabled = true;

            try {
                await actual.descargarPDF(actual.plantilla);
            } catch (error) {
                if (exportacionTaza === actual) {
                    estadoImagen.textContent = "No se pudo generar el PDF.";
                }
                console.error(error);
            } finally {
                if (exportacionTaza === actual) {
                    botonPDF.disabled = false;
                }
            }
        });

        function mostrarEstado(texto, error = false) {
            estado.textContent = texto;
            estado.classList.toggle("es-error", error);
        }

        function nuevaConsulta() {
            controlador.abort();
            controlador = new AbortController();
            actualizar.disabled = true;
            return controlador.signal;
        }

        function cerrarDetalle() {
            exportacionTaza = null;
            botonPNG.hidden = true;
            botonPDF.hidden = true;
            botonPDF.disabled = false;

            visor?.destruir();
            visor = null;
            superficie.replaceChildren();
            superficie.hidden = true;
            original.hidden = true;
            original.removeAttribute("src");
            descargar.hidden = true;
            descargar.removeAttribute("href");
            descargar.removeAttribute("download");
            restablecer.disabled = true;
            detalle.hidden = true;
            titulo.textContent = "";
            datos.textContent = "";
            observaciones.textContent = "";
            estadoImagen.textContent = "";

            if (urlImagen) URL.revokeObjectURL(urlImagen);
            urlImagen = "";
        }

        async function pedir(ruta, signal) {
            const autorizacion = obtenerAutorizacion();

            if (!autorizacion) {
                alExpirarSesion();
                return null;
            }

            const respuesta = await fetch(endpoint + ruta, {
                headers: {
                    Accept: "application/json, image/*",
                    Authorization: autorizacion
                },
                cache: "no-store",
                signal
            });

            if (signal.aborted) return null;

            if (respuesta.status === 401 || respuesta.status === 403) {
                alExpirarSesion();
                return null;
            }

            if (!respuesta.ok) {
                throw new Error(respuesta.status === 404
                    ? "No existe una solicitud con ese número."
                    : "No pudimos consultar la solicitud. Intenta nuevamente.");
            }

            return respuesta;
        }

        async function cargarImagen(solicitud, signal) {
            estadoImagen.textContent = "Cargando imagen original…";

            try {
                const respuesta = await pedir("/" + solicitud.id + "/imagen", signal);
                if (!respuesta || signal.aborted) return;

                const archivo = await respuesta.blob();
                if (signal.aborted) return;

                const extension = extensiones[archivo.type.split(";")[0]];

                if (!extension || !archivo.size || archivo.size > 8 * 1024 * 1024) {
                    throw new Error("La imagen recibida no es válida.");
                }

                // Consultamos la foto con autorización y creamos un acceso local.
                urlImagen = URL.createObjectURL(archivo);
                original.src = urlImagen;
                original.hidden = false;
                descargar.href = urlImagen;
                descargar.download = "solicitud-taza-" + solicitud.id + "." + extension;
                descargar.hidden = false;

                if (!["TAZA_11OZ_V1", "TAZA_11OZ_V2"].includes(
                    solicitud.versionPlantilla
                )) {
                    estadoImagen.textContent = "Original disponible. Esta plantilla todavía no tiene vista 3D.";
                    return;
                }

                try {
                    await original.decode();
                    if (signal.aborted) return;

                    let plantilla = null;

                    if (solicitud.versionPlantilla === "TAZA_11OZ_V2") {
                        const modulo = await import(urlPlantilla);

                        if (signal.aborted) return;

                        plantilla = modulo.crearDisenoImpresion11oz(original, {
                            escala: Number(solicitud.escala),
                            horizontal: Number(solicitud.posicionHorizontal),
                            vertical: Number(solicitud.posicionVertical)
                        });

                        exportacionTaza = {
                            id: solicitud.id,
                            plantilla,
                            descargarPDF: modulo.descargarPDFImpresion11oz
                        };

                        botonPNG.hidden = false;
                        botonPDF.hidden = false;
                    }

                    const { crearVisorTaza3D } = await import(urlVisor);
                    if (signal.aborted) return;

                    superficie.hidden = false;
                    visor = crearVisorTaza3D(superficie);

                    if (plantilla) {
                        visor.establecerPlantillaImpresion(plantilla);
                    } else {
                        visor.establecerDiseno(original);

                        visor.ajustarDiseno(
                            Number(solicitud.escala),
                            Number(solicitud.posicionHorizontal),
                            Number(solicitud.posicionVertical)
                        );
                    }

                    original.hidden = true;
                    restablecer.disabled = false;
                    estadoImagen.textContent = "Arrastra para girar la taza. Usa la rueda o dos dedos para acercarla.";
                } catch {
                    if (signal.aborted) return;

                    visor?.destruir();
                    visor = null;
                    superficie.replaceChildren();
                    superficie.hidden = true;
                    original.hidden = false;
                    estadoImagen.textContent = "No pudimos abrir la vista 3D. Puedes revisar y descargar el original.";
                }
            } catch {
                if (!signal.aborted) {
                    estadoImagen.textContent = "No pudimos cargar la foto. Vuelve a abrir esta solicitud para reintentar.";
                }
            }
        }

        async function abrir(id) {
            if (!Number.isSafeInteger(id) || id < 1) return;

            const signal = nuevaConsulta();
            cerrarDetalle();
            mostrarEstado("Abriendo solicitud #" + id + "…");

            listado.querySelectorAll("button").forEach((boton) => {
                boton.setAttribute(
                    "aria-pressed",
                    String(Number(boton.dataset.id) === id)
                );
            });

            try {
                const respuesta = await pedir("/" + id, signal);
                if (!respuesta || signal.aborted) return;

                const solicitud = await respuesta.json();
                if (signal.aborted) return;

                if (solicitud?.id !== id) {
                    throw new Error("La respuesta no corresponde a la solicitud.");
                }

                titulo.textContent = "Solicitud #" + solicitud.id;
                datos.textContent = [
                    solicitud.nombreCliente + " · " + solicitud.telefonoCliente,
                    fecha.format(new Date(solicitud.fechaCreacion)),
                    "Tamaño: " + Math.round(Number(solicitud.escala) * 100) + "%"
                    + " · Horizontal: " + Number(solicitud.posicionHorizontal) + "°"
                    + " · Vertical: " + Number(solicitud.posicionVertical) + "%"
                ].join("\n");

                observaciones.textContent =
                    solicitud.observaciones || "Sin observaciones.";

                detalle.hidden = false;
                mostrarEstado("");
                titulo.focus({ preventScroll: true });
                detalle.scrollIntoView({ block: "nearest" });

                await cargarImagen(solicitud, signal);
            } catch (error) {
                if (!signal.aborted) mostrarEstado(error.message, true);
            } finally {
                if (!signal.aborted) actualizar.disabled = false;
            }
        }

        async function cargar() {
            const signal = nuevaConsulta();
            cerrarDetalle();
            listado.replaceChildren();
            mostrarEstado("Cargando solicitudes…");

            try {
                const respuesta = await pedir("", signal);
                if (!respuesta || signal.aborted) return;

                const solicitudes = await respuesta.json();
                if (signal.aborted) return;

                if (!Array.isArray(solicitudes)) {
                    throw new Error("Respuesta inválida.");
                }

                solicitudes.forEach((solicitud) => {
                    const boton = document.createElement("button");
                    boton.type = "button";
                    boton.className = "solicitud-taza-fila";
                    boton.dataset.id = String(solicitud.id);
                    boton.setAttribute("aria-pressed", "false");

                    const encabezado = document.createElement("strong");
                    encabezado.textContent = "Solicitud #" + solicitud.id;

                    const resumen = document.createElement("span");
                    resumen.textContent = solicitud.nombreCliente + " · "
                        + fecha.format(new Date(solicitud.fechaCreacion));

                    boton.append(encabezado, resumen);
                    boton.addEventListener("click", () => abrir(solicitud.id));
                    listado.append(boton);
                });

                mostrarEstado(solicitudes.length
                    ? solicitudes.length + " solicitudes recientes. Selecciona una para revisarla."
                    : "Todavía no hay solicitudes de tazas.");
            } catch {
                if (!signal.aborted) {
                    listado.replaceChildren();
                    mostrarEstado(
                        "No pudimos cargar las solicitudes. Pulsa Actualizar para reintentar.",
                        true
                    );
                }
            } finally {
                if (!signal.aborted) actualizar.disabled = false;
            }
        }

        function limpiar() {
            // Retiramos los datos y liberamos los recursos al salir de la sección.
            controlador.abort();
            cerrarDetalle();
            listado.replaceChildren();
            formulario.reset();
            mostrarEstado("");
            actualizar.disabled = false;
        }

        actualizar.addEventListener("click", cargar);

        restablecer.addEventListener("click", () => visor?.reiniciar());

        formulario.addEventListener("submit", (evento) => {
            evento.preventDefault();

            if (formulario.reportValidity()) {
                return abrir(Number(numero.value));
            }
        });

        return { cargar, limpiar };
    };
})();