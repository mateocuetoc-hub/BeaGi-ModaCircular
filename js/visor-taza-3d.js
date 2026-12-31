import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { PLANTILLA_TAZA_11OZ } from "./plantilla-taza.js";

export function crearVisorTaza3D(contenedor) {
    const escena = new THREE.Scene();
    escena.background = new THREE.Color("#f7f1ed");

    const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camara.position.set(4, 3, 6);

    // Limitamos la resolución para cuidar los recursos del equipo.
    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "low-power"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    contenedor.appendChild(renderer.domElement);

    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute(
        "aria-label",
        "Taza blanca en tres dimensiones"
    );

    // Un entorno de estudio produce reflejos sobre la cerámica.
    const generador = new THREE.PMREMGenerator(renderer);
    const habitacion = new RoomEnvironment();
    const entorno = generador.fromScene(habitacion, 0.04);

    escena.environment = entorno.texture;

    habitacion.dispose();
    generador.dispose();

    const ceramica = new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.24,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.18
    });

    const taza = new THREE.Group();
    escena.add(taza);

    // Este perfil recorre la base, el exterior, el borde y el interior.
    // Al girarlo alrededor del eje vertical obtenemos una taza hueca.
    const perfil = [
        [0.001, 0],
        [0.88, 0],
        [0.97, 0.035],
        [1, 0.10],
        [1.015, 0.28],
        [1.025, 2.15],
        [1.025, 2.26],
        [1.015, 2.29],
        [0.99, 2.31],
        [0.965, 2.30],
        [0.945, 2.28],
        [0.94, 2.25],
        [0.94, 0.24],
        [0.92, 0.18],
        [0.85, 0.15],
        [0.001, 0.15]
    ].map(([radio, altura]) => new THREE.Vector2(radio, altura));

    const cuerpo = new THREE.Mesh(
        new THREE.LatheGeometry(perfil, 96),
        ceramica
    );

    taza.add(cuerpo);

    // La textura representa la superficie exterior desplegada.
    const lienzoDiseno = document.createElement("canvas");
    lienzoDiseno.width = 2048;
    lienzoDiseno.height = Math.round(
        lienzoDiseno.width * 2.16 / (2 * Math.PI * 1.025)
    );

    const contextoDiseno = lienzoDiseno.getContext("2d");

    if (!contextoDiseno) {
        throw new Error("No se pudo preparar el diseño.");
    }

    contextoDiseno.fillStyle = "#ffffff";
    contextoDiseno.fillRect(0, 0, lienzoDiseno.width, lienzoDiseno.height);

    const texturaDiseno = new THREE.CanvasTexture(lienzoDiseno);
    texturaDiseno.colorSpace = THREE.SRGBColorSpace;
    texturaDiseno.wrapS = THREE.RepeatWrapping;
    texturaDiseno.anisotropy = Math.min(
        4,
        renderer.capabilities.getMaxAnisotropy()
    );

    const materialDiseno = ceramica.clone();
    materialDiseno.map = texturaDiseno;

    // Cubrimos únicamente la pared exterior.
    // La separación mínima evita que ambas superficies parpadeen.
    const perfilDiseno = perfil.slice(3, 7).map(
        (punto) => new THREE.Vector2(punto.x + 0.002, punto.y)
    );

    const geometriaDiseno = new THREE.LatheGeometry(perfilDiseno, 96);
    const posiciones = geometriaDiseno.attributes.position;
    const coordenadasUV = geometriaDiseno.attributes.uv;

    // Estas coordenadas indican cómo envolver la imagen en la taza.
    for (let i = 0; i < coordenadasUV.count; i++) {
        coordenadasUV.setXY(
            i,
            coordenadasUV.getX(i) + 0.5,
            (posiciones.getY(i) - 0.10) / 2.16
        );
    }

    coordenadasUV.needsUpdate = true;

    const superficieDiseno = new THREE.Mesh(
        geometriaDiseno,
        materialDiseno
    );

    taza.add(superficieDiseno);

    // El asa es un tubo que sigue una curva.
    const curvaAsa = new THREE.CubicBezierCurve3(
        new THREE.Vector3(0.99, 1.75, 0),
        new THREE.Vector3(2.2, 2.25, 0),
        new THREE.Vector3(2.2, 0.35, 0),
        new THREE.Vector3(0.99, 0.55, 0)
    );

    const asa = new THREE.Mesh(
        new THREE.TubeGeometry(curvaAsa, 64, 0.12, 16, false),
        ceramica
    );

    taza.add(asa);

    escena.add(new THREE.HemisphereLight("#ffffff", "#b7a69b", 1.5));

    const luz = new THREE.DirectionalLight("#ffffff", 2);
    luz.position.set(-3, 5, 4);
    escena.add(luz);

    // Arrastrar gira la vista; la rueda acerca o aleja.
    const controles = new OrbitControls(camara, renderer.domElement);
    controles.enablePan = false;
    controles.enableDamping = false;
    controles.minDistance = 3;
    controles.maxDistance = 18;
    controles.minPolarAngle = 0.15;
    controles.maxPolarAngle = Math.PI - 0.15;

    const caja = new THREE.Box3().setFromObject(taza);
    const centro = caja.getCenter(new THREE.Vector3());
    const medidas = caja.getSize(new THREE.Vector3());

    let primeraVista = true;
    let frame = 0;
    let activo = true;

    // Dibujamos al interactuar, sin una animación permanente.
    function solicitarDibujo() {
        if (!activo || frame) return;

        frame = requestAnimationFrame(() => {
            frame = 0;
            renderer.render(escena, camara);
        });
    }

    function ajustarTamano() {
        const ancho = contenedor.clientWidth;
        const alto = contenedor.clientHeight;

        if (!ancho || !alto) return;

        renderer.setSize(ancho, alto, false);
        camara.aspect = ancho / alto;
        camara.updateProjectionMatrix();

        if (primeraVista) {
            const distancia = Math.max(
                medidas.y,
                medidas.x / camara.aspect
            ) / (2 * Math.tan(
                THREE.MathUtils.degToRad(camara.fov / 2)
            )) * 1.35;

            camara.position.copy(centro).add(
                new THREE.Vector3(3, 1.8, 6)
                    .normalize()
                    .multiplyScalar(distancia)
            );

            controles.target.copy(centro);
            controles.update();
            controles.saveState();

            primeraVista = false;
        }

        solicitarDibujo();
    }

    controles.addEventListener("change", solicitarDibujo);

    const observador = new ResizeObserver(ajustarTamano);
    observador.observe(contenedor);
    ajustarTamano();

    let imagenDiseno = null;

    const ajustesDiseno = {
        escala: 1,
        horizontal: 0,
        vertical: 0
    };

    function pintarDiseno() {
        const anchoLienzo = lienzoDiseno.width;
        const altoLienzo = lienzoDiseno.height;

        contextoDiseno.fillStyle = "#ffffff";
        contextoDiseno.fillRect(0, 0, anchoLienzo, altoLienzo);

        if (imagenDiseno?.naturalWidth && imagenDiseno.naturalHeight) {
            const ajuste = Math.min(
                anchoLienzo * 0.43 / imagenDiseno.naturalWidth,
                altoLienzo * 0.76 / imagenDiseno.naturalHeight
            ) * ajustesDiseno.escala;

            const ancho = imagenDiseno.naturalWidth * ajuste;
            const alto = imagenDiseno.naturalHeight * ajuste;

            // La posición horizontal recorre la circunferencia de la taza.
            const centroX = anchoLienzo / 2
                + ajustesDiseno.horizontal / 360 * anchoLienzo;

            // Aprovechamos el espacio vertical disponible.
            const margenVertical = Math.abs(altoLienzo - alto) / 2;
            const y = (altoLienzo - alto) / 2
                + ajustesDiseno.vertical / 100 * margenVertical;

            // Continuamos la imagen cuando atraviesa la unión trasera.
            for (const vuelta of [-1, 0, 1]) {
                const centroCopia = centroX + vuelta * anchoLienzo;

                contextoDiseno.save();
                contextoDiseno.beginPath();
                contextoDiseno.rect(
                    centroCopia - anchoLienzo / 2,
                    0,
                    anchoLienzo,
                    altoLienzo
                );
                contextoDiseno.clip();

                contextoDiseno.drawImage(
                    imagenDiseno,
                    centroCopia - ancho / 2,
                    y,
                    ancho,
                    alto
                );

                contextoDiseno.restore();
            }
        }

        texturaDiseno.needsUpdate = true;
        solicitarDibujo();
    }

    function establecerPlantillaImpresion(plantilla) {
        if (!(plantilla instanceof HTMLCanvasElement)) {
            throw new Error("La plantilla no es válida.");
        }

        const circunferenciaCm = 26.5;

        const anchoTextura = lienzoDiseno.width;
        const altoTextura = lienzoDiseno.height;

        const anchoZona = anchoTextura
            * PLANTILLA_TAZA_11OZ.anchoCm
            / circunferenciaCm;

        const altoZona = anchoZona
            * PLANTILLA_TAZA_11OZ.altoCm
            / PLANTILLA_TAZA_11OZ.anchoCm;

        const centroX = anchoTextura * 0.25;
        const y = (altoTextura - altoZona) / 2;

        contextoDiseno.fillStyle = "#ffffff";
        contextoDiseno.fillRect(0, 0, anchoTextura, altoTextura);

        for (const vuelta of [-1, 0, 1]) {
            contextoDiseno.drawImage(
                plantilla,
                centroX + vuelta * anchoTextura - anchoZona / 2,
                y,
                anchoZona,
                altoZona
            );
        }

        texturaDiseno.needsUpdate = true;
        solicitarDibujo();
    }

    function restablecerDiseno() {
        ajustesDiseno.escala = 1;
        ajustesDiseno.horizontal = 0;
        ajustesDiseno.vertical = 0;

        pintarDiseno();
    }

    function establecerDiseno(imagen) {
        imagenDiseno = imagen;
        restablecerDiseno();
    }

    function ajustarDiseno(escala, horizontal, vertical) {
        if (![escala, horizontal, vertical].every(Number.isFinite)) return;

        ajustesDiseno.escala = THREE.MathUtils.clamp(escala, 0.5, 3);
        ajustesDiseno.horizontal = THREE.MathUtils.clamp(horizontal, -180, 180);
        ajustesDiseno.vertical = THREE.MathUtils.clamp(vertical, -100, 100);

        pintarDiseno();
    }

    return {
        establecerDiseno,
        ajustarDiseno,
        restablecerDiseno,
        establecerPlantillaImpresion,

        reiniciar() {
            controles.reset();
            solicitarDibujo();
        },

        destruir() {
            activo = false;
            cancelAnimationFrame(frame);
            observador.disconnect();
            controles.dispose();
            cuerpo.geometry.dispose();
            asa.geometry.dispose();
            superficieDiseno.geometry.dispose();
            materialDiseno.dispose();
            texturaDiseno.dispose();
            ceramica.dispose();
            entorno.dispose();
            renderer.dispose();
            renderer.domElement.remove();
        }
    };
}