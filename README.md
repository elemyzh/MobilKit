<div align="center">

# MobilKit

**Framework táctil para apps web con HTML, CSS y JavaScript nativo.**

Sin dependencias · Sin compilador · Sin configuración · Pensado para móvil y tablet

![Versión](https://img.shields.io/badge/versi%C3%B3n-1.0.0-3b82f6?style=flat-square)
![Licencia](https://img.shields.io/badge/licencia-MIT-22c55e?style=flat-square)
![Dependencias](https://img.shields.io/badge/dependencias-0-e879f9?style=flat-square)
![CSS min](https://img.shields.io/badge/CSS%20min-60%20KB-38bdf8?style=flat-square)
![JS min](https://img.shields.io/badge/JS%20min-13.5%20KB-f59e0b?style=flat-square)

</div>

Escribe clases como `mk-btn`, `mk-fab` o `mk-tabbar` y tienes una app con aspecto de 2026: **glassmorphism**, **neumorfismo**, 8 temas manuales, 57 iconos SVG embebidos y navegación multipágina con transiciones. Todo con HTML, CSS y JavaScript nativo: copias dos archivos, escribes tu HTML y funciona en el móvil, en el navegador y con `file://`.

## Demo

La demo oficial es **[`demo.html`](demo.html)**: un solo archivo con 6 pantallas que puedes abrir directamente en el móvil o en el escritorio, sin servidor ni instalación.

- **Inicio**: portada, atajos y explicación del multipágina.
- **Botones**: 8 colores × 5 estilos, tamaños, iconos, estados y botones que cambian de página.
- **Páginas**: las 6 transiciones (`slide`, `slideback`, `fade`, `pop`, `flip`, `none`), `data-mk-back` y navegación desde JavaScript.
- **Detalle**: página sin tabbar y con FAB inferior.
- **Tabbar**: ejemplos de tabbar glass, sólida, con badges y de 2 a 5 pestañas.
- **Extras**: paneles, bottom sheet, diálogos, toasts, progreso, temas y una isla de integración.

También incluye [`ejemplo.html`](ejemplo.html), un marcador de servicios ETECSA con enlaces `tel:`.

Para servirla con un servidor estático: `npx serve .` y abre `/demo.html`. Si publicas el repositorio con **GitHub Pages** (Settings → Pages → rama `main`, carpeta `/`), la demo queda disponible en `https://<usuario>.github.io/<repositorio>/demo.html`.

## Inicio rápido

Copia `css/mobilkit.min.css` y `js/mobilkit.min.js` a tu proyecto y pega esto en tu `index.html`:

```html
<!DOCTYPE html>
<html lang="es" data-mk-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#070a14">
  <title>Mi primera app con MobilKit</title>
  <link rel="stylesheet" href="css/mobilkit.min.css">
</head>
<body>

  <section class="mk-page" id="inicio">
    <header class="mk-navbar">
      <div class="mk-navbar-inner">
        <h1 class="mk-navbar-title mk-navbar-title-start">Mi app</h1>
        <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>
      </div>
    </header>

    <main class="mk-content">
      <div class="mk-card mk-card-hero">
        <h2 class="mk-h2">¡Hola, MobilKit!</h2>
        <p class="mk-card-text">Toca el botón y mira el toast.</p>
        <button type="button" class="mk-btn mk-btn-primary mk-mt" data-icon="star" onclick="MobilKit.toast('¡Funciona! 🎉', { type: 'success' })">Probar</button>
      </div>
    </main>
  </section>

  <script src="js/mobilkit.min.js"></script>
</body>
</html>
```

Eso es todo: sin `npm install`, sin build y sin dependencias. Abre el archivo en el móvil o en el navegador.

## ¿Por qué MobilKit?

- **Tema oscuro por defecto** y **7 fondos oscuros de color** + **1 tema claro**, elegidos siempre manualmente. MobilKit **no** detecta el tema del sistema.
- **Glassmorphism** en botones, FAB, navbar, tabbar, tarjetas, paneles, diálogos y toasts, y **neumorfismo** en botones y FAB.
- **Navegación multipágina en un solo HTML** con hash, historial del navegador, 6 transiciones y carga AJAX opcional de páginas.
- **Componentes táctiles**: botones (8 colores × 5 estilos), FAB, navbar, tabbar, tarjetas, listas, chips, badges, formularios completos, colapsables, paneles, bottom sheet, diálogos, toasts y progreso.
- **57 iconos SVG** embebidos en el CSS como máscaras con `currentColor`: funcionan sin conexión y con `file://`.
- **Sin dependencias, pero abierto**: zonas `data-mk-island` para integrar Chart.js, Leaflet, CodeMirror o cualquier librería externa sin conflictos.
- **Ligero**: ~60 KB de CSS y ~13.5 KB de JS minificados, todo incluido.
- **Accesible y táctil**: foco visible, roles y atributos ARIA, controles nativos y respeto por `prefers-reduced-motion`.

## Multipágina en un solo HTML

Cada pantalla es una `<section class="mk-page" id="…">` dentro del mismo documento. MobilKit muestra una cada vez, sincroniza el hash, gestiona el botón Atrás del navegador y aplica la transición elegida:

```html
<section class="mk-page" id="inicio">…</section>
<section class="mk-page" id="detalle" data-mk-transition="pop">…</section>

<a href="#detalle" class="mk-btn mk-btn-primary">Abrir detalle</a>
<a href="#inicio" class="mk-btn mk-btn-glass" data-mk-back>Volver</a>
```

Los enlaces `href="#pagina"` se interceptan solos (también los botones que son enlaces `<a class="mk-btn">`) y la tabbar marca la pestaña activa sin JavaScript extra. Si necesitas HTML en archivos separados, `MobilKit.loadPage('otra.html')` o `data-mk-ajax="true"` insertan la página remota (requiere servidor HTTP). Más detalles en la [guía de uso](docs/USO.md#3-páginas-y-navegación).

## Temas

Se eligen con `data-mk-theme` en `<html>` o desde JavaScript. Por defecto: `dark`.

| Valor | Tipo | Acento | Persistencia |
|---|---|---|---|
| `dark` | Oscuro azulado (por defecto) | `#60a5fa` | Se guarda en `localStorage` (`mk-theme`) |
| `midnight` | Oscuro índigo | `#818cf8` | Se guarda en `localStorage` (`mk-theme`) |
| `aurora` | Oscuro verde azulado | `#2dd4bf` | Se guarda en `localStorage` (`mk-theme`) |
| `sunset` | Oscuro rojizo | `#fb7185` | Se guarda en `localStorage` (`mk-theme`) |
| `ocean` | Oscuro azul océano | `#38bdf8` | Se guarda en `localStorage` (`mk-theme`) |
| `forest` | Oscuro verde bosque | `#4ade80` | Se guarda en `localStorage` (`mk-theme`) |
| `neon` | Oscuro magenta | `#e879f9` | Se guarda en `localStorage` (`mk-theme`) |
| `light` | Claro (único tema claro) | `#4f46e5` | Se guarda en `localStorage` (`mk-theme`) |

- `data-mk-theme="oscuro"` y `data-mk-theme="claro"` son alias de `dark` y `light`.
- El botón `data-mk-theme-toggle` alterna entre el tema claro y el último tema oscuro usado (lo recuerda incluso tras recargar, en `mk-theme-last-dark`); `data-mk-theme-set="ocean"` fija un tema concreto.
- Para fijar el tema del HTML e ignorar `localStorage`: `<html data-mk-theme="aurora" data-mk-persist="false">`.

## Componentes incluidos

| Componente | Clases principales |
|---|---|
| Página y contenido | `mk-page`, `mk-content`, `mk-has-fab` |
| Botones | `mk-btn` + `mk-btn-primary/success/warning/danger/info/violet/rose/neutral` + `mk-btn-glass/neu/soft/outline` + `mk-btn-sm/lg/block/pill/icon` |
| Botón flotante | `mk-fab` + `mk-fab-primary/…/neutral` + `mk-fab-glass/neu` + `mk-fab-extended/sm/lg/bottom-left/top-right/top-left/low/static` |
| Barra superior | `mk-navbar`, `mk-navbar-solid`, `mk-navbar-inner`, `mk-navbar-title`, `mk-navbar-title-start`, `mk-navbar-subtitle` |
| Barra inferior | `mk-tabbar`, `mk-tabbar-solid`, `mk-tab`, `mk-active` |
| Tarjetas | `mk-card`, `mk-card-hero`, `mk-card-link`, `mk-card-title`, `mk-card-text`, `mk-icon-box` |
| Listas | `mk-list`, `mk-list-item`, `mk-list-title`, `mk-list-sub`, `mk-list-chevron`, `mk-list-divider` |
| Chips y badges | `mk-chip`, `mk-chip-accent`, `mk-badge`, `mk-badge-accent/success/neutral` |
| Formularios | `mk-field`, `mk-label`, `mk-help`, `mk-input`, `mk-select`, `mk-textarea`, `mk-switch`, `mk-check`, `mk-radio`, `mk-range`, `mk-range-row` |
| Colapsables | `<details class="mk-collapse">`, `mk-collapse-body` |
| Paneles | `mk-panel`, `mk-panel-right`, `mk-panel-bottom`, `mk-panel-solid`, `mk-panel-title`, `mk-backdrop` |
| Diálogos | `mk-dialog`, `mk-dialog-card`, `mk-dialog-title`, `mk-dialog-text`, `mk-dialog-actions` |
| Toasts | `MobilKit.toast()` |
| Progreso | `mk-progress`, `mk-progress-bar` |
| Utilidades | `mk-row`, `mk-col`, `mk-between`, `mk-grow`, `mk-grid`, `mk-glass`, `mk-muted`, `mk-hidden`, `mk-section`… |

La referencia completa, con ejemplos de cada clase, está en **[docs/USO.md](docs/USO.md)**.

## Sin dependencias, pero abierto

MobilKit no arrastra ninguna librería, pero puedes usar las que quieras. Su CSS está encapsulado bajo el prefijo `mk-`, expone un único global (`MobilKit`) y ofrece dos zonas de escape:

```html
<!-- Dentro de una isla, MobilKit no intercepta clics, formularios ni gestos, y permite seleccionar texto -->
<div data-mk-island>
  <canvas id="miGrafico"></canvas>
</div>

<!-- Conserva pinch-zoom y gestos nativos del navegador en esa zona -->
<div data-mk-island data-mk-gestures="native">...</div>
```

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="js/mobilkit.min.js"></script>
<script>
  MobilKit.ready(function () {
    new Chart(document.getElementById('miGrafico'), { /* ... */ });
  });
</script>
```

- `MobilKit.ready(fn)` ejecuta tu código cuando el framework ya arrancó (o de inmediato si ya estaba listo).
- Los formularios solo se gestionan si tienen `mk-form`, `data-mk-form` o `data-mk-ajax="true"`; el resto se envían de forma nativa.
- Puedes desactivar el ripple globalmente con `<html data-mk-ripple="false">` o por elemento con `data-mk-ripple="false"`.
- Puedes mezclar tu propio CSS sin miedo: las utilidades de MobilKit usan `mk-` y las variables `--mk-*`.

## Estructura del proyecto

```text
MobilKit/
├── demo.html                 Demo oficial: 6 páginas en un solo HTML
├── ejemplo.html              Ejemplo real: marcador ETECSA
├── css/
│   ├── mobilkit.css          Fuente legible y comentada (~72 KB)
│   └── mobilkit.min.css      Versión minificada (~60 KB, iconos incluidos)
├── js/
│   ├── mobilkit.js           Fuente legible y comentada (~29 KB)
│   └── mobilkit.min.js       Versión minificada (~13.5 KB)
├── docs/
│   ├── USO.md                Guía de uso y referencia de clases
│   └── CARACTERISTICAS.md    Funciones, comparativa y migración
├── tests/                    Herramientas de desarrollo (opcionales, no se usan en producción)
│   ├── build.mjs             Minificador (esbuild)
│   ├── test.mjs              31 pruebas de comportamiento (jsdom)
│   ├── integration.mjs       14 pruebas de integración de las demos
│   ├── check-html.mjs        Auditoría estática del HTML de las demos
│   ├── fixture.html          Marcado mínimo para las pruebas de comportamiento
│   ├── package.json          Dependencias solo de desarrollo
│   └── README.md             Cómo ejecutar y ampliar las pruebas
├── .github/                  Plantillas de issues/PR e integración continua
├── CHANGELOG.md              Historial de versiones
├── CONTRIBUTING.md           Cómo contribuir
├── CODE_OF_CONDUCT.md        Código de conducta
├── SECURITY.md               Política de seguridad
├── LICENSE                   Licencia MIT
└── README.md
```

En producción usa los archivos `.min`. Los archivos sin minificar son los mismos, con comentarios y formato legible, e incluyen los iconos SVG como data URI (necesarios para que funcionen sin conexión y con `file://`).

## Documentación

- **[Guía de uso y referencia de clases](docs/USO.md)** — inicio rápido, cada componente, API de JavaScript, eventos, temas, personalización e integración con librerías externas.
- **[Características y comparativa](docs/CARACTERISTICAS.md)** — qué incluye la versión 1.0.0, comparación con jQuery Mobile y tabla de migración desde MobilKit 0.2.1.
- **[Historial de cambios](CHANGELOG.md)** — novedades de cada versión.
- **[Cómo contribuir](CONTRIBUTING.md)** — entorno de desarrollo, guía de estilo y proceso de pull requests.
- **[Código de conducta](CODE_OF_CONDUCT.md)** y **[política de seguridad](SECURITY.md)**.
- **[Pruebas y herramientas](tests/README.md)** — cómo ejecutar y ampliar la suite.

## Desarrollo y pruebas

El framework no necesita instalar nada. Las herramientas de `tests/` (minificado con esbuild y pruebas con jsdom) son opcionales y solo para quien quiera modificarlo. Requieren Node.js 22.22+ (probado con Node 26).

```bash
cd tests
npm install        # solo esbuild y jsdom (desarrollo)
npm test           # 31 pruebas de comportamiento (fuente y .min) + 14 de integración + auditoría HTML
npm run build      # regenera css/mobilkit.min.css y js/mobilkit.min.js
```

La integración continua de GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) ejecuta las pruebas en Node 22, 24 y 26 y comprueba que los archivos `.min` estén sincronizados con las fuentes. Estas dependencias son solo de desarrollo: la app final no carga ni necesita ninguna.

## Compatibilidad

Pensado para móviles y tablets con navegadores modernos (últimas versiones de Chrome, Edge, Firefox y Safari, Android WebView e iOS). Usa `color-mix()` con respaldo previo, `backdrop-filter` con prefijo `-webkit-`, `env(safe-area-inset-*)` y `mask-image`; en navegadores muy antiguos los degradados y el vidrio pierden color pero la app sigue siendo funcional. Requiere JavaScript para la navegación, los paneles, los diálogos y el cambio de tema.

## Contribuir

Las contribuciones son bienvenidas: código, documentación, pruebas, iconos o demos. Lee **[CONTRIBUTING.md](CONTRIBUTING.md)** y respeta el **[Código de conducta](CODE_OF_CONDUCT.md)**. Si encuentras un problema de seguridad, sigue **[SECURITY.md](SECURITY.md)** y no abras un issue público.

## Créditos

- Los 57 iconos integrados están basados en [Material Icons](https://fonts.google.com/icons) de Google, bajo licencia [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0), y se distribuyen como máscaras SVG embebidas en el CSS.
- La idea de un framework táctil multipágina con barras, transiciones y paneles nace de la escuela de [jQuery Mobile](https://jquerymobile.com/), reinterpretada aquí sin dependencias y con la estética de 2026.

## Licencia

[MIT](LICENSE) © 2026 elemyzh. Puedes usar MobilKit en proyectos personales y comerciales.
