// Configuración general de BeaGi ModaCircular.

// Las pruebas locales utilizan el backend del computador.
const apiBaseUrlBeagi = ["localhost", "127.0.0.1"].includes(
    window.location.hostname
)
    ? "http://localhost:8080/api"
    : "https://beagi-backend.onrender.com/api";

window.beagiConfig = {
    whatsappNumero: "56945571689",
    direccionPublica: "121 Pje. Los Espinos, San Felipe, Valparaíso, Chile",
    zonaPublica: "San Felipe, Valparaíso, Chile",
    mapsQuery: "121 Pje. Los Espinos, San Felipe, Valparaíso, Chile",
    tiktokUrl: "https://www.tiktok.com/@javieraparraguez_17",
    instagramUrl: "",
    apiBaseUrl: apiBaseUrlBeagi,
    apiProductosUrl: apiBaseUrlBeagi + "/productos"
};