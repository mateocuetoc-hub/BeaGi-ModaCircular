const zona = document.getElementById("personalizador-taza");
const contenedor = zona?.querySelector(".personalizador-vista");

if (contenedor) {
    const botonVista = document.getElementById("personalizador-restablecer-vista");
    const ayuda = document.getElementById("personalizador-ayuda-3d");
    const cabeceras = [
        document.querySelector(".header"),
        document.getElementById("mobile-section-switcher")
    ].filter(Boolean);

    function actualizarEspacioSuperior() {
        const alto = cabeceras.reduce(
            (total, elemento) => total + elemento.getBoundingClientRect().height,
            0
        );

        zona.style.setProperty(
            "--personalizador-top",
            Math.ceil(alto + 8) + "px"
        );
    }

    const observadorCabeceras = new ResizeObserver(actualizarEspacioSuperior);

    cabeceras.forEach((elemento) => {
        observadorCabeceras.observe(elemento);
    });

    actualizarEspacioSuperior();

    let visor = null;
    let iniciando = false;
    let ultimoEstado = null;
    let imagenAnterior;

    function mostrarAyuda(texto) {
        if (ayuda) ayuda.textContent = texto;
    }

    function aplicarEstado() {
        if (!visor || !ultimoEstado) return;

        // Cambiar la posición no vuelve a cargar la foto.
        if (ultimoEstado.imagen !== imagenAnterior) {
            visor.establecerDiseno(ultimoEstado.imagen);
            imagenAnterior = ultimoEstado.imagen;
        }

        visor.ajustarDiseno(
            ultimoEstado.escala,
            ultimoEstado.horizontal,
            ultimoEstado.vertical
        );
    }

    document.addEventListener("beagi:personalizacion-cambiada", (evento) => {
        ultimoEstado = evento.detail;
        aplicarEstado();
    });

    // Recuperamos la selección que ya tenga el personalizador.
    document.dispatchEvent(new Event("beagi:solicitar-personalizacion"));

    async function iniciar3D() {
        if (visor || iniciando) return;
        iniciando = true;

        const capa = document.createElement("div");
        capa.className = "visor-taza-superficie";
        capa.hidden = true;
        contenedor.appendChild(capa);

        const anteriores = Array.from(
            contenedor.querySelectorAll("svg, .mockup-taza-lienzo")
        ).map((elemento) => ({
            elemento,
            oculto: elemento.hasAttribute("hidden")
        }));

        try {
            const { crearVisorTaza3D } = await import("./visor-taza-3d.js");
            visor = crearVisorTaza3D(capa);

            contenedor.classList.add("vista-3d-activa");

            anteriores.forEach(({ elemento }) => {
                elemento.setAttribute("hidden", "");
            });

            capa.hidden = false;
            aplicarEstado();

            if (botonVista) botonVista.disabled = false;

            mostrarAyuda(
                "Arrastra la taza para girar. Usa la rueda para acercar o alejar."
            );
        } catch (error) {
            visor?.destruir();
            visor = null;
            imagenAnterior = undefined;

            capa.remove();
            contenedor.classList.remove("vista-3d-activa");

            anteriores.forEach(({ elemento, oculto }) => {
                elemento.toggleAttribute("hidden", oculto);
            });

            if (botonVista) botonVista.disabled = true;

            document.dispatchEvent(
                new Event("beagi:solicitar-personalizacion")
            );

            mostrarAyuda(
                "No pudimos abrir la vista 3D. Puedes seguir ajustando la imagen."
            );

            console.error("Error al integrar el visor de tazas:", error);
        } finally {
            iniciando = false;
        }
    }

    botonVista?.addEventListener("click", () => visor?.reiniciar());

    // Cargamos el visor cuando aparece su zona en pantalla.
    const observador = new IntersectionObserver((entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
            observador.disconnect();
            iniciar3D();
        }
    }, { threshold: 0.05 });

    observador.observe(contenedor);
}
