import {
    crearDisenoImpresion11oz,
    descargarPDFImpresion11oz
} from "./plantilla-taza.js";

const modoPruebaPlantilla =
    ["localhost", "127.0.0.1"].includes(window.location.hostname)
    && new URLSearchParams(window.location.search)
        .get("plantilla") === "v2";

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
    let plantillaActual = null;
    let botonDescargar = null;
    let botonDescargarPDF = null;
    let generandoPDF = false;

    if (modoPruebaPlantilla) {
        const ajustes = document.getElementById("personalizador-ajustes");

        botonDescargar = document.createElement("button");
        botonDescargar.type = "button";
        botonDescargar.className = "btn-secundario";
        botonDescargar.textContent = "Descargar plantilla de sublimación";
        botonDescargar.disabled = true;

        ajustes?.after(botonDescargar);

        botonDescargarPDF = document.createElement("button");
        botonDescargarPDF.type = "button";
        botonDescargarPDF.className = "btn-secundario";
        botonDescargarPDF.textContent = "Descargar PDF A4";
        botonDescargarPDF.disabled = true;

        botonDescargar.after(botonDescargarPDF);

        botonDescargarPDF.addEventListener("click", async () => {
            if (!plantillaActual || generandoPDF) return;

            generandoPDF = true;
            botonDescargarPDF.disabled = true;

            try {
                await descargarPDFImpresion11oz(plantillaActual);
            } catch (error) {
                mostrarAyuda("No se pudo generar el PDF.");
                console.error(error);
            } finally {
                generandoPDF = false;
                botonDescargarPDF.disabled = !plantillaActual;
            }
        });

        botonDescargar.addEventListener("click", () => {
            if (!plantillaActual) return;

            try {
                plantillaActual.toBlob((archivo) => {
                    if (!archivo) {
                        mostrarAyuda("No se pudo generar la plantilla.");
                        return;
                    }

                    const url = URL.createObjectURL(archivo);
                    const enlace = document.createElement("a");

                    enlace.href = url;
                    enlace.download = "BeaGi-Taza-19x8.5cm.png";

                    document.body.appendChild(enlace);
                    enlace.click();
                    enlace.remove();

                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                }, "image/png");

            } catch (error) {
                mostrarAyuda("No se pudo exportar la imagen.");
                console.error(error);
            }
        });
    }

    function mostrarAyuda(texto) {
        if (ayuda) ayuda.textContent = texto;
    }

    function aplicarEstado() {
        if (modoPruebaPlantilla) {
            plantillaActual = null;

            if (botonDescargar) botonDescargar.disabled = true;
            if (botonDescargarPDF) botonDescargarPDF.disabled = true;

            document.dispatchEvent(new CustomEvent(
                "beagi:plantilla-renderizada",
                { detail: null }
            ));

            if (!visor || !ultimoEstado) return;

            if (!ultimoEstado.imagen) {
                visor.establecerDiseno(null);
                return;
            }

            try {
                const plantilla = crearDisenoImpresion11oz(
                    ultimoEstado.imagen,
                    {
                        escala: ultimoEstado.escala,
                        horizontal: ultimoEstado.horizontal,
                        vertical: ultimoEstado.vertical
                    }
                );

                // Comprobamos que la imagen pueda exportarse.
                plantilla.getContext("2d").getImageData(0, 0, 1, 1);

                visor.establecerPlantillaImpresion(plantilla);
                plantillaActual = plantilla;

                if (botonDescargar) botonDescargar.disabled = false;

                if (botonDescargarPDF) {
                    botonDescargarPDF.disabled = generandoPDF;
                }

                document.dispatchEvent(new CustomEvent(
                    "beagi:plantilla-renderizada",
                    {
                        detail: {
                            versionPlantilla: "TAZA_11OZ_V2",
                            fuente: ultimoEstado.imagen.src,
                            escala: ultimoEstado.escala,
                            horizontal: ultimoEstado.horizontal,
                            vertical: ultimoEstado.vertical
                        }
                    }
                ));

            } catch (error) {
                mostrarAyuda("No se pudo preparar la plantilla de impresión.");
                console.error(error);
            }

            return;
        }

        if (!visor || !ultimoEstado) return;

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
