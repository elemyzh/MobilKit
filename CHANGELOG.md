# MobilKit · Historial de cambios

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [1.0.0] — 2026-12-29

Reescritura completa del framework: nueva API de clases, nuevos componentes, 8 temas manuales y documentación completa. **No es compatible hacia atrás con el marcado `data-role` de la 0.2.1** (consulta la tabla de migración en [docs/CARACTERISTICAS.md](docs/CARACTERISTICAS.md#migración-de-mobilkit-021-a-100)).

### Añadido

- **Sistema de temas manuales**: 7 temas oscuros y coloridos (`dark`, `midnight`, `aurora`, `sunset`, `ocean`, `forest`, `neon`) + 1 tema claro (`light`). Selección con `data-mk-theme`, alias `oscuro`/`claro`, toggle `data-mk-theme-toggle`, botones `data-mk-theme-set`, API `setTheme`/`toggleTheme`/`getTheme`, persistencia opcional en `localStorage` (`mk-theme` y `mk-theme-last-dark`) y `data-mk-persist="false"`. `meta theme-color` sincronizado.
- **Botones `mk-btn`**: 8 colores (`primary`, `success`, `warning`, `danger`, `info`, `violet`, `rose`, `neutral`) × 5 estilos (sólido, `glass`, `neu`, `soft`, `outline`), tamaños `sm`/`lg`, `block`, `pill`, `icon`, icono con `data-icon` y posición (`data-icon-pos`), estados deshabilitados, foco visible y ripple.
- **FAB `mk-fab`**: 8 colores, estilos sólido/`glass`/`neu`, `extended`, tamaños `sm`/`lg`, posiciones `bottom-left`/`top-right`/`top-left`/`low` y `static`.
- **Navbar** glass (`mk-navbar`), opaca (`mk-navbar-solid`), con título centrado o alineado a la izquierda (`mk-navbar-title-start`) y subtítulo (`mk-navbar-subtitle`).
- **Tabbar** glass (`mk-tabbar`), opaca (`mk-tabbar-solid`), con badges, estado activo automático y modo píldora en pantallas ≥ 640 px.
- **Tarjetas** (`mk-card`, `mk-card-hero`, `mk-card-link`), recuadros de icono (`mk-icon-box` + 7 colores), listas (`mk-list`, `mk-list-item`, títulos, subtítulos, chevron, divisores), **chips** (`mk-chip`, `mk-chip-accent`) y **badges** (`mk-badge` + variantes).
- **Formularios**: `mk-field`, `mk-label`, `mk-help`, `mk-input`, `mk-select`, `mk-textarea`, `mk-switch`, `mk-check`, `mk-radio`, `mk-range` + `mk-range-row` + `<output>`. Envío gestionado con `.mk-form` / `data-mk-form` / `data-mk-ajax="true"`, eventos `mk:formsubmit` (cancelable), `mk:formsuccess` y `mk:formerror`; escape nativo con `data-mk-native="true"`.
- **Colapsables nativos** con `<details class="mk-collapse">` y evento `mk:collapsible`.
- **Paneles** izquierdo, derecho (`mk-panel-right`) y bottom sheet (`mk-panel-bottom`), con backdrop compartido y cierre por toque fuera, botón, `Escape` o API.
- **Diálogos** con tarjeta estructurada (`mk-dialog-card`, `mk-dialog-title`, `mk-dialog-text`, `mk-dialog-actions`) y cierre por overlay, botón, `Escape` o API.
- **Toasts** (`MobilKit.toast(mensaje, { duration, type })`) con tipos `success`, `danger`, `warning`, `info`.
- **Barra de progreso** (`mk-progress`, `mk-progress-bar` con `--mk-progress`).
- **Utilidad `mk-glass`** para aplicar cristal esmerilado a cualquier superficie.
- **57 iconos SVG** (antes 17) embebidos en el CSS como data URI, con `currentColor`; funcionan sin conexión y con `file://`.
- **Integración abierta con librerías externas**: `data-mk-island` (zona aislada de clics, formularios, gestos, ripple y selección restringida) y `data-mk-gestures="native"` (gestos nativos), `MobilKit.ready(fn)`, texto seleccionable en islas y campos.
- **API `MobilKit`**: `version`, `themes`, `showPage`, `go`, `loadPage`, `openPanel`, `closePanel`, `openDialog`, `closeDialog`, `setTheme`, `toggleTheme`, `getTheme`, `toast`, `on`, `off`, `emit`, `ready`, `refresh`.
- **Eventos**: `mk:ready`, `mk:pagechange`, `mk:pageload`, `mk:panelopen`, `mk:panelclose`, `mk:dialogopen`, `mk:dialogclose`, `mk:themechange`, `mk:formsubmit`, `mk:formsuccess`, `mk:formerror`, `mk:collapsible`.
- **Transiciones de página**: `slide`, `slideback`, `fade`, `pop`, `flip`, `none`, por enlace (`data-mk-transition`), por dirección (`data-mk-direction="reverse"`) o por página.
- **Carga AJAX de páginas** con `data-mk-ajax="true"` o `MobilKit.loadPage(url, transición)` y evento `mk:pageload`; si falla, navegación normal.
- **Ripple** en botones, FAB, tabs, items de lista y chips; desactivable global (`data-mk-ripple="false"` en `<html>`) o por elemento; omitido con `prefers-reduced-motion: reduce`.
- **Nuevas demos**: `demo.html` (demo principal multipágina con galería de botones, botones que cambian de página con las 6 transiciones, varias tabbars de ejemplo, capas globales e isla de integración) y `ejemplo.html` (marcador ETECSA).
- **Documentación**: `README.md` (portada y inicio rápido), `docs/USO.md` (guía y referencia de todas las clases, API y eventos), `docs/CARACTERISTICAS.md` (comparativa y migración), este `CHANGELOG.md` y los documentos para la comunidad: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE` y las plantillas de GitHub en `.github/`.
- **Herramientas de desarrollo opcionales** en `tests/`: `build.mjs` (minificado con esbuild), `test.mjs` (31 pruebas de comportamiento con jsdom contra la fuente y contra el `.min` sobre `fixture.html`), `integration.mjs` (14 pruebas de integración de `demo.html` y `ejemplo.html`) y `check-html.mjs` (revisión estática del HTML de las demos). Son las únicas dependencias del repositorio y no se usan en producción. La integración continua de GitHub Actions ejecuta todo en Node 22, 24 y 26.

### Cambiado

- La API pasa de atributos `data-role` a clases `mk-*` y atributos `data-mk-*`.
- Los iconos pasan de un sprite SVG externo (con fragmentos `#id`, problemáticos en Chrome/Android) a máscaras SVG embebidas en el CSS.
- El script de tema ya no tiene modo automático ni `setThemeMode('auto')`: el tema siempre se elige manualmente.
- Los rangos ahora tienen pista degradada, relleno proporcional (`--mk-range-pct`) y `<output>` sincronizado.
- Los paneles usan un backdrop compartido creado por JS y cierran con toque fuera y `Escape`.
- La navbar y la tabbar son glass por defecto, con variantes opacas.
- El bloqueo de gestos y overscroll es más selectivo: respeta islas, `data-mk-gestures="native"`, contenedores desplazables internos y no intercepta la rueda fuera de las zonas de scroll de MobilKit.
- El CSS y el JS se entregan en versión legible y minificada (`.min.css`, `.min.js`).

### Eliminado

- Toda detección del tema del sistema (`prefers-color-scheme` y `matchMedia` para colores).
- Dependencia de un sprite externo de iconos: los 57 iconos van embebidos en el CSS y no hay archivo de iconos aparte.
- El procesamiento de `data-role` (salvo `data-role="toggle-theme"` por compatibilidad con botones antiguos de cambio de tema).
- Los temas con letras de jQuery Mobile (`data-theme="a"…"e"`).

### Corregido

- Los iconos no se veían en Chrome/Android con `file://` al usar `mask-image` con fragmentos `#id` de un SVG externo; ahora son data URI embebidos con `viewBox`, `width`, `height` y `fill="white"` para funcionar por alfa o luminancia.
- El chevron de los colapsables usa su propia máscara embebida (antes dependía de una variable de icono inexistente).
- Las páginas inactivas pasan a `display: none` (además de opacidad y `pointer-events`), evitando que los elementos de páginas ocultas sigan participando en el layout o el foco.
- La utilidad `mk-glass` se define al final del CSS para teñir correctamente tarjetas, diálogos, paneles y toasts.
- Los botones y FAB sin clase de color usan sus valores por defecto (antes el FAB quedaba sin fondo si no se le daba color).

### Notas de actualización

- Si vienes de la 0.2.1, convierte tu marcado con la tabla de migración de [docs/CARACTERISTICAS.md](docs/CARACTERISTICAS.md#migración-de-mobilkit-021-a-100) y sustituye `js/mobilkit.min.js` y `css/mobilkit.min.css` por los de la 1.0.0.
- La clave de `localStorage` (`mk-theme`) se mantiene; si un usuario tenía un tema antiguo con letras, se normalizará a `dark`.
- Se añade la clave `mk-theme-last-dark` para que el botón de alternar recuerde el último tema oscuro aunque se recargue la página con el tema claro activo. Respeta `data-mk-persist="false"` igual que `mk-theme`.

## [0.2.1] — versión anterior

Versión inicial de MobilKit basada en `data-role`, con tema oscuro fijo por defecto, toggle manual persistente, glassmorphism parcial, 17 iconos SVG externos, bloqueo de zoom/overscroll y API `MobilKit.*`. Se conserva como referencia histórica; su marcado no es compatible con la 1.0.0.
