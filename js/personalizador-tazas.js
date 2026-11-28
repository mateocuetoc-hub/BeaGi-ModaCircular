(() => {
    "use strict";

    const buscar = (id) => document.getElementById(id);
    const zona = buscar("personalizador-taza");
    if (!zona) return;

    const archivo = buscar("personalizador-archivo");
    const foto = buscar("personalizador-foto");
    const placeholder = buscar("personalizador-placeholder");
    const ajustes = buscar("personalizador-ajustes");
    const escala = buscar("personalizador-escala");
    const horizontal = buscar("personalizador-horizontal");
    const vertical = buscar("personalizador-vertical");
    const valorEscala = buscar("personalizador-porcentaje");
    const mensaje = buscar("personalizador-mensaje");
    const restablecer = buscar("personalizador-restablecer");
    const quitar = buscar("personalizador-quitar");

    if ([archivo, foto, placeholder, ajustes, escala, horizontal, vertical,
        valorEscala, mensaje, restablecer, quitar]
        .some((elemento) => !elemento)) {
        console.error("Faltan elementos del personalizador de tazas.");
        return;
    }

    let versionImagen = 0;

    function mostrarMensaje(texto, esError = false) {
        mensaje.textContent = texto;
        mensaje.classList.toggle("es-error", esError);
    }

    function actualizarVista() {
        const zoom = Number(escala.value);
        const x = Number(horizontal.value) * 224 / 100;
        const y = Number(vertical.value) * 160 / 100;

        foto.setAttribute(
            "transform",
            "translate(" + x + " " + y + ") "
            + "translate(300 238) scale(" + zoom + ") translate(-300 -238)"
        );

        valorEscala.textContent = Math.round(zoom * 100) + "%";
    }

    function reiniciarAjustes() {
        escala.value = "1";
        horizontal.value = "0";
        vertical.value = "0";
        actualizarVista();
    }

    function vaciar() {
        versionImagen++;
        archivo.value = "";
        foto.removeAttribute("href");
        placeholder.style.display = "";
        ajustes.disabled = true;
        reiniciarAjustes();
        mostrarMensaje("Selecciona una foto o prueba un diseño del catálogo.");
    }

    function prepararCarga() {
        const version = ++versionImagen;
        ajustes.disabled = true;
        foto.removeAttribute("href");
        placeholder.style.display = "";
        mostrarMensaje("Preparando imagen...");
        return version;
    }

    function cargarImagen(fuente, nombre, version) {
        const comprobacion = new Image();

        comprobacion.onload = () => {
            if (version !== versionImagen) return;

            foto.setAttribute("href", fuente);
            placeholder.style.display = "none";
            reiniciarAjustes();
            ajustes.disabled = false;
            mostrarMensaje("Vista previa lista: " + nombre);
        };

        comprobacion.onerror = () => {
            if (version !== versionImagen) return;

            archivo.value = "";
            mostrarMensaje("No pudimos abrir esa imagen. Prueba con otra.", true);
        };

        comprobacion.src = fuente;
    }

    archivo.addEventListener("change", () => {
        const seleccionado = archivo.files[0];
        if (!seleccionado) return;

        const tipos = ["image/jpeg", "image/png", "image/webp"];
        let error = "";

        if (!tipos.includes(seleccionado.type)) {
            error = "Selecciona una imagen JPG, PNG o WebP.";
        } else if (
            !seleccionado.size
            || seleccionado.size > 8 * 1024 * 1024
        ) {
            error = "Selecciona una imagen con contenido y de hasta 8 MB.";
        }

        if (error) {
            vaciar();
            mostrarMensaje(error, true);
            return;
        }

        const version = prepararCarga();
        const lector = new FileReader();

        lector.onload = () => {
            if (version !== versionImagen) return;
            cargarImagen(lector.result, seleccionado.name, version);
        };

        lector.onerror = () => {
            if (version !== versionImagen) return;

            archivo.value = "";
            mostrarMensaje("No pudimos leer el archivo seleccionado.", true);
        };

        lector.readAsDataURL(seleccionado);
    });

    document.addEventListener("beagi:probar-taza", (evento) => {
        const diseno = evento.detail;
        if (!diseno || typeof diseno.imagenUrl !== "string") return;

        let url;

        try {
            url = new URL(diseno.imagenUrl);
            if (url.protocol !== "https:") return;
        } catch {
            return;
        }

        archivo.value = "";

        const version = prepararCarga();
        cargarImagen(
            url.href,
            diseno.nombre || "Diseño del catálogo",
            version
        );

        zona.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto" : "smooth",
            block: "start"
        });
    });

    [escala, horizontal, vertical].forEach((control) => {
        control.addEventListener("input", actualizarVista);
    });

    restablecer.addEventListener("click", reiniciarAjustes);
    quitar.addEventListener("click", vaciar);

    vaciar();
})();