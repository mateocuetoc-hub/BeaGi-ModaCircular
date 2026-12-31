(() => {
    "use strict";

    const formulario = document.getElementById("solicitud-taza-form");
    if (!formulario) return;

    const boton = document.getElementById("solicitud-taza-enviar");
    const mensaje = document.getElementById("solicitud-taza-mensaje");
    const enlaceWhatsApp = document.getElementById("solicitud-taza-whatsapp");
    const apiBase = window.beagiConfig.apiBaseUrl.replace(/\/+$/, "");
    const tipos = new Map([
        ["image/jpeg", "jpg"],
        ["image/png", "png"],
        ["image/webp", "webp"]
    ]);

    let personalizacion = null;
    let enviando = false;
    const modoV2 =
        ["localhost", "127.0.0.1"].includes(window.location.hostname)
        && new URLSearchParams(window.location.search)
            .get("plantilla") === "v2";

    let plantillaRenderizada = null;

    function seleccionLista() {
        if (!personalizacion) return false;
        if (!modoV2) return true;

        const vista = plantillaRenderizada;

        return vista?.versionPlantilla === "TAZA_11OZ_V2"
            && vista.fuente === personalizacion.fuente
            && vista.escala === personalizacion.escala
            && vista.horizontal === personalizacion.horizontal
            && vista.vertical === personalizacion.vertical;
    }

    document.addEventListener("beagi:plantilla-renderizada", (evento) => {
        plantillaRenderizada = evento.detail;
        actualizarBoton();
    });

    function mostrarMensaje(texto, esError = false) {
        mensaje.textContent = texto;
        mensaje.classList.toggle("es-error", esError);
    }

    function actualizarBoton() {
        boton.disabled = enviando || !seleccionLista();
        boton.textContent = enviando ? "Enviando…" : "Enviar solicitud";
    }

    // Recibimos los mismos valores que utiliza el visor 3D.
    document.addEventListener("beagi:personalizacion-cambiada", (evento) => {
        const estado = evento.detail;

        personalizacion = estado?.imagen ? {
            fuente: estado.imagen.src,
            escala: estado.escala,
            horizontal: estado.horizontal,
            vertical: estado.vertical
        } : null;

        actualizarBoton();
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        if (enviando) return;
        if (!formulario.reportValidity()) return;

        if (!personalizacion) {
            mostrarMensaje("Selecciona una foto o un diseño del catálogo.", true);
            return;
        }

        if (!seleccionLista()) {
            mostrarMensaje(
                "Espera a que el diseño termine de actualizarse.",
                true
            );
            return;
        }

        // Conservamos la selección del momento del envío, aunque se edite después.
        const seleccion = { ...personalizacion };
        const datos = new FormData(formulario);
        const nombre = String(datos.get("nombreCliente") || "").trim();
        const telefono = String(datos.get("telefonoCliente") || "").trim();

        if (!nombre || !/^\+?[0-9][0-9 ()-]{6,28}$/.test(telefono)) {
            mostrarMensaje("Revisa tu nombre y teléfono de contacto.", true);
            return;
        }

        datos.set("nombreCliente", nombre);
        datos.set("telefonoCliente", telefono);
        datos.set("observaciones",
            String(datos.get("observaciones") || "").trim());
        datos.set("escala", String(seleccion.escala));
        datos.set("posicionHorizontal", String(seleccion.horizontal));
        datos.set("posicionVertical", String(seleccion.vertical));
        datos.set(
            "versionPlantilla",
            modoV2 ? "TAZA_11OZ_V2" : "TAZA_11OZ_V1"
        );

        enlaceWhatsApp.hidden = true;
        enlaceWhatsApp.removeAttribute("href");

        enviando = true;
        actualizarBoton();
        formulario.setAttribute("aria-busy", "true");
        mostrarMensaje("Enviando tu foto y los ajustes seleccionados…");

        const controlador = new AbortController();
        const temporizador = setTimeout(() => controlador.abort(), 90000);
        let errorVisible = "No pudimos preparar la imagen. Prueba con otra foto.";

        try {
            // Recuperamos el archivo original, sin exportar el lienzo del visor.
            const respuestaImagen = await fetch(seleccion.fuente, {
                credentials: "omit",
                signal: controlador.signal
            });

            if (!respuestaImagen.ok) throw new Error("Imagen no disponible");

            const imagen = await respuestaImagen.blob();
            const extension = tipos.get(imagen.type.toLowerCase());

            if (!extension || !imagen.size || imagen.size > 8 * 1024 * 1024) {
                mostrarMensaje("La imagen debe ser JPG, PNG o WebP y de hasta 8 MB.", true);
                return;
            }

            datos.set("imagen", imagen, "diseno-taza." + extension);
            errorVisible = "No pudimos confirmar el envío. Consúltanos antes de repetirlo para evitar duplicados.";

            const respuesta = await fetch(apiBase + "/solicitudes-tazas", {
                method: "POST",
                headers: { Accept: "application/json" },
                body: datos,
                credentials: "omit",
                signal: controlador.signal
            });

            if (!respuesta.ok) {
                const texto = respuesta.status === 400
                    ? "Revisa tus datos y los ajustes de la imagen."
                    : respuesta.status === 413
                        ? "La imagen supera el tamaño permitido."
                        : "No pudimos guardar la solicitud. Intenta nuevamente más tarde.";

                mostrarMensaje(texto, true);
                return;
            }

            const resultado = await respuesta.json();

            if (!Number.isSafeInteger(resultado.id) || resultado.id <= 0) {
                throw new Error("Confirmación incompleta");
            }

            // El cliente abre WhatsApp y decide cuándo enviar el mensaje.
            const numeroWhatsApp = String(
                window.beagiConfig.whatsappNumero
            ).replace(/\D/g, "");

            const textoWhatsApp = [
                `Hola, soy ${nombre}.`,
                `Envié la solicitud de taza #${resultado.id} en BeaGi.`,
                "Quisiera confirmar mi diseño y coordinar el pedido."
            ].join("\n");

            enlaceWhatsApp.href =
                "https://wa.me/" + numeroWhatsApp
                + "?text=" + encodeURIComponent(textoWhatsApp);

            enlaceWhatsApp.hidden = false;

            mostrarMensaje(
                "Solicitud #" + resultado.id
                + " guardada. Continúa por WhatsApp para coordinar tu taza."
            );
        } catch {
            mostrarMensaje(errorVisible, true);
        } finally {
            clearTimeout(temporizador);
            enviando = false;
            formulario.setAttribute("aria-busy", "false");
            actualizarBoton();
        }
    });

    actualizarBoton();
    document.dispatchEvent(new CustomEvent("beagi:solicitar-personalizacion"));
})();
