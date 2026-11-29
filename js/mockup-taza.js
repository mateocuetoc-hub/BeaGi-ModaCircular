// Dibuja la vista de la taza sin depender de los colores del sitio.
window.crearMockupTaza = function (contenedor) {
    if (!contenedor) return null;

    const lienzo = document.createElement("canvas");
    const contexto = lienzo.getContext("2d");

    // Si Canvas no está disponible, conservamos la vista anterior.
    if (!contexto) return null;

    // Dibujamos al doble de resolución para mantener la nitidez.
    lienzo.width = 1600;
    lienzo.height = 1360;
    lienzo.className = "mockup-taza-lienzo";

    lienzo.setAttribute("role", "img");
    lienzo.setAttribute(
        "aria-label",
        "Vista previa de una taza blanca personalizada"
    );

    function dibujarFondo() {
        // Trabajamos con coordenadas de 800 × 680.
        contexto.setTransform(2, 0, 0, 2, 0, 0);

        const fondo = contexto.createLinearGradient(0, 0, 0, 680);
        fondo.addColorStop(0, "#faf8f6");
        fondo.addColorStop(1, "#e6dfda");

        contexto.fillStyle = fondo;
        contexto.fillRect(0, 0, 800, 680);
    }

    function dibujarTaza() {
        dibujarFondo();

        // Sombra suave de la taza sobre la superficie.
        contexto.save();
        contexto.filter = "blur(14px)";
        contexto.fillStyle = "rgba(60, 48, 40, 0.22)";
        contexto.beginPath();
        contexto.ellipse(385, 558, 220, 22, 0, 0, Math.PI * 2);
        contexto.fill();
        contexto.restore();

        // El asa se dibuja primero para quedar detrás del cuerpo.
        const colorAsa = contexto.createLinearGradient(500, 0, 670, 0);
        colorAsa.addColorStop(0, "#c7cccf");
        colorAsa.addColorStop(0.45, "#ffffff");
        colorAsa.addColorStop(1, "#dde1e3");

        const asa = new Path2D(
            "M498 229 C600 184 678 215 668 299 " +
            "C658 391 590 449 504 410 L503 370 " +
            "C556 403 605 363 622 299 " +
            "C635 252 597 233 506 270 Z"
        );

        contexto.fillStyle = colorAsa;
        contexto.fill(asa);
        contexto.strokeStyle = "#cbd0d2";
        contexto.lineWidth = 2;
        contexto.stroke(asa);

        // La luz lateral da volumen a la cerámica.
        const ceramica = contexto.createLinearGradient(160, 0, 512, 0);
        ceramica.addColorStop(0, "#bdc4c8");
        ceramica.addColorStop(0.12, "#eef0f1");
        ceramica.addColorStop(0.3, "#ffffff");
        ceramica.addColorStop(0.65, "#fafafa");
        ceramica.addColorStop(0.88, "#e1e5e7");
        ceramica.addColorStop(1, "#b6bfc4");

        const cuerpo = new Path2D(
            "M160 164 L167 507 " +
            "C167 563 505 563 505 507 L512 164 Z"
        );

        contexto.fillStyle = ceramica;
        contexto.fill(cuerpo);
        contexto.strokeStyle = "#c4cace";
        contexto.lineWidth = 1;
        contexto.stroke(cuerpo);

        // Borde superior de la taza.
        contexto.beginPath();
        contexto.ellipse(336, 164, 176, 43, 0, 0, Math.PI * 2);
        contexto.fillStyle = "#fdfdfc";
        contexto.fill();
        contexto.strokeStyle = "#cbd0d2";
        contexto.stroke();

        // Interior: más oscuro al fondo y claro hacia el frente.
        const interior = contexto.createLinearGradient(0, 130, 0, 198);
        interior.addColorStop(0, "#aab4ba");
        interior.addColorStop(0.45, "#d9dfe2");
        interior.addColorStop(1, "#f4f5f5");

        contexto.beginPath();
        contexto.ellipse(336, 163, 164, 32, 0, 0, Math.PI * 2);
        contexto.fillStyle = interior;
        contexto.fill();

        // Reflejo fino en el borde delantero.
        contexto.beginPath();
        contexto.ellipse(336, 164, 174, 41, 0, 0, Math.PI);
        contexto.strokeStyle = "rgba(255, 255, 255, 0.9)";
        contexto.lineWidth = 3;
        contexto.stroke();
    }

    // Aquí ajustamos la foto antes de proyectarla sobre la taza.
    const textura = document.createElement("canvas");
    textura.width = 1024;
    textura.height = 612;
    const contextoTextura = textura.getContext("2d");

    // Capa transparente que contendrá solamente la impresión.
    const impresion = document.createElement("canvas");
    impresion.width = lienzo.width;
    impresion.height = lienzo.height;
    const contextoImpresion = impresion.getContext("2d");

    // Conservamos la taza vacía para reutilizar sus sombras.
    const baseTaza = document.createElement("canvas");
    baseTaza.width = lienzo.width;
    baseTaza.height = lienzo.height;
    const contextoBase = baseTaza.getContext("2d");
    let baseLista = false;

    function dibujarDiseno(imagen, escala = 1, horizontal = 0, vertical = 0) {
        if (!contextoBase) return;

        if (!baseLista) {
            dibujarTaza();
            contextoBase.drawImage(lienzo, 0, 0);
            baseLista = true;
        }

        contexto.drawImage(
            baseTaza,
            0, 0, baseTaza.width, baseTaza.height,
            0, 0, 800, 680
        );

        if (!imagen || !imagen.naturalWidth || !imagen.naturalHeight) return;
        if (!contextoTextura || !contextoImpresion) return;

        contextoTextura.clearRect(0, 0, textura.width, textura.height);

        // Conservamos las proporciones originales de la imagen.
        const ajuste = Math.min(
            textura.width / imagen.naturalWidth,
            textura.height / imagen.naturalHeight
        ) * 0.94 * escala;

        const ancho = imagen.naturalWidth * ajuste;
        const alto = imagen.naturalHeight * ajuste;

        contextoTextura.drawImage(
            imagen,
            (textura.width - ancho) / 2 + horizontal * textura.width / 100,
            (textura.height - alto) / 2 + vertical * textura.height / 100,
            ancho,
            alto
        );

        contextoImpresion.setTransform(2, 0, 0, 2, 0, 0);
        contextoImpresion.clearRect(0, 0, 800, 680);
        contextoImpresion.save();

        // La impresión queda limitada al cuerpo de la taza.
        contextoImpresion.clip(new Path2D(
            "M160 164 L167 507 C167 563 505 563 505 507 L512 164 Z"
        ));

        const centro = 336;
        const radio = 171;
        const anguloMaximo = 1.35;

        const izquierda = Math.ceil(
            (centro - radio * Math.sin(anguloMaximo)) * 2
        ) / 2;

        const derecha = Math.floor(
            (centro + radio * Math.sin(anguloMaximo)) * 2
        ) / 2;

        // Proyectamos columnas estrechas sobre una superficie cilíndrica.
        // Los bordes se comprimen y las líneas siguen la curva de la taza.
        for (let x = izquierda; x < derecha; x += 0.5) {
            const inicio = Math.asin((x - centro) / radio);
            const fin = Math.asin((x + 0.5 - centro) / radio);
            const angulo = (inicio + fin) / 2;

            const origenX = (inicio + anguloMaximo)
                * textura.width / (2 * anguloMaximo);

            const anchoOrigen = (fin - inicio)
                * textura.width / (2 * anguloMaximo);

            contextoImpresion.drawImage(
                textura,
                origenX, 0, anchoOrigen, textura.height,
                x, 197 + 43 * Math.cos(angulo), 0.5, 276
            );
        }

        // Iluminamos únicamente la impresión, respetando su transparencia.
        contextoImpresion.globalCompositeOperation = "source-atop";

        const sombra = contextoImpresion.createLinearGradient(160, 0, 512, 0);
        sombra.addColorStop(0, "rgba(0, 15, 24, 0.26)");
        sombra.addColorStop(0.12, "rgba(0, 10, 20, 0.06)");
        sombra.addColorStop(0.3, "rgba(0, 0, 0, 0)");
        sombra.addColorStop(0.65, "rgba(0, 0, 0, 0.02)");
        sombra.addColorStop(0.88, "rgba(0, 10, 20, 0.10)");
        sombra.addColorStop(1, "rgba(0, 20, 30, 0.28)");

        contextoImpresion.fillStyle = sombra;
        contextoImpresion.fillRect(0, 0, 800, 680);

        const brillo = contextoImpresion.createLinearGradient(175, 0, 350, 0);
        brillo.addColorStop(0, "rgba(255, 255, 255, 0)");
        brillo.addColorStop(0.3, "rgba(255, 255, 255, 0.12)");
        brillo.addColorStop(0.6, "rgba(255, 255, 255, 0.02)");
        brillo.addColorStop(1, "rgba(255, 255, 255, 0)");

        contextoImpresion.fillStyle = brillo;
        contextoImpresion.fillRect(0, 0, 800, 680);
        contextoImpresion.restore();

        contexto.drawImage(
            impresion,
            0, 0, impresion.width, impresion.height,
            0, 0, 800, 680
        );
    }

    dibujarTaza();

    return {
        lienzo,
        contexto,
        dibujarFondo,
        dibujarTaza,
        dibujarDiseno
    };
};