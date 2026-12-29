# MobilKit · Características

**Versión 1.0.0** · Framework táctil para apps web con HTML, CSS y JavaScript nativo. Sin dependencias, sin build y sin tema automático del sistema. Toda la API pública se basa en clases `mk-*` y atributos `data-mk-*`.

## Resumen de la versión 1.0.0

| | |
|---|---|
| Versión | 1.0.0 |
| Dependencias | 0 (ni jQuery, ni frameworks, ni fuentes externas) |
| CSS | `css/mobilkit.css` (~72 KB) · `css/mobilkit.min.css` (~60 KB, incluye 57 iconos SVG embebidos) |
| JS | `js/mobilkit.js` (~29 KB) · `js/mobilkit.min.js` (~13.5 KB) |
| Iconos | 57 SVG como máscaras CSS con `currentColor` (data URI, funcionan offline y con `file://`) |
| Temas | 8 manuales: 7 oscuros (`dark`, `midnight`, `aurora`, `sunset`, `ocean`, `forest`, `neon`) + 1 claro (`light`) |
| API | Clases `mk-*`, atributos `data-mk-*`, objeto global `MobilKit` y eventos `mk:*` |
| Pruebas | `tests/`: 31 pruebas de comportamiento con jsdom (contra la fuente y contra el `.min`), 14 de integración y comprobación estática del HTML de las demos. `esbuild` y `jsdom` son `devDependencies` opcionales; la app no las necesita. |
| Licencia | MIT |

## Componentes

### Navegación y estructura
- **Páginas** (`.mk-page` + `.mk-content`): multipágina en un solo HTML, scroll interno por página, safe areas (`env(safe-area-inset-*)`), páginas sin navbar con padding superior automático.
- **Transiciones** entre páginas: `slide`, `slideback`, `fade`, `pop`, `flip` y `none`, elegibles por enlace (`data-mk-transition`), por dirección (`data-mk-direction="reverse"`) o por página.
- **Historial**: `pushState`/`replaceState`/`popstate`, botón Atrás físico o del navegador, `data-mk-back`, deep links (`#pagina`), `scrollRestoration = 'manual'`.
- **Carga AJAX** de páginas remotas (`data-mk-ajax="true"` en enlaces o `MobilKit.loadPage(url, transición)`), con inserción de la página, inicialización y evento `mk:pageload`.
- **Navbar glass** (`.mk-navbar`), opaca (`.mk-navbar-solid`), con rejilla de 3 zonas, título centrado o alineado a la izquierda (`.mk-navbar-title-start`) y subtítulo.
- **Tabbar glass** (`.mk-tabbar`), opaca (`.mk-tabbar-solid`), tabs con icono y texto, badge integrado, resaltado automático del tab activo y versión flotante en píldora para tablets (≥ 640 px).
- **Paneles**: lateral izquierdo, lateral derecho (`.mk-panel-right`) y bottom sheet (`.mk-panel-bottom`), con backdrop compartido, cierre por toque fuera, botón, `Escape` o API.
- **Diálogos** modales (`.mk-dialog` + `.mk-dialog-card`), cierre por overlay, botón, `Escape` o API.
- **Colapsables** con `<details class="mk-collapse">` nativo (sin JS obligatorio), chevron animado y evento `mk:collapsible`.

### Botones y acciones
- **Botones** (`.mk-btn`) para `<button>`, `<a>` y `<input>`:
  - 8 colores: `primary`, `success`, `warning`, `danger`, `info`, `violet`, `rose`, `neutral`.
  - 5 estilos combinables con cualquier color: sólido (por defecto), `glass` (glassmorphism), `neu` (neumorfismo), `soft` (tonal) y `outline`.
  - Tamaños y formas: `sm`, `lg`, `block`, `pill`, `icon`.
  - Icono integrado con `data-icon` y posición `data-icon-pos="left|right|top|bottom"`.
  - Estados deshabilitados (`disabled`, `.mk-disabled`, `aria-disabled="true"`), foco visible y ripple al pulsar.
- **FAB** (`.mk-fab`): flotante abajo a la derecha por encima de la tabbar, 8 colores (`mk-fab-primary`…), estilos sólido, `glass` y `neu`, extendido con texto (`.mk-fab-extended`), tamaños `sm`/`lg`, posiciones (`bottom-left`, `top-right`, `top-left`, `low`) y `static` para demos.
- **Chips** (`.mk-chip`, `.mk-chip-accent`, `.mk-active`) y **badges** (`.mk-badge` + acento, éxito y neutro).

### Contenido y datos
- **Tarjetas** (`.mk-card`): sólidas, destacadas (`.mk-card-hero`), enlazadas (`.mk-card-link`), de cristal (`.mk-glass`), con recuadros de icono (`.mk-icon-box` + 7 colores).
- **Listas** (`.mk-list`, `.mk-list-item`, títulos, subtítulos, chevron, divisores, badges y controles integrados).
- **Formularios**: `mk-field`, `mk-label`, `mk-help`, `mk-input`, `mk-select`, `mk-textarea`, `mk-switch`, `mk-check`, `mk-radio`, `mk-range` + `mk-range-row` + `<output>`.
- **Envío de formularios**: `.mk-form` / `data-mk-form` / `data-mk-ajax="true"`; evento cancelable `mk:formsubmit`; envío AJAX con `fetch` y eventos `mk:formsuccess` / `mk:formerror`; escape nativo con `data-mk-native="true"`.
- **Progreso** (`.mk-progress` + `.mk-progress-bar` con `--mk-progress`).
- **Toasts** (`MobilKit.toast(mensaje, { duration, type })`) con tipos `success`, `danger`, `warning`, `info`.
- **Tipografía y utilidades**: `mk-h1`–`mk-h3`, `mk-small`, `mk-muted`, `mk-center`, `mk-mono`, `mk-gradient-text`, `mk-section`, `mk-row`, `mk-col`, `mk-grid`, `mk-between`, `mk-center-row`, `mk-grow`, `mk-nowrap`, `mk-mt`, `mk-mb`, `mk-mt-sm`, `mk-mb-sm`, `mk-dot`, `mk-hidden`, `mk-glass`.

### Temas y apariencia
- **7 fondos oscuros y coloridos** + **1 tema claro**, con luces de fondo (malla de gradientes radiales), superficies, bordes, sombras, cristal, neumorfismo y acento propios de cada tema.
- **Selección 100 % manual**: `data-mk-theme` en `<html>`, `data-mk-theme-toggle`, `data-mk-theme-set="tema"` o `MobilKit.setTheme()` / `toggleTheme()`. Sin `prefers-color-scheme` ni `matchMedia` para colores.
- **Alias en español**: `oscuro` → `dark`, `claro` → `light`.
- **Persistencia opcional** en `localStorage` (claves `mk-theme` y `mk-theme-last-dark`), desactivable con `<html data-mk-persist="false">`.
- **Toggle claro/oscuro** que recuerda el último tema oscuro usado.
- **`meta theme-color`** sincronizado con el tema activo.
- **Tokens CSS** (`--mk-*`) para retocar cualquier tema o crear colores de botón/FAB propios.

### JavaScript
- **API global `MobilKit`**: `version`, `themes`, `showPage`, `go`, `loadPage`, `openPanel`, `closePanel`, `openDialog`, `closeDialog`, `setTheme`, `toggleTheme`, `getTheme`, `toast`, `on`, `off`, `emit`, `ready`, `refresh`.
- **Eventos**: `mk:ready`, `mk:pagechange`, `mk:pageload`, `mk:panelopen`, `mk:panelclose`, `mk:dialogopen`, `mk:dialogclose`, `mk:themechange`, `mk:formsubmit`, `mk:formsuccess`, `mk:formerror`, `mk:collapsible`.
- **MutationObserver**: registro automático de `.mk-page` y `.mk-range` añadidos dinámicamente.
- **Ripple** en botones, FAB, tabs, items de lista y chips; desactivable global (`data-mk-ripple="false"` en `<html>`) o por elemento; omitido con `prefers-reduced-motion: reduce`.
- **Comportamiento tipo app**: bloqueo de pinch-zoom y gestos de Safari iOS (con zonas de escape), bloqueo de overscroll con `overscroll-behavior`, `body` fijo, guardián de rueda del ratón en los bordes del scroll, `touch-action: manipulation` (sin bloquear el doble toque por JS), `-webkit-tap-highlight-color: transparent` y selección de texto desactivada salvo en contenido, campos e islas.
- **Sin dependencias, pero abierto**: `data-mk-island` aísla zonas para librerías externas (sin interceptar clics, formularios, gestos ni ripple; texto seleccionable) y `data-mk-gestures="native"` conserva los gestos nativos en la zona o en toda la app. Un solo global (`window.MobilKit`), CSS con prefijo `mk-` y variables `--mk-*`.

## Novedades de la versión 1.0.0

Esta versión es una reescritura completa respecto a la 0.2.1:

- **API basada en clases** (`mk-btn`, `mk-fab`, `mk-navbar`, `mk-tabbar`, `mk-card`, `mk-list`, `mk-panel`, `mk-dialog`…) en lugar de `data-role`. El marcado antiguo con `data-role` ya no se procesa (salvo `data-role="toggle-theme"`, que se mantiene por compatibilidad).
- **Sistema de botones rediseñado**: 8 colores × 5 estilos (sólido, glass, neu, soft, outline), tamaños, píldora, icono, bloque y posiciones de icono.
- **FAB nuevo** con colores, estilos glass y neu, extendido, tamaños y posiciones.
- **8 temas manuales** (7 oscuros de color + 1 claro) con alias en español y persistencia desactivable. Se eliminó por completo cualquier detección del tema del sistema.
- **57 iconos SVG** (antes 17), embebidos en el CSS como data URI: funcionan sin conexión y con `file://` (el sprite externo con fragmentos `#id` fallaba en Chrome/Android).
- **Nuevos componentes**: chips, badges, tarjetas enlazadas, recuadros de icono, toasts, barra de progreso, bottom sheet, paneles a derecha, diálogo con estructura semántica (`mk-dialog-card`, título, texto, acciones), navbar con subtítulo y título alineado a la izquierda, tabbar con badge y versión píldora en tablets, colapsables nativos `<details>`.
- **Formularios** con interruptores, checkbox/radio personalizados, rangos con relleno degradado y `<output>`, y envío gestionado con eventos y AJAX.
- **JavaScript moderno**: `MutationObserver`, `history.pushState`/`popstate`, `fetch`, `FormData`, `CustomEvent`, ripple, `MobilKit.ready`, `MobilKit.refresh`, zonas de integración para librerías externas.
- **Nueva imagen visual**: fondos oscuros con luces de color, glassmorphism coherente, neumorfismo en botones y FAB, tipografía del sistema, animaciones de resorte y soporte de `prefers-reduced-motion`.
- **Documentación completa**: README, esta ficha, guía de uso y referencia de clases (`docs/USO.md`) y CHANGELOG.

## Rescatado de jQuery Mobile (y de la 0.2.1)

- Multipágina con navegación por hash e historial.
- Transiciones entre páginas (`slide`, `slideback`, `fade`, `pop`, `flip`, `none`).
- Carga de páginas por AJAX (mejorada con `fetch` y `loadPage`).
- Botones con icono y posición de icono, tamaños y redondeo.
- Listas con divisores y chevron.
- Colapsables (ahora `<details>` nativo), paneles laterales, diálogos modales.
- Formularios completos con `<output>` en los rangos.
- Eventos propios con prefijo `mk:` y objeto global `MobilKit`.
- Bloqueo de zoom por doble toque, pinch y overscroll (mejorado con zonas de escape).

## Comparativa

| Característica | jQuery Mobile | MobilKit 0.2.1 | MobilKit 1.0.0 |
|---|:---:|:---:|:---:|
| Dependencias | jQuery + CSS + tema | 0 | 0 |
| API | `data-role` | `data-role` | Clases `mk-*` + `data-mk-*` |
| Temas | Muestras con letras (a–e) | Oscuro + claro | 7 oscuros de color + 1 claro |
| Detección del tema del sistema | — | No | No (selección manual) |
| Persistencia de tema | — | Sí (toggle) | Sí (opcional con `data-mk-persist="false"`) |
| Glassmorphism | No | Parcial (navbar/footer/botones) | Completo: botones, FAB, navbar, tabbar, tarjetas, paneles, diálogos, toasts |
| Neumorfismo | No | No | Botones y FAB |
| Iconos | Sprite PNG/SVG | 17 SVG externos | 57 SVG embebidos en CSS (`currentColor`) |
| Botones por color/estilo | Temas a–e | 5 temas + glass | 8 colores × 5 estilos + tamaños + bloque + píldora |
| FAB | No | No | Sí (colores, glass, neu, extendido, posiciones) |
| Navbar / tabbar | Sí / footer | Glass | Glass u opaca, con subtítulo, badges y modo píldora en tablets |
| Paneles | Izquierdo/derecho | Izquierdo | Izquierdo, derecho y bottom sheet |
| Diálogos | Página con `data-rel="dialog"` | Sí | Overlay propio con tarjeta glass opcional |
| Toasts / progreso / chips / badges | No | No | Sí |
| Colapsables | JS de jQuery Mobile | JS | `<details>` nativo, sin JS obligatorio |
| Carga AJAX de páginas | Sí | Sí | Sí (`fetch`, `loadPage`, `mk:pageload`) |
| Historial y deep links | Sí | Sí | Sí (`pushState`/`popstate`) |
| Ripple | No | No | Sí (desactivable) |
| Integración con librerías externas | Conflictiva | Estándar | Zonas `data-mk-island` y gestos nativos opcionales |
| Peso aproximado (min) | ~200 KB+ | ~10 KB JS | ~60 KB CSS (incluye 57 iconos) + ~13.5 KB JS |
| Documentación | Extensa | Básica | README + guía de uso + características + changelog |

## Migración de MobilKit 0.2.1 a 1.0.0

La 1.0.0 no mantiene el marcado `data-role`. Esta tabla ayuda a convertir una página antigua:

| Antes (0.2.1) | Ahora (1.0.0) |
|---|---|
| `<section data-role="page" id="home">` | `<section class="mk-page" id="home">` |
| `<div data-role="content">` | `<main class="mk-content">` |
| `<header data-role="navbar" data-glass="true">` | `<header class="mk-navbar">` (opaca: `mk-navbar-solid`) |
| `data-role="navbar"` con `data-glass="false"` | `mk-navbar mk-navbar-solid` |
| `<footer data-role="footer">` | `<nav class="mk-tabbar">` o `<footer class="mk-tabbar mk-tabbar-solid">` |
| `data-role="tabbar"` + `data-role="tab"` | `mk-tabbar` + `mk-tab` (enlaces `href="#pagina"`) |
| `data-role="button"` | `class="mk-btn"` |
| `data-theme="primary\|success\|warning\|danger"` en botón | `mk-btn-primary`, `mk-btn-success`, `mk-btn-warning`, `mk-btn-danger` |
| `data-theme="glass"` | Añadir `mk-btn-glass` (o `mk-glass` en superficies) |
| `data-round="true"` | `mk-btn-pill` |
| `data-size="mini\|large"` | `mk-btn-sm` / `mk-btn-lg` |
| `data-icon="star"` y `data-iconpos="right"` | Igual `data-icon="star"` y `data-icon-pos="right"` (también `top`, `bottom`; por defecto izquierda) |
| `data-role="listview" data-inset="true"` | `<ul class="mk-list">` |
| `<li data-role="list-divider">` | `<li class="mk-list-divider">` |
| `data-role="listview"` + `data-role="list-divider"` en filas | `mk-list`, `mk-list-item`, `mk-list-title`, `mk-list-sub`, `mk-list-divider` |
| `data-role="collapsible"` (+ `data-collapsed`) | `<details class="mk-collapse" open?>` + `<summary>` + `.mk-collapse-body` |
| `data-role="collapsible-set"` | Varios `<details class="mk-collapse">` dentro de un `.mk-col` |
| `data-role="panel"` (+ `data-display`) | `<aside class="mk-panel">` (derecha: `mk-panel-right`, abajo: `mk-panel-bottom`) |
| `<a data-rel="panel" href="#menu">` | `<button data-mk-panel="#menu">` o cualquier elemento con `data-mk-panel="#menu"` |
| `data-role="dialog"` / `<a data-rel="dialog">` | `<div class="mk-dialog" id="dlg">` + `<div class="mk-dialog-card">`; abrir con `data-mk-dialog="#dlg"` |
| `data-role="fieldcontain"` | `<div class="mk-field">` |
| `<input type="text">` | Añadir `class="mk-input"` |
| `<select>` | Añadir `class="mk-select"` |
| `<textarea>` | Añadir `class="mk-textarea"` |
| `data-role="flipswitch"` (checkbox) | `<label class="mk-switch">` + `.mk-switch-track` |
| `<input type="range">` + `<output>` | Añadir `class="mk-range"` y envolver en `.mk-range-row` |
| `<form>` | Añadir `class="mk-form"` para gestionarlo con eventos |
| `data-ajax="true"` en enlace | `data-mk-ajax="true"` |
| `data-transition="pop"` | `data-mk-transition="pop"` |
| `data-direction="reverse"` | `data-mk-direction="reverse"` |
| `data-rel="back"` | `data-mk-back` |
| `data-role="toggle-theme"` | `data-mk-theme-toggle` (el antiguo sigue funcionando) |
| `data-theme="light"` en `<html>` | `data-mk-theme="light"` (o `"claro"`) en `<html>` |
| `localStorage` `mk-theme` | Igual (clave `mk-theme`, más `mk-theme-last-dark` para el último tema oscuro); desactivable con `data-mk-persist="false"` |
| `MobilKit.setThemeMode('auto')` | No existe el modo automático. Usa `MobilKit.setTheme('dark')` / `'light'` / etc. |
| Clases/atributos de la demo anterior | Reescribir con las clases de `demo.html` y `ejemplo.html` de la 1.0.0 |

Nota: en la 1.0.0 el CSS y los archivos `.min` son imprescindibles; los iconos no se cargan de ningún sprite externo, sino que están embebidos en `css/mobilkit.css` y `css/mobilkit.min.css`.

## Decisiones de diseño

- **Oscuro y colorido primero**: 7 de los 8 temas son oscuros; el claro existe como opción explícita.
- **Sin tema automático**: nunca se consulta `prefers-color-scheme` ni `matchMedia` para colores. Solo se usa `matchMedia('(prefers-reduced-motion: reduce)')` para decidir si se añade el efecto de onda.
- **CSS y JS legibles + minificados**: se entregan ambas versiones de cada archivo.
- **Accesibilidad**: foco visible (`:focus-visible`), `aria-label` recomendado en botones solo-icono, `aria-hidden` gestionado en paneles y diálogos, `role="dialog"`/`aria-modal` sugeridos en diálogos, región de toasts con `role="status"`, controles nativos (checkbox, radio, range, details) estilizados sin ocultar su semántica, áreas táctiles de al menos 34–46 px, movimiento reducido respetado.
- **Sin bloqueo del doble toque por JS**: se usa `touch-action: manipulation` en `html` y `touch-action: pan-y`/`none` en las zonas que no deben hacer zoom.
- **Integración abierta**: prefijo `mk-`, un solo global, islas y gestos nativos opcionales.

## Límites conocidos y próximos pasos

- No incluye gesto de arrastre para cerrar el bottom sheet (se cierra tocando fuera, con botón o con `Escape`).
- No hay componentes de calendario, autocompletado, pestañas de contenido, carrusel ni popup anclado.
- No hay soporte RTL específico (el CSS usa propiedades lógicas en parte del layout, pero no está probado con `dir="rtl"`).
- Sin empaquetado npm para el framework (la distribución es copiando los archivos); `tests/` tiene su propio `package.json` privado solo para desarrollo.
- Incluye pruebas automatizadas con jsdom (`tests/`): navegación, tema, paneles, diálogos, formularios, AJAX, rangos, toasts, islas, gestos, integración de las demos y revisión estática del HTML. No incluye una suite en navegador real ni pruebas visuales; conviene probar en un dispositivo físico los cambios de CSS (el desenfoque, las máscaras y las safe areas dependen del navegador).
