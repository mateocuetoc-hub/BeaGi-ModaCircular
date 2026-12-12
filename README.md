<p align="center">
  <img src="img/preview-beagi.svg" alt="Vista previa de BeaGi ModaCircular" width="780">
</p>

<h1 align="center">BeaGi ModaCircular</h1>

<p align="center">
  Catálogo web responsive y panel administrativo para una tienda de moda circular de San Felipe, Chile.
</p>

<p align="center">
  <a href="https://mateocuetoc-hub.github.io/BeaGi-ModaCircular/"><strong>Ver tienda</strong></a>
  ·
  <a href="https://mateocuetoc-hub.github.io/BeaGi-ModaCircular/admin.html"><strong>Panel administrativo</strong></a>
  ·
  <a href="https://github.com/mateocuetoc-hub/beagi-backend"><strong>Repositorio backend</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111" alt="JavaScript">
  <img src="https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages">
</p>

## Sobre el proyecto

**BeaGi ModaCircular** es el frontend de una plataforma de catálogo y administración creada para una pyme dedicada a la venta de abrigos seleccionados y confecciones propias.

La tienda permite explorar productos, aplicar filtros, guardar favoritos y consultar directamente por WhatsApp. Además, incorpora un panel administrativo protegido para crear, editar y eliminar productos, controlar su stock y subir fotografías reales.

Este repositorio forma parte de una solución full stack:

- El frontend está desarrollado con HTML, CSS y JavaScript puro.
- La información de los abrigos se obtiene desde una API REST.
- El backend está construido con Spring Boot y se encuentra en un repositorio independiente.
- Las imágenes se almacenan mediante el servicio configurado en el backend.
- La tienda pública se despliega con GitHub Pages y la API con Render.

## Funcionalidades

### Tienda pública

- Catálogo dinámico conectado a la API de productos.
- Catálogo local de confecciones y puños removibles hechos por BeaGi.
- Respaldo local de productos si la API no está disponible.
- Buscador por nombre, tipo y descripción.
- Filtros por categoría, talla, precio y disponibilidad.
- Ordenamiento por productos destacados, precio y nombre.
- Resumen de productos disponibles, reservados y vendidos.
- Tarjetas con stock, estado, precio y distintivos de novedad o producto destacado.
- Modal de detalle con galería de varias imágenes.
- Favoritos persistentes mediante `localStorage`.
- Consulta individual o grupal de favoritos por WhatsApp.
- Secciones de novedades, confecciones, lives de TikTok, proceso de compra, preguntas frecuentes y ubicación.
- Navegación y diseño responsive para computador, tablet y celular.
- Metadatos SEO y Open Graph para compartir el sitio.

### Panel administrativo

- Inicio de sesión contra endpoints protegidos del backend.
- Resumen de productos totales, disponibles y sin stock.
- Listado administrativo con imagen, categoría, precio, stock y estado.
- Creación, edición y eliminación de productos.
- Control de disponibilidad, novedad y producto destacado.
- Selección y previsualización de imágenes antes de subirlas.
- Subida de hasta cinco imágenes JPG, PNG o WebP por producto.
- Validación de formato, cantidad y tamaño de los archivos.
- Interfaz preparada para incorporar la administración de categorías y pedidos.

> [!NOTE]
> La ruta del panel es pública, pero las operaciones administrativas están protegidas por la autenticación del backend. Las credenciales y secretos de producción no se almacenan en este repositorio.

## Arquitectura

```mermaid
flowchart TD
    U[Cliente o administrador] --> F[Frontend en GitHub Pages]
    F --> A[API REST Spring Boot en Render]
    A --> D[(PostgreSQL)]
    A --> I[Almacenamiento de imágenes]
    F --> C[WhatsApp y TikTok]
```

## Tecnologías

| Área | Tecnologías |
| --- | --- |
| Interfaz | HTML5, CSS3 y JavaScript ES6+ |
| Integración | Fetch API, REST y JSON |
| Persistencia local | Web Storage (`localStorage`) |
| Backend relacionado | Java, Spring Boot y PostgreSQL |
| Despliegue | GitHub Pages y Render |
| Control de versiones | Git y GitHub |

## Estructura principal

```text
BeaGi-ModaCircular/
├── index.html                 # Tienda y catálogo público
├── admin.html                 # Panel administrativo
├── assets/
│   └── img/confecciones/      # Fotografías de confecciones locales
├── css/
│   ├── style.css              # Estilos de la tienda
│   └── admin.css              # Estilos del panel
├── img/                       # Recursos visuales generales
├── js/
│   ├── config.js              # URLs, contacto y configuración pública
│   ├── productos.js           # Respaldo local del catálogo
│   ├── confecciones.js        # Productos confeccionados por BeaGi
│   ├── script.js              # Lógica de la tienda
│   └── admin.js               # Lógica del panel administrativo
└── README.md
```

## Ejecutar el frontend localmente

### 1. Clonar el repositorio

```bash
git clone https://github.com/mateocuetoc-hub/BeaGi-ModaCircular.git
cd BeaGi-ModaCircular
```

### 2. Iniciar un servidor local

```bash
python3 -m http.server 5500
```

### 3. Abrir el sitio

- Tienda: <http://localhost:5500/>
- Panel: <http://localhost:5500/admin.html>

La configuración actual consume la API desplegada. No es necesario iniciar el backend local para recorrer la tienda publicada.

## Configuración

Los datos públicos y las direcciones de la API se centralizan en `js/config.js`:

```js
window.beagiConfig = {
    whatsappNumero: "NUMERO_EN_FORMATO_INTERNACIONAL",
    direccionPublica: "DIRECCION_PUBLICA",
    zonaPublica: "CIUDAD_Y_REGION",
    mapsQuery: "CONSULTA_PARA_GOOGLE_MAPS",
    tiktokUrl: "URL_DE_TIKTOK",
    instagramUrl: "URL_DE_INSTAGRAM",
    apiBaseUrl: "https://api.ejemplo.com/api",
    apiProductosUrl: "https://api.ejemplo.com/api/productos"
};
```

Para probar toda la aplicación con el backend local, cambia temporalmente las dos URLs de la API:

```js
apiBaseUrl: "http://localhost:8080/api",
apiProductosUrl: "http://localhost:8080/api/productos"
```

Antes de hacer un commit, recuerda devolverlas a las direcciones de producción.

## Validaciones rápidas

Antes de subir cambios se puede comprobar la sintaxis de los archivos principales:

```bash
node --check js/config.js
node --check js/script.js
node --check js/admin.js
git diff --check
```

## Despliegue

El frontend se publica mediante **GitHub Pages** desde la rama `main`.

Flujo habitual:

```bash
git status
git add README.md
git commit -m "Actualiza documentacion del frontend"
git push origin main
```

Después del `push`, GitHub Pages actualiza la versión pública. Los cambios que afecten endpoints o modelos también deben coordinarse con el repositorio del backend.

## Estado actual

El flujo principal de publicación ya está operativo:

- [x] Catálogo público conectado a la API.
- [x] Filtros, favoritos y consultas por WhatsApp.
- [x] Diseño responsive para computador y dispositivos móviles.
- [x] Panel administrativo protegido.
- [x] CRUD de productos.
- [x] Carga de múltiples imágenes por producto.
- [x] Despliegue del frontend y del backend.
- [ ] Gestión de imágenes existentes al editar un producto.
- [ ] Administración completa de categorías.
- [ ] Administración completa de pedidos.
- [ ] Pruebas automatizadas del frontend.

## Repositorios relacionados

- **Frontend:** [mateocuetoc-hub/BeaGi-ModaCircular](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular)
- **Backend:** [mateocuetoc-hub/beagi-backend](https://github.com/mateocuetoc-hub/beagi-backend)

## Autor

Desarrollado por [Mateo Cueto](https://github.com/mateocuetoc-hub), estudiante de Ingeniería en Informática, como solución web para una pyme y proyecto de portafolio.

# BeaGi — revisión del README del frontend

Revisión del 10 de diciembre de 2026 sobre [`main` en el commit `fab1468`](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/commit/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d). La guía sigue el orden de [`README.md`](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/README.md) para que puedas aplicar un cambio a la vez en VS Code.

## Qué actualizar primero

Prioridad | Sección del README | Hallazgo

Alta | Ejecutar localmente y Configuración | El código ya selecciona el backend por hostname. El README todavía dice que `localhost` usa Render y pide cambiar dos URLs.

Alta | Sobre el proyecto y Funcionalidades | Falta el flujo completo de tazas, desde consultar diseños hasta recibir y revisar una solicitud en el panel.

Alta | Panel y Estado actual | La edición de productos ya muestra, añade y elimina imágenes. El límite del frontend es de cinco archivos nuevos por selección acumulada, de hasta 8 MB cada uno.

Media | Tecnologías, Arquitectura y Estructura | La tienda carga `style-v2.css` y dos hojas de tazas. El visor usa Three.js y WebGL. Faltan los archivos nuevos y los contratos de la API.

Media | Validaciones y Estado actual | Hay un informe de pruebas visuales con capturas. La rama carece de una suite automatizada ejecutable y se debe distinguir de la revisión histórica.

## 1. Actualizar «Sobre el proyecto»

Reemplaza los dos párrafos que abren la sección. Conserva los enlaces a la tienda, al panel y al backend.

```md
**BeaGi ModaCircular** es la tienda web de una pyme de San Felipe, Chile. Reúne un catálogo de abrigos de segunda mano, confecciones propias y tazas personalizadas.

Desde la tienda se pueden consultar productos por WhatsApp y enviar una solicitud de taza con una imagen y sus ajustes. El panel administrativo permite gestionar productos y sus imágenes, publicar diseños de tazas y revisar las solicitudes recibidas.
```

## 2. Completar «Funcionalidades»

**Tienda pública.** Reemplaza la línea «Buscador por nombre, tipo y descripción» por el primer punto. Agrega los demás puntos, ajustando el texto del respaldo y de disponibilidad donde ya se mencionen.

```md
- El buscador de Abrigos filtra por nombre, tipo y estado. La búsqueda general consulta abrigos y confecciones por nombre, tipo y descripción.
- Los abrigos se cargan desde la API. Si la consulta falla o devuelve un formato inesperado, se usa el respaldo de `js/productos.js`. Las confecciones se mantienen en `js/confecciones.js`.
- La disponibilidad de los abrigos de la API depende del stock y del indicador de disponibilidad. El catálogo de respaldo también incluye artículos reservados.
- Los diseños de tazas se cargan al abrir su sección. Se pueden buscar, actualizar, probar en la taza o consultar por WhatsApp.
- El personalizador acepta una foto JPG, PNG o WebP de hasta 8 MB o un diseño del catálogo. Permite ajustar tamaño y posición, girar y acercar la taza en 3D y restablecer la vista. Si el visor 3D no se puede iniciar, los ajustes siguen disponibles en 2D.
- La solicitud de taza envía nombre, teléfono, observaciones opcionales, imagen original y ajustes. Cuando la API devuelve un número de solicitud, la tienda ofrece continuar por WhatsApp para coordinar el pedido.
- La sección de polerones de cuarto medio muestra una propuesta referencial. Las opciones, los precios y el configurador siguen pendientes.
```

En la lista de funcionalidades puedes conservar los filtros, el ordenamiento, la galería, los favoritos, las novedades y las secciones informativas que ya están documentados. La sección de confecciones incluye un filtro de portalabiales, pero los nueve registros actuales corresponden a puños removibles. La fecha del próximo live sigue por definir. El contador se activa al configurar `liveConfig.fechaObjetivo` en `js/script.js`. La vista 3D es orientativa. La tienda coordina compras y entregas por WhatsApp. [Catálogo y respaldo](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.js#L147-L217) · [Buscador de abrigos](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.js#L653-L709) · [Búsqueda general](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.js#L2213-L2269) · [Live](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.js#L1325-L1367) · [Polerones](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L994-L1085).

**Panel administrativo.** Reemplaza las líneas sobre autenticación y carga de imágenes. Agrega los módulos de tazas. Conserva la descripción del resumen, el listado y el CRUD de productos.

```md
- El inicio de sesión usa autenticación HTTP Basic. El navegador valida las credenciales con `GET /api/pedidos` y conserva la autorización en memoria durante la sesión del panel.
- Al crear o editar un producto, se pueden previsualizar fotos nuevas y subir hasta cinco archivos en una tanda. Se admiten JPG, PNG y WebP de hasta 8 MB por archivo.
- Al editar un producto, se pueden ver las imágenes guardadas, añadir nuevas o eliminar imágenes existentes. La eliminación se envía a la API al confirmarla.
- La sección Diseños de tazas permite listar y publicar diseños con nombre, descripción opcional y una imagen de hasta 8 MB.
- La sección Solicitudes de tazas permite listar solicitudes recientes, buscarlas por número, consultar los datos y ajustes recibidos y descargar la imagen original. Para la plantilla `TAZA_11OZ_V1`, el panel intenta reconstruir la vista 3D con los ajustes guardados.
- El formulario de productos consulta las categorías disponibles. La administración de categorías y la gestión de pedidos generales se muestran como secciones pendientes.
```

El límite de cinco lo aplica el navegador a los **archivos nuevos**. El máximo total de imágenes guardadas depende de la API. La carga de fotos es una petición aparte del guardado del producto. En tazas, el panel actual publica diseños y consulta solicitudes. Sus pantallas carecen de controles para editar o eliminar diseños y cambiar el estado de las solicitudes. [Inicio de sesión](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin.js#L1179-L1227) · [Guardado y carga](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin.js#L1023-L1089) · [Gestión de imágenes](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin.js#L1251-L1405) · [Panel de diseños](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin-tazas.js#L230-L303) · [Panel de solicitudes](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin-solicitudes-tazas.js#L110-L219).

## 3. Actualizar «Arquitectura» y «Tecnologías»

Conserva el diagrama general. Añade estas filas a la tabla e indica que WhatsApp se usa para coordinar ventas y tazas, TikTok para los lives y Google Maps para mostrar la ubicación.

```md
| 3D y vista alternativa | Three.js 0.180.0 y WebGL. Vista alternativa en Canvas/SVG |
| Dependencias del navegador | Módulos ES con un mapa de importaciones. Three.js se carga desde jsDelivr |
| Integración | Fetch API, JSON para datos y `multipart/form-data` para subir imágenes |
| Imágenes | La API entrega las URLs. La tienda optimiza las miniaturas de las URLs compatibles de Cloudinary |
```

El sitio fuente es estático y carece de un manifiesto npm. Three.js es una dependencia del navegador. El visor construye la geometría de la taza y aplica la imagen como textura. El servicio que almacena cada tipo de archivo se verifica en el backend. [Importaciones](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L35-L45) · [Visor 3D](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/visor-taza-3d.js#L1-L163) · [Miniaturas](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.js#L401-L405).

## 4. Reemplazar «Estructura principal»

```md
| Archivo o carpeta | Qué contiene |
| --- | --- |
| `index.html` y `admin.html` | Entradas de la tienda y del panel |
| `css/style-v2.css` | Estilos activos de la tienda |
| `css/tazas.css` y `css/personalizador-tazas.css` | Estilos del catálogo y personalizador de tazas |
| `css/admin.css` | Estilos del panel y sus módulos |
| `js/config.js`, `js/productos.js` y `js/confecciones.js` | Configuración pública, respaldo de abrigos y datos de confecciones |
| `js/script.js` y `js/admin.js` | Lógica principal de la tienda y del panel |
| `js/tazas.js` y `js/solicitudes-tazas.js` | Catálogo de tazas y envío público de solicitudes |
| `js/personalizador-tazas.js`, `js/mockup-taza.js`, `js/integracion-tazas-3d.js` y `js/visor-taza-3d.js` | Ajustes, vista 2D, carga del visor y renderizado 3D |
| `js/admin-tazas.js` y `js/admin-solicitudes-tazas.js` | Publicación de diseños y consulta de solicitudes |
| `assets/img/` e `img/` | Fotografías locales, portada de tazas, favicon y vista previa del README |
| `sitemap.xml` y archivo de verificación de Google | Recursos de indexación y verificación |
| `prueba-taza-3d.html` | Demostración independiente del visor 3D |
| `revision-ui/` | Informe, capturas y resultados de una revisión visual anterior |
```

`css/style.css` y `js/script.backup.js` son archivos anteriores que las entradas actuales no cargan. El respaldo de JavaScript tiene un error de sintaxis en la línea 567. Mantén los ejemplos de validación enfocados en los scripts activos si ese archivo sigue en el repositorio. [Estilos de la tienda](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L35-L45) · [Scripts activos](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L1222-L1231) · [Scripts del panel](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/admin.html#L678-L681) · [Respaldo antiguo](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/script.backup.js#L557-L571).

## 5. Corregir «Ejecutar localmente» y «Configuración»

En «Ejecutar localmente», indica que se inicia un servidor HTTP estático en la raíz de la copia del proyecto. Conserva los enlaces locales de la tienda y el panel. Elimina el párrafo que dice que la copia local usa la API desplegada y reemplaza el ejemplo que pide cambiar las URLs a mano.

```md
`js/config.js` elige la URL base según el hostname desde el que se abre el frontend:

| Host del frontend | Base de la API |
| --- | --- |
| `localhost` o `127.0.0.1` | `http://localhost:8080/api` |
| GitHub Pages y cualquier otro hostname | `https://beagi-backend.onrender.com/api` |

`apiProductosUrl` se obtiene añadiendo `/productos` a la base. Para verificar el flujo local completo, el backend debe estar disponible en el puerto 8080 y permitir mediante CORS el origen desde el que se sirve el frontend. Para el panel, CORS también debe admitir el encabezado `Authorization`.

Si el backend local está detenido, el catálogo de abrigos puede mostrar el respaldo. El catálogo de tazas, el envío de solicitudes y las operaciones administrativas requieren la API.
```

Abrir la web desde otro dispositivo usando la IP del PC selecciona Render con la lógica actual. Si actualizas contacto o redes, varios enlaces visibles de WhatsApp, el mapa y el perfil incrustado de TikTok están escritos directamente en `index.html`. Evita prometer que editar `config.js` actualiza todos esos enlaces. [Selector de API](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/config.js#L1-L19) · [TikTok](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L328-L368) · [Mapa y contacto](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/index.html#L916-L992).

## 6. Agregar una tabla de integración con la API

Puedes agregarla al final de «Configuración». Las rutas se extraen de las llamadas del frontend. Sirven para mantener sincronizada la documentación de los dos repositorios.

```md
| Método y ruta | Uso desde el frontend |
| --- | --- |
| `GET /api/productos` | Catálogo de abrigos y listado de productos del panel |
| `GET /api/categorias` | Categorías del formulario de productos |
| `POST /api/productos`, `PUT /api/productos/{id}`, `DELETE /api/productos/{id}` | Crear, actualizar y eliminar productos con autorización |
| `POST /api/productos/{id}/imagenes/archivos` y `DELETE /api/productos/{id}/imagenes/{imagenId}` | Cargar imágenes como archivos y eliminar una imagen guardada con autorización |
| `GET /api/pedidos` | Comprobar las credenciales del panel |
| `GET /api/disenos-tazas` y `POST /api/disenos-tazas` | Consultar el catálogo público y publicar diseños con autorización |
| `POST /api/solicitudes-tazas` | Enviar imagen y ajustes de una taza y recibir su número de solicitud |
| `GET /api/solicitudes-tazas`, `GET /api/solicitudes-tazas/{id}` y `GET /api/solicitudes-tazas/{id}/imagen` | Listar solicitudes, ver su detalle y recuperar la imagen original con autorización |
```

[Productos y login](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin.js) · [Catálogo de tazas](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/tazas.js) · [Publicación](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin-tazas.js) · [Envío](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/solicitudes-tazas.js) · [Consulta administrativa](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/js/admin-solicitudes-tazas.js).

## 7. Actualizar «Validaciones rápidas», «Despliegue» y «Estado actual»

**Validaciones.** Conserva los chequeos de sintaxis e incorpora los scripts activos de tazas. Añade una lista de pruebas manuales y enlaza el informe visual histórico. El README secundario menciona la ruta personal del equipo de quien lo redactó. Si decides actualizarlo después, puede referirse a la raíz de cualquier copia local. [Informe visual](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/blob/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d/revision-ui/README.md#L16-L65).

```md
- Revisar el catálogo real y el respaldo de abrigos con la API desconectada.
- Probar navegación, filtros, galería y favoritos en escritorio y móvil.
- Probar el personalizador de tazas con una foto propia y un diseño del catálogo. Comprobar el mensaje de confirmación y el enlace a WhatsApp.
- Con una cuenta de prueba, revisar el login, la edición de imágenes de productos y la consulta o descarga de una solicitud de taza.
- Consultar [el informe de revisión visual](revision-ui/README.md) para ver capturas y resultados históricos.
```

**Despliegue.** Conserva GitHub Pages desde `main` y los vínculos públicos. Puedes reemplazar la receta de commit y push por una explicación del flujo de publicación y un enlace a Actions. GitHub registró el despliegue exitoso del commit revisado el 29 de noviembre de 2026. Puedes describir Render como la URL configurada de la API. [Ejecución de GitHub Actions](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/actions/runs/46291994177).

**Estado actual.** Marca como implementada la gestión de imágenes ya guardadas y agrega las funciones que quedaron fuera del listado original. Mantén los pendientes que sí se ven en la rama.

```md
- [x] Catálogo de abrigos desde la API con respaldo, catálogo local de confecciones y consultas por WhatsApp.
- [x] CRUD de productos con stock, carga y eliminación de imágenes.
- [x] Catálogo de diseños de tazas y personalizador 3D con alternativa 2D.
- [x] Envío de solicitudes, confirmación con número y continuación por WhatsApp.
- [x] Publicación de diseños y consulta de solicitudes en el panel.
- [ ] Configurador de polerones de cuarto medio.
- [ ] Administración de categorías y gestión de pedidos generales.
- [ ] Suite automatizada del frontend.
```

## Alcance de la revisión

- Revisé los 31 archivos de texto de `main` y el inventario de recursos binarios. Los 13 JavaScript activos y el módulo en línea de la demo pasaron la revisión de sintaxis. Detecté el error del respaldo antiguo, que está fuera de las entradas activas.
- Con respuestas simuladas verifiqué la selección de URL por hostname, el orden de imágenes, el mapeo de disponibilidad, la lectura de favoritos y el respaldo de 35 abrigos. La lista de confecciones contiene nueve puños removibles. Son registros de la rama revisada y no un inventario comercial actual.
- El entorno de revisión no pudo iniciar Chromium. Quedan por comprobar en navegador la rotación 3D y los flujos de tazas y del panel de punta a punta. También quedan pendientes la disponibilidad actual de Pages y Render, CORS y las respuestas reales de la API. La comprobación de despliegue corresponde al historial de GitHub. [Árbol revisado](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/tree/fab1468e97b34a077ad98c6c38ea8ad0f8bc4f6d) · [Historial de publicación](https://github.com/mateocuetoc-hub/BeaGi-ModaCircular/actions/runs/46291994177).
