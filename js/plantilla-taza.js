const CM_POR_PULGADA = 2.54;

export const PLANTILLA_TAZA_11OZ = Object.freeze({
    capacidadOz: 11,
    anchoCm: 19,
    altoCm: 8.5,
    dpi: 300
});

export function cmAPixeles(cm, dpi = 300) {
    return Math.round((cm / CM_POR_PULGADA) * dpi);
}

export function crearLienzoImpresion11oz() {
    const plantilla = PLANTILLA_TAZA_11OZ;

    const lienzo = document.createElement("canvas");

    lienzo.width = cmAPixeles(plantilla.anchoCm, plantilla.dpi);
    lienzo.height = cmAPixeles(plantilla.altoCm, plantilla.dpi);

    const contexto = lienzo.getContext("2d");

    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);

    return lienzo;
}
export function crearDisenoImpresion11oz(
    imagen,
    { escala = 1, horizontal = 0, vertical = 0 } = {}
) {
    if (!imagen?.naturalWidth || !imagen?.naturalHeight) {
        throw new Error("La imagen no está disponible.");
    }

    if (![escala, horizontal, vertical].every(Number.isFinite)) {
        throw new Error("Los ajustes no son válidos.");
    }

    const lienzo = crearLienzoImpresion11oz();
    const contexto = lienzo.getContext("2d");

    const limitar = (valor, min, max) =>
        Math.max(min, Math.min(max, valor));

    const zoom = limitar(escala, 0.5, 3);

    const proporcion = Math.min(
        lienzo.width * 0.60 / imagen.naturalWidth,
        lienzo.height * 0.76 / imagen.naturalHeight
    ) * zoom;

    const ancho = imagen.naturalWidth * proporcion;
    const alto = imagen.naturalHeight * proporcion;

    const desplazamientoX = limitar(horizontal, -180, 180) / 180;
    const desplazamientoY = limitar(vertical, -100, 100) / 100;

    const x = (lienzo.width - ancho) / 2
        + desplazamientoX * Math.abs(lienzo.width - ancho) / 2;

    const y = (lienzo.height - alto) / 2
        + desplazamientoY * Math.abs(lienzo.height - alto) / 2;

    contexto.drawImage(imagen, x, y, ancho, alto);

    return lienzo;
}
let promesaJsPDF = null;

function cargarJsPDF() {
    if (window.jspdf?.jsPDF) {
        return Promise.resolve(window.jspdf.jsPDF);
    }

    if (!promesaJsPDF) {
        promesaJsPDF = new Promise((resolve, reject) => {
            const script = document.createElement("script");

            script.src = new URL(
                "./vendor/jspdf.umd.min.js",
                import.meta.url
            ).href;

            script.onload = () => {
                if (window.jspdf?.jsPDF) {
                    resolve(window.jspdf.jsPDF);
                } else {
                    reject(new Error("No se pudo iniciar jsPDF."));
                }
            };

            script.onerror = () => {
                reject(new Error("No se pudo cargar jsPDF."));
            };

            document.head.appendChild(script);
        }).catch((error) => {
            promesaJsPDF = null;
            throw error;
        });
    }

    return promesaJsPDF;
}

export async function descargarPDFImpresion11oz(plantilla) {
    const jsPDF = await cargarJsPDF();

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true
    });

    pdf.addImage(
        plantilla.toDataURL("image/png"),
        "PNG",
        10,
        10,
        190,
        85
    );

    pdf.save("BeaGi-Taza-A4.pdf");
}