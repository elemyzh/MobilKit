# MobilKit · Guía de uso y referencia de clases

Versión **1.0.0** · Funciona con HTML, CSS y JavaScript nativo, sin dependencias ni compilación.

Índice:

1. [Inicio rápido](#1-inicio-rápido)
2. [Estructura de una app](#2-estructura-de-una-app)
3. [Páginas y navegación](#3-páginas-y-navegación)
4. [Temas](#4-temas)
5. [Iconos](#5-iconos)
6. [Botones](#6-botones)
7. [FAB (botón de acción flotante)](#7-fab-botón-de-acción-flotante)
8. [Navbar](#8-navbar)
9. [Tabbar](#9-tabbar)
10. [Tarjetas, listas, chips y badges](#10-tarjetas-listas-chips-y-badges)
11. [Formularios](#11-formularios)
12. [Colapsables](#12-colapsables)
13. [Paneles y bottom sheet](#13-paneles-y-bottom-sheet)
14. [Diálogos](#14-diálogos)
15. [Toasts](#15-toasts)
16. [Progreso](#16-progreso)
17. [Utilidades, tipografía y layout](#17-utilidades-tipografía-y-layout)
18. [Integración con librerías externas](#18-integración-con-librerías-externas)
19. [API de JavaScript](#19-api-de-javascript)
20. [Eventos](#20-eventos)
21. [Personalización avanzada](#21-personalización-avanzada)
22. [Preguntas frecuentes](#22-preguntas-frecuentes)
23. [Ejemplo completo](#23-ejemplo-completo)

---

## 1. Inicio rápido

Un documento HTML mínimo con MobilKit:

```html
<!DOCTYPE html>
<html lang="es" data-mk-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#070a14">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="format-detection" content="telephone=no">
  <title>Mi app</title>
  <link rel="stylesheet" href="css/mobilkit.min.css">
</head>
<body>

  <section class="mk-page" id="inicio">
    <header class="mk-navbar">
      <div class="mk-navbar-inner">
        <h1 class="mk-navbar-title">Mi app</h1>
        <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>
      </div>
    </header>

    <main class="mk-content">
      <div class="mk-card mk-card-hero">
        <h2 class="mk-h2">Hola 👋</h2>
        <p class="mk-card-text">Mi primera pantalla con MobilKit.</p>
        <button type="button" class="mk-btn mk-btn-primary mk-mt" data-icon="star"
                onclick="MobilKit.toast('¡Listo!', { type: 'success' })">Probar</button>
      </div>
    </main>
  </section>

  <script src="js/mobilkit.min.js"></script>
</body>
</html>
```

Notas importantes:

- Carga `css/mobilkit.min.css` en `<head>` y `js/mobilkit.min.js` antes de cerrar `</body>` (o con `defer` en `<head>`). El JS arranca solo en `DOMContentLoaded` y expone el objeto global `MobilKit`.
- El `<meta name="viewport">` con `maximum-scale=1, user-scalable=no, viewport-fit=cover` es el recomendado para que la app se sienta nativa (sin zoom por doble toque y aprovechando el notch). Si necesitas zoom (accesibilidad), quita `maximum-scale` y `user-scalable` y añade `data-mk-gestures="native"` a `<html>`.
- No hace falta `class="mk-content"` en `<body>` ni contenedores extra: las páginas van directamente dentro de `<body>`.
- Todos los archivos funcionan abriéndolos con `file://` (sin servidor). Las únicas funciones que necesitan servidor son la carga AJAX de páginas (`data-mk-ajax`) y los formularios con `data-mk-ajax="true"`.

## 2. Estructura de una app

```html
<body>
  <!-- Páginas: cada pantalla completa es un .mk-page con id único -->
  <section class="mk-page" id="home">
    <header class="mk-navbar">…</header>     <!-- opcional -->
    <main class="mk-content">…</main>        <!-- zona que hace scroll -->
    <nav class="mk-tabbar">…</nav>           <!-- opcional -->
    <button class="mk-fab">…</button>        <!-- opcional -->
  </section>

  <section class="mk-page" id="ajustes">…</section>

  <!-- Capas globales: FUERA de las páginas, directamente en <body> -->
  <aside class="mk-panel" id="menu">…</aside>
  <div class="mk-dialog" id="confirmar">…</div>
</body>
```

Reglas:

- **Una `.mk-page` por pantalla**, con `id` único (se usa como destino del hash: `#home`, `#ajustes`). Se recomienda que sean hijas directas de `<body>`.
- Dentro de cada página puedes tener **un `.mk-content`** (es el contenedor desplazable; sin él la página no hará scroll).
- La `.mk-page` activa recibe la clase `.mk-active` (la añade y quita el JS). El CSS oculta las demás.
- **Paneles, diálogos y el backdrop viven fuera de las páginas** para poder abrirlos desde cualquier pantalla y conservar su estado.
- Puedes añadir tus propias clases e id a las páginas sin problema.
- El `body` es fijo (`overflow:hidden`) y el scroll ocurre dentro de `.mk-content`: así se evita el rebote y el desplazamiento de toda la página en móvil.

## 3. Páginas y navegación

### Enlaces entre páginas

```html
<a href="#ajustes" class="mk-btn mk-btn-primary">Ir a ajustes</a>
<a href="#home" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-back data-icon="back" aria-label="Atrás"></a>
```

- Cualquier `<a href="#pagina">` cuyo id coincida con una `.mk-page` se intercepta: se muestra la página sin recargar, se actualiza el hash con `history.pushState` y se apila en el historial.
- El botón Atrás del navegador o del teléfono vuelve a la página anterior (`popstate`) con la transición inversa.
- Si el enlace tiene `href="#"`, `download`, `rel="external"`, `target` distinto de `_self`, `data-mk-ajax="false"`, o un esquema (`https:`, `tel:`, `mailto:`, `whatsapp:`, `//…`), se deja pasar de forma nativa.
- Los enlaces con hash a anclas que **no** son páginas (por ejemplo `<a href="#seccion">`) no se interceptan.

### Enlaces con `data-mk-back`

```html
<a href="#home" data-mk-back ...>Atrás</a>
```

- Si hay historial interno de navegación (más de una página en la pila), llama a `history.back()`.
- Si la página se abrió directamente (deep link, sin historial), muestra la página del `href` (o la primera página) con transición inversa `slideback`.

### Transiciones

| Valor | Efecto |
|---|---|
| `slide` | La nueva página entra desde la derecha y la anterior sale por la izquierda. **Por defecto.** |
| `slideback` | La nueva entra desde la izquierda y la anterior sale por la derecha (volver atrás). |
| `fade` | Fundido de entrada. |
| `pop` | La nueva aparece con un rebote suave. |
| `flip` | Volteo 3D suave. |
| `none` | Sin animación. |

Se eligen por enlace o por página:

```html
<a href="#detalle" data-mk-transition="pop">Abrir detalle</a>
<a href="#home" data-mk-transition="slideback">Volver</a>
<a href="#detalle" data-mk-direction="reverse">Volver (inverso)</a>

<section class="mk-page" id="detalle" data-mk-transition="fade">…</section>
```

- `data-mk-transition` en un `<a>` se aplica a esa navegación; en una `.mk-page`, a todas las entradas a esa página.
- `data-mk-direction="reverse"` en un enlace fuerza `slideback` (equivale a `data-mk-transition="slideback"`).
- La página saliente se marca con `.mk-leaving` mientras dura la animación (se limpia al terminar o a los ~650 ms como máximo).
- Por defecto la primera página se muestra sin animación (`none`).
- Clases internas de animación que aplica el JS (no las pongas a mano): `mk-slide-in-right`, `mk-slide-in-left`, `mk-slide-out-left`, `mk-slide-out-right`, `mk-fade-in`, `mk-pop-in` y `mk-flip-in`.

### Página inicial y deep links

- Al arrancar se abre la página indicada por el hash (`demo.html#extras`) si existe; si no, la primera `.mk-page` del documento.
- Si el hash está vacío, se normaliza con `history.replaceState` a `#idDeLaPagina` (no crea una entrada extra en el historial).

### Cargar páginas por AJAX

```html
<a href="detalle.html" data-mk-ajax="true" data-mk-transition="pop">Abrir detalle</a>
```

o desde JavaScript:

```js
MobilKit.loadPage('detalle.html', 'fade');
```

Funcionamiento de `loadPage(url, transición)`:

1. Hace `fetch(url)` (necesita servidor HTTP/HTTPS).
2. Toma el **primer** `.mk-page` del HTML recibido.
3. Si ya existe una página con ese `id`, la muestra con la transición indicada.
4. Si no existe, la inserta al final de `<body>`, inicializa sus rangos y la muestra, emitiendo `mk:pageload`.
5. Si la respuesta falla, no es HTML o no contiene `.mk-page`, navega de forma normal a `url`.

Nota: los paneles, diálogos y scripts de la página remota no se importan; solo el elemento `.mk-page` (con su contenido y atributos). Si tu página remota necesita inicializar algo propio, escucha `mk:pageload`:

```js
MobilKit.on('mk:pageload', function (event) {
  console.log('Página cargada:', event.detail.page.id, 'desde', event.detail.url);
});
```

### Navegación programática

```js
MobilKit.go('#ajustes');                    // como un enlace: transición por defecto de la página
MobilKit.go('#ajustes', { transition: 'pop' });
MobilKit.showPage('#ajustes', { transition: 'fade', updateHistory: false });
MobilKit.showPage(document.getElementById('ajustes'), { transition: 'slideback' });
```

- `go(target, opciones)` busca una página; si `target` no es una página, asigna `location.hash` de forma normal.
- `showPage(target, { transition, reverse, updateHistory })` acepta id (`'#home'`, `'home'`), elemento DOM, `transition` (`slide`, `slideback`, `fade`, `pop`, `flip`, `none`), `reverse: true` (fuerza `slideback`) y `updateHistory: false` (no toca el historial).
- Cualquier cambio de página emite `mk:pagechange` con `{ from, to, transition }`.

### Contenido dinámico

El framework tiene un `MutationObserver` sobre `<body>`: si añades una `.mk-page` nueva al DOM (por ejemplo con `innerHTML`), se registra automáticamente y puedes navegar a ella con `MobilKit.go('#nueva')`. También inicializa los `.mk-range` añadidos. Si modificas páginas existentes por otras vías, puedes llamar a `MobilKit.refresh()`.

## 4. Temas

MobilKit **nunca** consulta `prefers-color-scheme` ni cambia de tema con el sistema. El tema se elige siempre de forma manual.

| Tema | Tipo | Fondo | Acento (`--mk-rgb-accent`) | Color `theme-color` |
|---|---|---|---|---|
| `dark` | Oscuro azulado (**por defecto**) | `#070a14` | `96, 165, 250` | `#070a14` |
| `midnight` | Oscuro índigo | `#07081f` | `129, 140, 248` | `#07081f` |
| `aurora` | Oscuro verde azulado | `#04101a` | `45, 212, 191` | `#04101a` |
| `sunset` | Oscuro rojizo | `#140710` | `251, 113, 133` | `#140710` |
| `ocean` | Oscuro azul océano | `#03111c` | `56, 189, 248` | `#03111c` |
| `forest` | Oscuro verde bosque | `#04120b` | `74, 222, 128` | `#04120b` |
| `neon` | Oscuro magenta | `#0b0418` | `232, 121, 249` | `#0b0418` |
| `light` | Claro (único) | `#eef1f9` | `79, 70, 229` | `#eef1f9` |

Los temas oscuros comparten los mismos tokens semánticos de color para botones (`primary`, `success`, `warning`, `danger`, `info`, `violet`, `rose`, `neutral`) y añaden su propio acento y sus tres luces de fondo (`--mk-mesh-1..3`). `light` además redefine superficies, bordes, sombras, cristal y neumorfismo.

### Elegir tema desde HTML

```html
<html lang="es" data-mk-theme="aurora">   <!-- dark · midnight · aurora · sunset · ocean · forest · neon · light -->
```

- Si `data-mk-theme` falta o no es un tema conocido, se aplica `dark`.
- Alias en español: `data-mk-theme="oscuro"` → `dark` y `data-mk-theme="claro"` → `light`. (El atributo se normaliza en el arranque; el CSS también reconoce `light` y `claro`).
- Si el tema se cambia por JS, el atributo de `<html>` se actualiza siempre.

### Persistencia

- Al cambiar de tema con `data-mk-theme-toggle`, `data-mk-theme-set`, `MobilKit.setTheme()` o `MobilKit.toggleTheme()`, la elección se guarda en `localStorage` con la clave `mk-theme`.
- Cada vez que se aplica un tema oscuro con la persistencia activa se guarda también el último tema oscuro usado en la clave `mk-theme-last-dark`. Gracias a ella, si recargas la página con el tema claro activo, el botón de alternar (`data-mk-theme-toggle` / `MobilKit.toggleTheme()`) vuelve a ese tema oscuro (por ejemplo `sunset`) en lugar de caer en `dark`.
- Al arrancar se aplica, en este orden: tema guardado válido (si la persistencia está activa) → `data-mk-theme` del HTML → `dark`.
- Para **desactivar la persistencia** (el tema del HTML manda siempre): `<html data-mk-theme="ocean" data-mk-persist="false">`. Con `data-mk-persist="false"` los cambios de tema siguen funcionando en la sesión actual, pero no se leen ni escriben en `localStorage` (ninguna de las dos claves).
- `localStorage` puede no estar disponible en algunos contextos con `file://` o en modo privado; MobilKit captura esos errores sin romper nada.

### Cambiar tema desde la interfaz

```html
<!-- Alterna entre el tema claro y el último tema oscuro usado -->
<button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>

<!-- Fija un tema concreto; el botón activo recibe .mk-active automáticamente -->
<button type="button" class="mk-chip" data-mk-theme-set="ocean">Ocean</button>
<button type="button" class="mk-chip" data-mk-theme-set="claro">Claro</button>
```

- `data-mk-theme-toggle` cambia entre `light` y el último tema oscuro usado (se recuerda aunque recargues la página si hay persistencia). El icono `data-icon` de estos botones se actualiza solo: `sun` cuando el tema es oscuro, `moon` cuando es claro.
- Si en lugar de `data-icon` usas un `<span class="mk-icon mk-icon-sun">`, el icono no se intercambia automáticamente; puedes hacerlo tú con el evento `mk:themechange`.
- `data-mk-theme-set="nombre"` acepta cualquier tema o alias; los elementos con esa marca reciben `.mk-active` cuando su tema es el actual.
- El `<meta name="theme-color">` se actualiza automáticamente al cambiar de tema si existe en el documento.
- Todo cambio de tema emite `mk:themechange` con `{ theme, mode }`, donde `mode` es `'light'` o `'dark'`.

### Cambiar tema desde JavaScript

```js
MobilKit.setTheme('sunset');   // fija y guarda; devuelve el tema normalizado ('sunset')
MobilKit.setTheme('claro');    // alias → 'light'
MobilKit.toggleTheme();        // alterna claro/último oscuro; devuelve el nuevo tema
MobilKit.getTheme();           // tema actual, p. ej. 'sunset'
MobilKit.themes;               // ['dark', 'light', 'midnight', 'aurora', 'sunset', 'ocean', 'forest', 'neon']
```

## 5. Iconos

Los 57 iconos son SVG embebidos en el CSS como máscaras (`mask-image` con data URI) y toman el color del texto (`currentColor`). Ventajas: no hay peticiones de red, no hay sprite externo y funcionan con `file://` y sin conexión.

### Uso con `data-icon`

Añade el atributo `data-icon="nombre"` a cualquier elemento y aparecerá el icono **antes** del contenido (en botones, etc., queda dentro del flujo flexible):

```html
<button type="button" class="mk-btn mk-btn-primary" data-icon="star">Favorito</button>
<a class="mk-list-item" href="#perfil" data-icon="user">Perfil</a>
<span class="mk-chip mk-chip-accent" data-icon="palette">Diseño</span>
<span data-icon="info" aria-hidden="true"></span>   <!-- icono suelto -->
<span class="mk-icon-box mk-icon-box-success" data-icon="check"></span>
```

### Uso con clases `.mk-icon`

La clase `.mk-icon` por sí sola no dibuja nada: necesita el nombre del icono como `mk-icon-NOMBRE` (útil para elementos vacíos o para poner el icono al final del contenido):

```html
<span class="mk-icon mk-icon-forward mk-list-chevron" aria-hidden="true"></span>
<span class="mk-icon mk-icon-sun" aria-hidden="true"></span>
```

### Tamaño y color

- El tamaño se controla con la variable `--mk-icon-size` (por defecto `20px`). Los botones, FAB, tabs, listas e icon-box ya la ajustan según su tamaño.
- El color es el `color` del elemento (`currentColor`), así que puedes usar `.mk-muted`, estilos en línea o utilidades propias.
- Tamaño personalizado: `<span data-icon="star" style="--mk-icon-size: 32px; color: gold"></span>`.

### Posición del icono en botones

```html
<button class="mk-btn mk-btn-soft mk-btn-primary" data-icon="download" data-icon-pos="left">Izquierda</button>
<button class="mk-btn mk-btn-soft mk-btn-success" data-icon="send" data-icon-pos="right">Derecha</button>
<button class="mk-btn mk-btn-soft mk-btn-violet" data-icon="camera" data-icon-pos="top">Arriba</button>
<button class="mk-btn mk-btn-soft mk-btn-rose" data-icon="heart" data-icon-pos="bottom">Abajo</button>
```

`left` es el valor por defecto. `top` y `bottom` apilan icono y texto en columna (`min-height: 64px`).

### Lista de iconos (57)

| Categoría | Nombres |
|---|---|
| Navegación | `menu`, `back`, `forward`, `arrow-r`, `arrow-l`, `chevron-down`, `chevron-up`, `more`, `more-h` |
| Acciones | `plus`, `minus`, `edit`, `trash`, `share`, `copy`, `save`, `send`, `download`, `upload`, `refresh`, `search`, `filter`, `logout`, `close`, `check` |
| Estado / avisos | `info`, `help`, `alert`, `warning`, `star`, `heart`, `bookmark`, `bell`, `lock`, `eye`, `wifi` |
| Contenido | `home`, `user`, `settings`, `mail`, `phone`, `chat`, `calendar`, `clock`, `camera`, `image`, `folder`, `cart`, `grid`, `list`, `mic`, `play`, `pause`, `location`, `sun`, `moon`, `palette` |

### Iconos propios

Los 57 iconos integrados están definidos directamente en `css/mobilkit.css` (y en su versión minificada) como variables `--mk-icon` con data URI; no hay sprite ni archivo de iconos externo. Para añadir el tuyo:

1. Parte de un SVG de 24×24 con `fill="white"` y conviértelo a data URI (cualquier codificador SVG → data URI sirve; también puedes escribir el `url("data:image/svg+xml,…")` a mano como en las reglas existentes del CSS).
2. Añade a tu CSS una regla con el mismo formato que las existentes (si colaboras en MobilKit, añádela a `css/mobilkit.css` y regenera el `.min`):

```css
[data-icon="cohete"], .mk-icon-cohete {
  --mk-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='white' d='M12 2c3 2 4 6 4 10l3 3-4 1-2 4-2-4-4-1 3-3c0-4 1-8 4-10z'/%3E%3C/svg%3E");
}
```

El SVG debe llevar `fill="white"` (o cualquier relleno) y `width`/`height` para que la máscara funcione en todos los navegadores. También puedes usar cualquier otra librería de iconos (Font Awesome, Lucide, Iconify…) dentro de tus propias clases o en una isla.

## 6. Botones

Clase base: **`mk-btn`** (sirve para `<button>`, `<a>` y `<input type="button">`). Sin clase de color tiene un aspecto neutro con el fondo del tema.

```html
<button type="button" class="mk-btn">Neutro del tema</button>
<button type="button" class="mk-btn mk-btn-primary">Primary</button>
<a href="#detalle" class="mk-btn mk-btn-success" data-icon="check">Aceptar</a>
```

### Colores (8)

| Clase | Color | Texto |
|---|---|---|
| `mk-btn-primary` | Azul | blanco |
| `mk-btn-success` | Verde | blanco |
| `mk-btn-warning` | Ámbar | oscuro |
| `mk-btn-danger` | Rojo | blanco |
| `mk-btn-info` | Cian | oscuro |
| `mk-btn-violet` | Violeta | blanco |
| `mk-btn-rose` | Rosa | blanco |
| `mk-btn-neutral` | Pizarra | blanco |

Cada clase de color solo define los tokens `--mk-btn-rgb`, `--mk-btn-rgb-2`, `--mk-btn-fg` y `--mk-btn-glow`. El estilo lo aporta la variante; por eso **cualquier color se combina con cualquier estilo**.

### Estilos (5)

| Clase | Estilo | Descripción |
|---|---|---|
| *(ninguna)* | Sólido | Gradiente del color con sombra de color. Es el aspecto por defecto al usar una clase de color. |
| `mk-btn-glass` | Glassmorphism | Cristal esmerilado teñido con el color del botón (`backdrop-filter`, brillo diagonal). |
| `mk-btn-neu` | Neumorfismo | Relieve con luces y sombras duales sobre el fondo de la tarjeta; al pulsar, la sombra se invierte. |
| `mk-btn-soft` | Soft | Tinte tonal plano del color, sin sombra. |
| `mk-btn-outline` | Outline | Fondo transparente y borde del color. |

```html
<button class="mk-btn mk-btn-glass mk-btn-primary">Glass primary</button>
<button class="mk-btn mk-btn-neu mk-btn-violet">Neu violet</button>
<button class="mk-btn mk-btn-soft mk-btn-success">Soft success</button>
<button class="mk-btn mk-btn-outline mk-btn-danger">Outline danger</button>
```

- Usa **un solo** estilo por botón (no combines `mk-btn-glass` con `mk-btn-soft`).
- El neumorfismo está pensado para colocarse sobre una superficie del mismo tono que el fondo (`.mk-card`, `.mk-panel`, etc.). Sobre fondos con luces de color se sigue viendo, pero el efecto es más limpio dentro de una tarjeta.
- Los botones `mk-btn-glass` necesitan algo detrás que se vea a través del cristal (fondo de la app, una tarjeta hero, un panel…). En un fondo plano se ven como un tinte translúcido.

### Tamaños y formas

| Clase | Efecto |
|---|---|
| `mk-btn-sm` | Pequeño: 36 px de alto, texto 13 px, radio 12 px, icono 17 px. |
| `mk-btn-lg` | Grande: 54 px de alto, texto 17 px, radio 18 px, icono 23 px. |
| `mk-btn-block` | Ancho completo (`display: flex; width: 100%`). |
| `mk-btn-pill` | Bordes totalmente redondeados. |
| `mk-btn-icon` | Cuadrado solo para icono (46×46, sin padding; 36 con `-sm`, 54 con `-lg`). Usa `aria-label` para accesibilidad. |

```html
<button class="mk-btn mk-btn-primary mk-btn-sm">Mini</button>
<button class="mk-btn mk-btn-primary">Normal</button>
<button class="mk-btn mk-btn-primary mk-btn-lg">Grande</button>
<button class="mk-btn mk-btn-primary mk-btn-pill" data-icon="heart">Pill</button>
<button class="mk-btn mk-btn-primary mk-btn-block mk-btn-lg" data-icon="check">Ancho completo</button>
<button class="mk-btn mk-btn-glass mk-btn-icon" data-icon="bell" aria-label="Notificaciones"></button>
```

### Estados y detalles

- **Deshabilitado**: `disabled` (en `<button>`), `.mk-disabled` o `aria-disabled="true"` (para `<a>`). Reduce la opacidad y desactiva los clics.
- **Onda (ripple)**: al pulsar aparece una onda de luz. Se añade sola en `.mk-btn`, `.mk-fab`, `.mk-tab`, `.mk-list-item` y `.mk-chip`. Desactívala globalmente con `<html data-mk-ripple="false">` o en un elemento con `data-mk-ripple="false"`. Se omite si el usuario prefiere menos movimiento.
- **Foco**: `:focus-visible` dibuja un contorno con el acento del tema.
- **Icono**: `data-icon="nombre"` + `data-icon-pos="left|right|top|bottom"`.
- **Botón con `onclick` o como disparador**: los botones pueden ser también disparadores de panel (`data-mk-panel`), diálogo (`data-mk-dialog`), tema (`data-mk-theme-toggle`, `data-mk-theme-set`) o cierre (`data-mk-close-panel`, `data-mk-close-dialog`). El framework gestiona el clic con `preventDefault` y no interfiere con tus propios listeners.

## 7. FAB (botón de acción flotante)

```html
<!-- Flotante por defecto: abajo a la derecha, por encima de la tabbar -->
<button type="button" class="mk-fab mk-fab-primary" data-icon="plus"
        data-mk-dialog="#dlgNuevo" aria-label="Crear"></button>
```

- `.mk-fab`: círculo de 60 px, `position: fixed`, `z-index: 50`, a 18 px del borde derecho y 88 px del inferior (respeta `env(safe-area-inset-*)` y queda por encima de la tabbar). En pantallas ≥ 640 px se separa a 28/96 px; en ≥ 1024 px a 36 px.
- Sin clase de color usa el azul `primary`; añade una de las 8 clases de color:

```html
<button class="mk-fab mk-fab-primary" data-icon="plus" aria-label="Añadir"></button>
<button class="mk-fab mk-fab-success" data-icon="check" aria-label="Confirmar"></button>
<button class="mk-fab mk-fab-warning" data-icon="edit" aria-label="Editar"></button>
<button class="mk-fab mk-fab-danger" data-icon="trash" aria-label="Eliminar"></button>
<button class="mk-fab mk-fab-info" data-icon="info" aria-label="Información"></button>
<button class="mk-fab mk-fab-violet" data-icon="star" aria-label="Favorito"></button>
<button class="mk-fab mk-fab-rose" data-icon="heart" aria-label="Me gusta"></button>
<button class="mk-fab mk-fab-neutral" data-icon="settings" aria-label="Ajustes"></button>
```

Colores: `mk-fab-primary`, `mk-fab-success`, `mk-fab-warning`, `mk-fab-danger`, `mk-fab-info`, `mk-fab-violet`, `mk-fab-rose`, `mk-fab-neutral`.

### Estilos del FAB

| Clase | Efecto |
|---|---|
| *(ninguna)* | Sólido con gradiente y sombra de color. |
| `mk-fab-glass` | Cristal esmerilado teñido con el color (necesita fondo detrás). |
| `mk-fab-neu` | Neumorfismo: relieve sobre el fondo de la tarjeta, invertido al pulsar. |

### Tamaño, forma y posición

| Clase | Efecto |
|---|---|
| `mk-fab-extended` | Se convierte en píldora con icono + texto: `<button class="mk-fab mk-fab-extended mk-fab-primary" data-icon="plus">Nuevo</button>`. |
| `mk-fab-sm` | 48×48 px (extendido: menos padding y texto 14 px). |
| `mk-fab-lg` | 68×68 px (extendido: más padding y texto 16 px). |
| `mk-fab-bottom-left` | Abajo a la izquierda. |
| `mk-fab-top-right` | Arriba a la derecha. |
| `mk-fab-top-left` | Arriba a la izquierda. |
| `mk-fab-low` | Abajo del todo (20 px), para páginas **sin tabbar** (por ejemplo un formulario a pantalla completa). |
| `mk-fab-static` | `position: static`: deja de flotar para poder mostrarlo dentro de una demo, tarjeta o fila. |

- Añade `.mk-has-fab` al `.mk-content` de la página para que el último contenido no quede tapado por el FAB (`padding-bottom` extra).
- Un FAB fijo dentro de una `.mk-page` solo se ve cuando esa página está activa (las páginas inactivas están ocultas). Si lo pones fuera de las páginas, se verá siempre.
- El FAB admite `data-icon` y la onda (ripple) igual que los botones.

## 8. Navbar

```html
<header class="mk-navbar">
  <div class="mk-navbar-inner">
    <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-panel="#menu" data-icon="menu" aria-label="Abrir menú"></button>
    <h1 class="mk-navbar-title">Título</h1>
    <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>
  </div>
</header>
```

- `.mk-navbar`: barra superior **glass** por defecto (fondo semitransparente con `backdrop-filter`, borde inferior, `padding-top` con `safe-area-inset-top` para el notch). `z-index: 20`. No es fija: forma parte del layout flex de la página.
- `.mk-navbar-solid`: variante opaca sin desenfoque.
- `.mk-navbar-inner`: rejilla de 3 columnas (`1fr auto 1fr`): el **primer hijo** va a la izquierda, el **último** a la derecha y `.mk-navbar-title` al centro. Ancho máximo igual al del contenido y centrado.
- `.mk-navbar-title`: título centrado, 18 px, negrita, una línea con elipsis.
- `.mk-navbar-title-start`: título alineado a la izquierda (estilo marca). Ocupa las columnas 1 y 2; el último hijo (normalmente el botón de tema) queda a la derecha. No pongas a la vez un botón de menú a la izquierda con `mk-navbar-title-start` o chocarán.
- `.mk-navbar-subtitle`: segunda línea pequeña y atenuada dentro del título:

```html
<h1 class="mk-navbar-title mk-navbar-title-start">
  Mi app
  <span class="mk-navbar-subtitle">Versión 1.0</span>
</h1>
```

- La navbar es opcional. Si una página no tiene `.mk-navbar`, su `.mk-content` añade automáticamente el `safe-area-inset-top` (requiere soporte de `:has()`, presente en navegadores modernos).
- Para pocos controles también puedes omitir `.mk-navbar-inner` y colocar los elementos directamente dentro de `.mk-navbar` con tus propias clases (la barra solo aporta fondo, blur, borde, padding y safe area).

## 9. Tabbar

```html
<nav class="mk-tabbar" aria-label="Navegación principal">
  <a class="mk-tab" href="#home" data-icon="home">Inicio</a>
  <a class="mk-tab" href="#botones" data-icon="star">Botones</a>
  <a class="mk-tab" href="#formularios" data-icon="edit">Forms</a>
  <a class="mk-tab" href="#temas" data-icon="palette">Temas</a>
</nav>
```

- `.mk-tabbar`: barra inferior **glass** (opaca con `.mk-tabbar-solid`), con `padding-bottom` de safe area. Se coloca como último hijo de la `.mk-page` (debajo del `.mk-content`).
- `.mk-tab`: enlace a una página. Muestra icono (`data-icon`) arriba y texto debajo, en columna. En pantallas ≥ 640 px la tabbar se convierte en una **píldora flotante** centrada y los tabs pasan a icono + texto en fila.
- **Estado activo automático**: al mostrar una página, los `.mk-tab` cuyo `href` apunte a ese `id` reciben `.mk-active` y `aria-current="page"`; los demás lo pierden. No tienes que gestionarlo a mano.
- `.mk-active` aplica el color de acento, un fondo tenue y un indicador luminoso.
- **Badge** dentro de un tab: `<span class="mk-badge">2</span>` se posiciona en la esquina superior derecha del icono en móvil y se alinea en línea en la versión tablet.
- Recomendado: entre 3 y 5 tabs. Si un tab apunta a una página que no existe, se trata como enlace normal.
- No necesitas tabbar en todas las páginas: puedes tener páginas de detalle a pantalla completa sin ella.

Ejemplo con badge:

```html
<a class="mk-tab" href="#mensajes" data-icon="chat">
  Mensajes
  <span class="mk-badge">3</span>
</a>
```

## 10. Tarjetas, listas, chips y badges

### Tarjetas

```html
<div class="mk-card">
  <span class="mk-icon-box mk-icon-box-primary" data-icon="star"></span>
  <div class="mk-card-title">Título de la tarjeta</div>
  <p class="mk-card-text">Texto descriptivo con el color atenuado del tema.</p>
</div>
```

| Clase | Uso |
|---|---|
| `mk-card` | Superficie con fondo `--mk-surface`, borde, radio 22 px, sombra y padding 18 px (22 px en ≥ 640 px). |
| `mk-card-hero` | Tarjeta destacada con dos resplandores radiales del acento del tema. |
| `mk-card-link` | Para tarjetas que son `<a>` o `<button>`: hereda color, alinea a la izquierda, efecto de pulsación (escala) y borde de acento en hover/activo. Añade `.mk-active` para marcarla como seleccionada. |
| `mk-card-title` | Título de 17 px en negrita. |
| `mk-card-text` | Párrafo secundario atenuado (14,5 px). |
| `mk-icon-box` | Recuadro de 44×44 px con esquinas redondeadas para un icono destacado. Variantes de color: `mk-icon-box-primary`, `mk-icon-box-success`, `mk-icon-box-warning`, `mk-icon-box-danger`, `mk-icon-box-info`, `mk-icon-box-violet`, `mk-icon-box-rose` (sin variante usa el acento del tema). |

- Combina `mk-card` con `mk-glass` para cristal esmerilado (ver [utilidad glass](#17-utilidades-tipografía-y-layout)).
- Para separar tarjetas consecutivas usa `mk-mt` o agrupa las tarjetas en un contenedor `.mk-col` (que aplica `gap: 10px`) o `.mk-grid`.
- Puedes anidar tarjetas, listas, formularios o FAB estáticos dentro de una tarjeta.

Ejemplo de tarjeta enlazada:

```html
<a href="#temas" class="mk-card mk-card-link">
  <span class="mk-icon-box mk-icon-box-warning" data-icon="palette"></span>
  <div class="mk-card-title">Temas</div>
  <p class="mk-card-text">Oscuros y coloridos, más un tema claro.</p>
</a>
```

### Listas

```html
<ul class="mk-list">
  <li class="mk-list-divider">Cuenta</li>
  <li>
    <a class="mk-list-item" href="#perfil" data-icon="user">
      <span class="mk-grow">
        <span class="mk-list-title">Perfil</span>
        <span class="mk-list-sub">Nombre, correo y preferencias</span>
      </span>
      <span class="mk-badge">2</span>
    </a>
  </li>
  <li>
    <div class="mk-list-item" data-icon="lock">
      <span class="mk-grow">
        <span class="mk-list-title">Privacidad</span>
        <span class="mk-list-sub">Datos guardados en el dispositivo</span>
      </span>
      <label class="mk-switch" aria-label="Privacidad">
        <input type="checkbox" checked>
        <span class="mk-switch-track"></span>
      </label>
    </div>
  </li>
</ul>
```

| Clase | Uso |
|---|---|
| `mk-list` | Lista (`<ul>`): quita viñetas, aplica superficie, borde, radio y sombra; los `<li>` aportan el radio interior. |
| `mk-list-item` | Fila pulsable (52 px mínimos) con separación y feedback; puede ser `<a>`, `<button>` o `<div>`. Acepta `data-icon` (el icono se tiñe con el acento) y ripple. |
| `mk-list-title` | Línea principal en negrita. |
| `mk-list-sub` | Línea secundaria pequeña y atenuada. |
| `mk-list-divider` | En un `<li>`: encabezado de sección en mayúsculas. |
| `mk-list-chevron` | Flecha a la derecha: `<span class="mk-icon mk-icon-forward mk-list-chevron"></span>` (o `mk-icon-chevron-down`, etc.). |
| `mk-badge` | Insignia a la derecha. |

En una fila, envuelve el texto en `.mk-grow` para que ocupe el espacio disponible y deje el badge, switch o chevron a la derecha. Para una división fina entre filas puedes añadir tus propios estilos o usar `.mk-list-divider`.

### Chips

```html
<span class="mk-chip">Etiqueta</span>
<span class="mk-chip mk-chip-accent">Destacado</span>
<button type="button" class="mk-chip">Filtro</button>
<button type="button" class="mk-chip" data-mk-theme-set="ocean">
  <span class="mk-dot" style="background:#38bdf8"></span> Ocean
</button>
```

- `.mk-chip`: píldora de 34 px de alto mínimo, con superficie, borde y texto de 13 px. Funciona en `<span>`, `<a>`, `<button>` y `<div>`. Tiene ripple.
- `.mk-chip-accent`: tinte y borde del acento del tema.
- `.mk-active`: estado seleccionado (borde y resplandor del acento). El JS lo aplica automáticamente a los chips con `data-mk-theme-set`.
- `.mk-dot`: punto de color de 10 px; pon el color con `style="background: …"`.
- Los chips pueden ser disparadores (`data-mk-theme-set`, `data-mk-panel`, `data-mk-dialog`).

### Badges

```html
<span class="mk-badge">3</span>
<span class="mk-badge mk-badge-accent">9+</span>
<span class="mk-badge mk-badge-success">OK</span>
<span class="mk-badge mk-badge-neutral">v1</span>
```

- `.mk-badge`: insignia roja (color `danger`) en píldora, 20 px de alto.
- Variantes: `mk-badge-accent` (acento del tema), `mk-badge-success` (verde) y `mk-badge-neutral` (gris, sin sombra).

## 11. Formularios

### Campos de texto y selección

```html
<form class="mk-form">
  <div class="mk-field">
    <label class="mk-label" for="nombre">Nombre</label>
    <input class="mk-input" id="nombre" name="nombre" type="text" placeholder="Tu nombre">
  </div>

  <div class="mk-field">
    <label class="mk-label" for="email">Correo electrónico</label>
    <input class="mk-input" id="email" name="email" type="email" placeholder="tu@email.com">
    <span class="mk-help">Nunca compartiremos tu correo.</span>
  </div>

  <div class="mk-field">
    <label class="mk-label" for="plan">Plan</label>
    <select class="mk-select" id="plan" name="plan">
      <option value="free">Gratis</option>
      <option value="pro">Pro</option>
      <option value="team">Equipo</option>
    </select>
  </div>

  <div class="mk-field">
    <label class="mk-label" for="mensaje">Mensaje</label>
    <textarea class="mk-textarea" id="mensaje" name="mensaje" placeholder="Escribe algo..."></textarea>
  </div>

  <button type="submit" class="mk-btn mk-btn-primary" data-icon="send">Enviar</button>
</form>
```

| Clase | Uso |
|---|---|
| `mk-field` | Contenedor en columna con separación y margen inferior (el último no tiene margen). Funciona también en `<fieldset>` (se le quitan borde, padding y margen) y en su `<legend>`. |
| `mk-label` | Etiqueta pequeña en negrita y color atenuado. |
| `mk-help` | Texto de ayuda pequeño y atenuado. |
| `mk-input` | `<input>` de texto, email, teléfono, número, contraseña, búsqueda, fecha… Alto mínimo 48 px, texto de 16 px (evita el zoom automático en iOS), foco con acento. |
| `mk-select` | `<select>` con flecha SVG propia (el fondo es transparente al tema; las opciones usan los colores del tema). |
| `mk-textarea` | `<textarea>` de 112 px de alto mínimo, redimensionable en vertical. |

Todos los campos usan el tema (fondo, texto, borde y foco con el acento). Los estados `:disabled` se atenúan.

### Interruptor (switch)

```html
<label class="mk-switch">
  <input type="checkbox" name="notificaciones" checked>
  <span class="mk-switch-track"></span>
  <span class="mk-switch-label">Notificaciones</span>
</label>
```

- La estructura es siempre: `<label class="mk-switch">` → `<input type="checkbox">` + `<span class="mk-switch-track"></span>` + texto opcional (`mk-switch-label`).
- El input real queda visualmente oculto pero sigue siendo accesible con teclado y lectores de pantalla.

### Checkbox y radio

```html
<label class="mk-check">
  <input type="checkbox" name="interes" value="ui" checked>
  <span>Diseño de interfaces</span>
</label>

<label class="mk-radio">
  <input type="radio" name="nivel" value="principiante" checked>
  <span>Principiante</span>
</label>
<label class="mk-radio">
  <input type="radio" name="nivel" value="intermedio">
  <span>Intermedio</span>
</label>
```

El propio `<input type="checkbox">` o `<input type="radio">` dentro de `.mk-check` / `.mk-radio` se estiliza (marca y relleno con el acento del tema).

### Rango (slider)

```html
<div class="mk-field">
  <label class="mk-label" for="volumen">Volumen</label>
  <div class="mk-range-row">
    <input class="mk-range" id="volumen" name="volumen" type="range" min="0" max="100" value="65">
    <output>65</output>
  </div>
</div>
```

- `.mk-range`: pista fina con relleno degradado del acento y pulgar blanco grande. El relleno usa la variable `--mk-range-pct` (el JS la actualiza a partir de `min`, `max` y `value`).
- `.mk-range-row`: fila que alinea el rango con un `<output>` opcional. Si el `<output>` es el **siguiente hermano** del input, el JS escribe el valor actual en él al mover el rango.
- El JS inicializa los rangos al arrancar, al cargar páginas por AJAX y cuando se añaden al DOM (MutationObserver). Si modificas el valor por código, emite un evento `input` o llama a `MobilKit.refresh()`.
- Sin JS el rango sigue siendo funcional (el relleno se queda en el 50 %).

### Envío de formularios

MobilKit solo gestiona los formularios marcados como suyos:

- `<form class="mk-form">`
- o `<form data-mk-form>` (cualquier valor)
- o `<form data-mk-ajax="true">`

Los demás formularios (y los que estén dentro de una isla `data-mk-island`) se envían de forma **nativa** por el navegador.

Comportamiento al enviar un formulario gestionado:

1. Se construye un `FormData` con todos los campos y se lanza en el propio formulario un evento cancelable **`mk:formsubmit`** con `detail: { form, data }` que burbujea hasta `document`.
2. Si algún listener llama a `event.preventDefault()` sobre ese evento, se cancela el envío (se hace `preventDefault` del `submit` y no se hace nada más).
3. Si el formulario tiene `data-mk-native="true"` (y no tiene `data-mk-ajax="true"`), se deja que el navegador lo envíe de forma nativa.
4. En cualquier otro caso se cancela la recarga. Si el formulario tiene `data-mk-ajax="true"`, se envía con `fetch`:
   - `method` del formulario (por defecto `GET`); `action` (por defecto la URL actual).
   - En `GET` los datos se añaden como query string; en `POST`/`PUT`/… van en el cuerpo como `FormData`.
   - Cabecera `X-Requested-With: XMLHttpRequest`.
   - Éxito (respuesta `ok`): evento **`mk:formsuccess`** con `{ form, data, response }` (`response` es el texto de la respuesta).
   - Error de red o HTTP no-2xx: evento **`mk:formerror`** con `{ form, data, error }`.
5. Si no hay AJAX y no se ha evitado el evento, tampoco se envía nada: tú decides qué hacer (mostrar un toast, guardar en `localStorage`, etc.).

Ejemplo con eventos (sin AJAX):

```html
<form class="mk-form" id="contacto">…</form>
<script>
  MobilKit.on('mk:formsubmit', function (event) {
    if (event.detail.form.id !== 'contacto') return;
    var nombre = event.detail.data.get('nombre') || 'amig@';
    MobilKit.toast('¡Listo, ' + nombre + '!', { type: 'success' });
    event.detail.form.reset();
  });
</script>
```

Ejemplo con AJAX:

```html
<form class="mk-form" data-mk-ajax="true" method="post" action="/api/contacto">…</form>
<script>
  MobilKit.on('mk:formsuccess', function (e) { MobilKit.toast('Enviado ✔', { type: 'success' }); });
  MobilKit.on('mk:formerror', function (e) { MobilKit.toast('No se pudo enviar', { type: 'danger' }); });
</script>
```

- `event.detail.data` es un `FormData`: usa `data.get('campo')`, `data.getAll('campo')`, `data.forEach(...)`, etc.
- Los botones `type="reset"` y `type="button"` funcionan de forma nativa.
- La validación HTML5 nativa (required, pattern, type="email", etc.) se ejecuta antes del `submit`; si falla, no se lanza nada.
- Para enviar un formulario gestionado de forma nativa: añade `data-mk-native="true"` o quita `mk-form` / `data-mk-form` / `data-mk-ajax`.

## 12. Colapsables

Se usa el elemento nativo `<details>` con la clase `.mk-collapse` (sin JavaScript obligatorio):

```html
<details class="mk-collapse" open>
  <summary>¿Cómo funciona el colapsable?</summary>
  <div class="mk-collapse-body">
    Es un <code>&lt;details&gt;</code> nativo con la clase <code>mk-collapse</code>.
    Se abre y cierra solo, con teclado y accesibilidad incluidos.
  </div>
</details>
```

- `<summary>` es la cabecera pulsable; el chevron se dibuja automáticamente con CSS y rota 180° cuando está abierto (sin el marcador nativo).
- `.mk-collapse-body` da el padding y color atenuado al contenido.
- `open` deja el colapsable abierto inicialmente.
- Al abrir o cerrar se emite **`mk:collapsible`** con `{ el, open }`.
- Puedes anidar colapsables, botones, listas o campos dentro del cuerpo.

## 13. Paneles y bottom sheet

Los paneles son capas que se deslizan desde un borde. Se colocan **fuera de las páginas**, directamente dentro de `<body>`.

```html
<!-- Panel lateral izquierdo (por defecto) -->
<aside class="mk-panel" id="menu" aria-label="Menú">
  <div class="mk-row mk-between">
    <span class="mk-chip mk-chip-accent" data-icon="palette">MobilKit</span>
    <button type="button" class="mk-btn mk-btn-icon mk-btn-sm mk-btn-soft"
            data-mk-close-panel data-icon="close" aria-label="Cerrar"></button>
  </div>
  <h2 class="mk-panel-title">Menú</h2>
  <ul class="mk-list">
    <li><a class="mk-list-item" href="#home" data-icon="home">Inicio</a></li>
    <li><a class="mk-list-item" href="#ajustes" data-icon="settings">Ajustes</a></li>
  </ul>
</aside>

<!-- Bottom sheet -->
<aside class="mk-panel mk-panel-bottom" id="sheet" aria-label="Compartir">
  <h2 class="mk-panel-title">Compartir</h2>
  <p class="mk-card-text">Contenido del panel inferior.</p>
  <button type="button" class="mk-btn mk-btn-primary mk-btn-block" data-mk-close-panel>Listo</button>
</aside>
```

Variantes:

| Clase | Efecto |
|---|---|
| `mk-panel` | Panel lateral izquierdo de `min(84vw, 332px)`. Fondo semitransparente con desenfoque, borde derecho, scroll interno y safe areas. Oculto por defecto (`.mk-open` lo muestra). |
| `mk-panel-right` | Panel lateral derecho (se desliza desde la derecha). |
| `mk-panel-bottom` | Bottom sheet: ocupa todo el ancho, sube desde abajo, esquinas superiores redondeadas, altura máxima 82vh y un tirador visual arriba. |
| `mk-panel-solid` | Fondo opaco sin desenfoque. |
| `mk-panel-title` | Título de 19 px en negrita. |
| `mk-open` | Clase de estado que añade/quita el JS al abrir/cerrar. |
| `mk-backdrop` | Fondo atenuado compartido (lo crea el JS una sola vez y lo añade a `<body>`). No lo escribas a mano. |

Abrir y cerrar:

```html
<!-- Abrir desde cualquier botón, enlace, chip, tarjeta… -->
<button type="button" class="mk-btn mk-btn-glass mk-btn-primary" data-mk-panel="#menu" data-icon="menu">Abrir menú</button>

<!-- Cerrar desde dentro -->
<button type="button" class="mk-btn mk-btn-soft" data-mk-close-panel>Cerrar</button>
```

```js
MobilKit.openPanel('#menu');      // también acepta '.clase', '[atributo]', 'id' o un elemento DOM
MobilKit.openPanel('#sheet');
MobilKit.closePanel();
```

- `data-mk-panel="#menu"` acepta `#id`, `.clase`, `[atributo]`, `id` sin `#` o el selector que quieras; si el atributo está vacío usa el `href` del elemento.
- Se cierra al pulsar el fondo atenuado (`.mk-backdrop`), al pulsar un elemento con `data-mk-close-panel`, con la tecla `Escape` o con `MobilKit.closePanel()`.
- Al cerrar se emite `mk:panelclose`; al abrir, `mk:panelopen` (ambos con `{ panel }`).
- Abrir un panel cierra el panel abierto y cualquier diálogo abierto; abrir un diálogo cierra el panel. Navegar a otra página también cierra paneles y diálogos.
- Los enlaces a páginas dentro de un panel funcionan con normalidad: al navegar, el panel se cierra.
- Accesibilidad: el JS mantiene `aria-hidden="true"`/`"false"` en el panel. Añade `aria-label` o `aria-labelledby` al panel.
- Solo hay un panel abierto a la vez.

## 14. Diálogos

```html
<div class="mk-dialog" id="confirmar" role="dialog" aria-modal="true" aria-labelledby="confirmarTitulo">
  <div class="mk-dialog-card">
    <h3 class="mk-dialog-title" id="confirmarTitulo">¿Eliminar elemento?</h3>
    <p class="mk-dialog-text">Esta acción no se puede deshacer.</p>
    <div class="mk-dialog-actions">
      <button type="button" class="mk-btn mk-btn-soft" data-mk-close-dialog>Cancelar</button>
      <button type="button" class="mk-btn mk-btn-danger" data-icon="trash" data-mk-close-dialog>Eliminar</button>
    </div>
  </div>
</div>
```

| Clase | Uso |
|---|---|
| `mk-dialog` | Superposición fija a pantalla completa con fondo oscuro desenfocado, centrado del contenido; oculta hasta recibir `.mk-open`. |
| `mk-dialog-card` | Tarjeta del diálogo (máx. 400 px, superficie del tema, radio 28 px, sombra). Añade `mk-glass` si la quieres de cristal. |
| `mk-dialog-title` | Título del diálogo. |
| `mk-dialog-text` | Texto descriptivo atenuado. |
| `mk-dialog-actions` | Fila de botones alineados a la derecha (se envuelven si no caben). |
| `mk-open` | Estado que añade/quita el JS. |

Abrir y cerrar:

```html
<!-- Abrir (el botón que quieras; muy típico en un FAB) -->
<button type="button" class="mk-fab mk-fab-primary" data-mk-dialog="#confirmar" data-icon="plus" aria-label="Crear"></button>
<!-- Cerrar -->
<button type="button" data-mk-close-dialog>Cancelar</button>
```

```js
MobilKit.openDialog('#confirmar');
MobilKit.closeDialog();
```

- Se cierra al pulsar fuera de la tarjeta (sobre la superposición `.mk-dialog`), con `Escape`, con cualquier elemento `data-mk-close-dialog` o con `MobilKit.closeDialog()`.
- Eventos: `mk:dialogopen` y `mk:dialogclose` con `{ dialog }`.
- Solo hay un diálogo abierto a la vez. Abrir un diálogo cierra el panel abierto.
- Los botones de acción suelen llevar `data-mk-close-dialog`; si además quieren hacer algo, añade tu propio listener (o `onclick`): el cierre del diálogo no impide tu código.

## 15. Toasts

Notificaciones breves que aparecen abajo y desaparecen solas (o al tocarlas).

```js
MobilKit.toast('Cambios guardados');                              // 2,6 s por defecto
MobilKit.toast('¡Enviado!', { type: 'success' });
MobilKit.toast('Algo salió mal', { type: 'danger', duration: 4000 });
MobilKit.toast('Aviso importante', { duration: 0 });              // no se cierra hasta tocarlo
```

- `MobilKit.toast(mensaje, opciones)` crea (si no existe) la región `.mk-toast-region` al final de `<body>`, añade un `.mk-toast` y devuelve el elemento.
- Opciones:
  - `duration`: milisegundos visibles. Por defecto `2600`. Si es mayor que 0 se aplica un mínimo de 600 ms; con `0` (o negativo) no se cierra automáticamente.
  - `type`: `'success'`, `'danger'`, `'warning'` o `'info'`. Añade la clase `mk-toast-success`, `mk-toast-danger`, `mk-toast-warning` o `mk-toast-info`, que tiñe el fondo y el borde con el color semántico correspondiente.
- Al tocar el toast se cierra con una animación de salida (`.mk-leaving`).
- Se apilan en columna desde abajo, centrados, con `role="status"` y `aria-live="polite"` en la región.
- Como usan `position: fixed` y `z-index: 1200`, se ven por encima de páginas, paneles y diálogos.

## 16. Progreso

```html
<div class="mk-progress">
  <div class="mk-progress-bar" style="--mk-progress: 72%"></div>
</div>
```

- `.mk-progress`: pista de 8 px de alto con las esquinas redondeadas y el fondo de superficie.
- `.mk-progress-bar`: relleno degradado con el acento del tema y resplandor. Su ancho es la variable `--mk-progress` (por defecto `50%`), con transición suave.
- Para actualizarla desde JS: `barra.style.setProperty('--mk-progress', '85%')`.

## 17. Utilidades, tipografía y layout

### Tipografía

| Clase | Efecto |
|---|---|
| `mk-h1` | Título principal fluido (`clamp(26px, 7vw, 36px)`), muy grueso, con interletra reducida. |
| `mk-h2` | Subtítulo de 22 px. |
| `mk-h3` | Subtítulo de 17 px. |
| `mk-small` | Texto de 13 px. |
| `mk-muted` | Color de texto atenuado del tema. |
| `mk-center` | Texto centrado. |
| `mk-mono` | Tipografía monoespaciada (código, ejemplos, valores). |
| `mk-gradient-text` | Texto con degradado del acento al violeta (el color de fondo se recorta al texto). |
| `mk-section` | Encabezado de sección en mayúsculas, pequeño, atenuado y con separación superior (28 px arriba, 10 px abajo). |
| `mk-hidden` | `display: none !important`. |

### Layout

| Clase | Efecto |
|---|---|
| `mk-row` | Fila flex con `flex-wrap: wrap`, elementos centrados verticalmente y `gap: 8px`. |
| `mk-nowrap` | Se añade a `mk-row` para no permitir salto de línea (`mk-row mk-nowrap`). |
| `mk-between` | En una fila: `justify-content: space-between`. |
| `mk-center-row` | En una fila: `justify-content: center`. |
| `mk-col` | Columna flex con `gap: 10px`. |
| `mk-grow` | `flex: 1 1 auto; min-width: 0` (ocupa el espacio restante; imprescindible para textos que deben encoger). |
| `mk-grid` | Rejilla responsive: `auto-fit` con columnas mínimas de 150 px y `gap: 12px`. |
| `mk-mt` / `mk-mb` | Margen superior / inferior de 16 px. |
| `mk-mt-sm` / `mk-mb-sm` | Margen superior / inferior de 8 px. |
| `mk-dot` | Punto de color de 10 px (color con `background` en línea o con tus clases). |

### Superficies y texto seleccionable

- **`mk-glass`**: convierte cualquier superficie (`.mk-card`, `.mk-dialog-card`, `.mk-panel`, `.mk-toast`…) en cristal esmerilado: fondo semitransparente con `color-mix`, `backdrop-filter: blur(var(--mk-blur))`, borde claro y brillo interior. Se define al final del CSS para teñir también las tarjetas de diálogo. Ejemplos:

```html
<div class="mk-card mk-glass">Tarjeta de cristal</div>
<div class="mk-dialog-card mk-glass">Diálogo de cristal</div>
<aside class="mk-panel mk-glass">Panel de cristal</aside>
```

- **Texto seleccionable**: por defecto MobilKit desactiva la selección de texto (como una app nativa) para evitar selecciones accidentales al pulsar. El texto dentro de `.mk-content`, los campos de formulario, `[contenteditable]`, las islas `data-mk-island` y cualquier elemento con `data-mk-selectable` sí es seleccionable. Si quieres seleccionar un bloque concreto: `<p data-mk-selectable>…</p>`.
- **Ripple**: activo en `.mk-btn`, `.mk-fab`, `.mk-tab`, `.mk-list-item` y `.mk-chip`. Desactívalo con `data-mk-ripple="false"` en el elemento o en `<html>`.

## 18. Integración con librerías externas

MobilKit no tiene dependencias y no obliga a nada: puedes añadir jQuery, Chart.js, Leaflet, Swiper, CodeMirror, Tone.js, Alpine.js o cualquier otra librería. Para que la convivencia sea limpia:

1. **Prefijo `mk-`**: todas las clases del framework empiezan por `mk-`, y todas sus variables CSS por `--mk-`. No chocan con las de otras librerías.
2. **Un solo global**: `window.MobilKit`. No hay más variables globales (todo el código va dentro de una IIFE en modo estricto).
3. **Islas (`data-mk-island`)**: marca con `data-mk-island` (en cualquier elemento HTML) la zona donde vive la librería externa. Dentro de una isla, MobilKit **no hace nada**:
   - No intercepta clics de enlaces, botones, `data-mk-panel`, `data-mk-dialog`, etc. (los enlaces `<a href="#...">` se comportan de forma nativa; si quieres navegar con MobilKit desde código, llama a `MobilKit.go(...)`).
   - No intercepta el envío de formularios (aunque tengan `mk-form`): se envían de forma nativa.
   - No añade la onda (ripple) al pulsar.
   - No bloquea el pinch-zoom ni los gestos táctiles.
   - El texto vuelve a ser seleccionable.
4. **Gestos nativos (`data-mk-gestures="native"`)**: sin necesidad de aislar toda la zona, este atributo desactiva solo el bloqueo de gestos (pinch-zoom, gestos de Safari iOS) en ese contenedor y sus hijos. Si lo pones en `<html>`, los gestos nativos quedan permitidos en toda la app (útil si quitas `user-scalable=no` del viewport).
5. **Formularios no gestionados**: si un formulario no tiene `mk-form`, `data-mk-form` ni `data-mk-ajax="true"` (y no está dentro de una isla), MobilKit no lo toca; se envía de forma nativa.
6. **Inicialización**: los scripts de terceros suelen buscar sus nodos al cargar. Si cargas MobilKit y la librería con `defer`/al final del body no hay problema; para contenido creado dinámicamente o páginas cargadas por AJAX, inicializa la librería cuando corresponda. `MobilKit.ready(fn)` ejecuta `fn` cuando MobilKit ya arrancó (o de inmediato si ya estaba listo):

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="js/mobilkit.min.js"></script>
<script>
  MobilKit.ready(function (mk) {
    var canvas = document.getElementById('grafico');
    var chart = new Chart(canvas, {
      type: 'bar',
      data: { labels: ['Ene', 'Feb', 'Mar'], datasets: [{ label: 'Ventas', data: [12, 19, 7], backgroundColor: '#60a5fa' }] },
      options: { responsive: true, maintainAspectRatio: false }
    });

    // Si quieres adaptar la librería al tema de MobilKit:
    mk.on('mk:themechange', function (e) {
      var acc = getComputedStyle(document.documentElement).getPropertyValue('--mk-rgb-accent').trim();
      chart.data.datasets[0].backgroundColor = 'rgb(' + acc + ')';
      chart.update();
    });
  });
</script>
```

```html
<div class="mk-card mk-glass">
  <h3 class="mk-h3">Ventas</h3>
  <div data-mk-island data-mk-gestures="native" style="height: 260px; position: relative">
    <canvas id="grafico"></canvas>
  </div>
</div>
```

- La altura del gráfico va en el contenedor (Chart.js con `maintainAspectRatio: false`), no en el canvas.
- Puedes usar utilidades de MobilKit alrededor de la isla (`.mk-card`, `.mk-glass`) y estilos propios dentro.
- **CSS propio**: el reset de MobilKit afecta a `html`, `body`, `a`, `img`, `svg`, `video`, títulos (`margin-top: 0` en `h1..h6, p`), `:focus-visible` y la selección de texto. Si eso te molesta en una zona concreta, sobrescribe con tu CSS dentro de la isla (las reglas de MobilKit tienen especificidad baja). Los estilos de componentes solo se aplican si usas sus clases.
- **CSP**: los iconos son imágenes `data:` dentro de `mask-image`; si usas una Content-Security-Policy estricta, permite `img-src 'self' data:`.
- **Eventos**: MobilKit no cancela los eventos DOM nativos de tus controles (salvo el `submit` de los formularios gestionados y el `click` de los elementos de acción `data-mk-*`). `MobilKit.on(...)` escucha eventos `mk:*`; para eventos nativos usa `addEventListener` normal.
- **Páginas dinámicas**: el framework registra automáticamente las `.mk-page` añadidas al DOM, pero no ejecuta los `<script>` que vengan dentro de HTML insertado con `innerHTML` (comportamiento normal del navegador). Inicializa tu librería a mano tras insertar el HTML.

Puedes ver una isla funcionando en la página «Extras» de `demo.html` (sección «Zona abierta a otras librerías»).

## 19. API de JavaScript

Todo se accede a través del objeto global `MobilKit`:

| Miembro | Tipo | Descripción |
|---|---|---|
| `MobilKit.version` | `string` | Versión del framework (`'1.0.0'`). |
| `MobilKit.themes` | `string[]` | Nombres de temas disponibles: `dark`, `light`, `midnight`, `aurora`, `sunset`, `ocean`, `forest`, `neon`. |
| `MobilKit.showPage(target, opciones?)` | función | Muestra una página. `target`: id (`'#home'`, `'home'`) o elemento `.mk-page`. `opciones`: `{ transition, reverse, updateHistory }`. |
| `MobilKit.go(target, opciones?)` | función | Navega a una página (como un enlace) o, si `target` no es una página, asigna `location.hash`. Acepta las mismas opciones que `showPage`. |
| `MobilKit.loadPage(url, transición?)` | `Promise` | Carga un HTML por `fetch`, muestra su primer `.mk-page` y emite `mk:pageload`. Si falla, navega a `url`. |
| `MobilKit.openPanel(selector)` | función | Abre un `.mk-panel`. Acepta `'#id'`, `'.clase'`, `'[atributo]'`, `'id'` o elemento DOM. Cierra el panel o diálogo que estuviera abierto. |
| `MobilKit.closePanel()` | función | Cierra el panel abierto (si hay). |
| `MobilKit.openDialog(selector)` | función | Abre un `.mk-dialog`. Mismos formatos de selector que `openPanel`. Cierra el panel o diálogo anterior. |
| `MobilKit.closeDialog()` | función | Cierra el diálogo abierto (si hay). |
| `MobilKit.setTheme(nombre)` | función | Fija un tema (acepta alias `claro`/`oscuro`), lo guarda si la persistencia está activa, actualiza el icono de los botones de tema, `theme-color` y los `data-mk-theme-set`, emite `mk:themechange` y devuelve el tema normalizado. Un nombre desconocido se normaliza a `dark`. |
| `MobilKit.toggleTheme()` | función | Alterna entre `light` y el último tema oscuro usado. Devuelve el nuevo tema. |
| `MobilKit.getTheme()` | función | Devuelve el tema actual normalizado (`'dark'`, `'light'`, `'ocean'`…). |
| `MobilKit.toast(mensaje, opciones?)` | `HTMLElement` | Muestra un toast. `opciones`: `{ duration, type }`. Devuelve el elemento `.mk-toast`. |
| `MobilKit.on(eventos, handler)` | `function` | Escucha uno o varios eventos (separados por espacios) en `document`. Devuelve una función para dejar de escuchar. |
| `MobilKit.off(eventos, handler)` | función | Deja de escuchar el handler indicado. |
| `MobilKit.emit(nombre, detalle?)` | función | Lanza un `CustomEvent` en `document` (útil para tus propios eventos con el mismo mecanismo). |
| `MobilKit.ready(fn)` | función | Ejecuta `fn(MobilKit)` cuando el framework ya arrancó, o de inmediato si ya estaba listo. |
| `MobilKit.refresh()` | función | Vuelve a registrar las `.mk-page` presentes y reinicializa los `.mk-range`. Útil tras cambios manuales en el DOM. |

Ejemplos:

```js
// Suscripción y cancelación
var quitar = MobilKit.on('mk:pagechange mk:themechange', function (event) {
  console.log(event.type, event.detail);
});
quitar(); // o MobilKit.off('mk:pagechange mk:themechange', handler);

// Eventos propios
MobilKit.on('mi-evento', function (e) { console.log(e.detail); });
MobilKit.emit('mi-evento', { ok: true });

// Navegación
MobilKit.go('#ajustes');
MobilKit.showPage('#ajustes', { transition: 'fade', updateHistory: false });
MobilKit.loadPage('detalle.html', 'slide').then(function () { console.log('lista'); });

// Capas
MobilKit.openPanel('#menu');
MobilKit.openDialog('#confirmar');

// Tema y utilidades
MobilKit.toggleTheme();
MobilKit.toast('Hola', { type: 'info', duration: 1500 });
MobilKit.ready(function (mk) { console.log('MobilKit', mk.version, 'listo'); });
```

- `showPage`, `go`, `loadPage`, `openPanel`, `openDialog`, `setTheme`… no lanzan errores si el selector no existe: simplemente no hacen nada.
- Todas las funciones se pueden llamar desde cualquier script cargado después de `mobilkit.js` (o dentro de `MobilKit.ready`).

## 20. Eventos

| Evento | Cuándo se emite | `event.detail` | ¿Cancelable? |
|---|---|---|---|
| `mk:ready` | El framework termina de arrancar. | `{ version }` | No |
| `mk:pagechange` | Se muestra una página nueva (tras actualizar el estado). | `{ from, to, transition }` (`from` es `null` en la primera) | No |
| `mk:pageload` | `loadPage` inserta una página nueva desde otro HTML. | `{ page, url }` | No |
| `mk:panelopen` | Se abre un panel. | `{ panel }` | No |
| `mk:panelclose` | Se cierra un panel. | `{ panel }` | No |
| `mk:dialogopen` | Se abre un diálogo. | `{ dialog }` | No |
| `mk:dialogclose` | Se cierra un diálogo. | `{ dialog }` | No |
| `mk:themechange` | Cambia el tema (incluido el tema inicial aplicado al arrancar). | `{ theme, mode }` (`mode`: `'light'` o `'dark'`) | No |
| `mk:formsubmit` | Se envía un formulario gestionado. Se lanza **en el formulario** y burbujea. | `{ form, data }` (`data` es `FormData`) | **Sí** (`preventDefault()` cancela el envío y el AJAX) |
| `mk:formsuccess` | Un formulario `data-mk-ajax="true"` recibe una respuesta `ok`. | `{ form, data, response }` (`response`: texto) | No |
| `mk:formerror` | Falla el envío AJAX (red o HTTP no-2xx). | `{ form, data, error }` (`error`: `Error`) | No |
| `mk:collapsible` | Se abre o cierra un `<details class="mk-collapse">`. | `{ el, open }` | No |

- Todos los eventos se emiten en `document` (salvo `mk:formsubmit`, que se emite en el formulario y burbujea), así que puedes escucharlos con `MobilKit.on(...)` o `document.addEventListener(...)`.
- `MobilKit.on` acepta varios nombres separados por espacios y devuelve una función para desuscribirse.
- No escuches estos eventos en `window`: al no burbujear desde `document`, no llegarían.

Ejemplo: adaptar un botón propio al tema:

```js
MobilKit.on('mk:themechange', function (event) {
  console.log('Tema actual:', event.detail.theme, '· modo:', event.detail.mode);
});
```

## 21. Personalización avanzada

### Variables CSS principales

Puedes sobrescribir cualquiera de estas variables en tu propio CSS (cárgalo después de `mobilkit.css` o en un `<style>`):

| Grupo | Variables |
|---|---|
| Tipografía | `--mk-font`, `--mk-font-mono` |
| Radios | `--mk-radius-sm` (10px), `--mk-radius` (16px), `--mk-radius-lg` (22px), `--mk-radius-xl` (28px), `--mk-radius-pill` (999px) |
| Movimiento | `--mk-t-fast` (140ms), `--mk-t` (220ms), `--mk-t-slow` (360ms), `--mk-ease`, `--mk-ease-spring` |
| Layout | `--mk-content-max` (880px; 940px en ≥1024px), `--mk-blur` (18px), `--mk-icon-size` (20px) |
| Superficies del tema | `--mk-bg`, `--mk-surface`, `--mk-surface-2`, `--mk-surface-3`, `--mk-fg`, `--mk-muted`, `--mk-border`, `--mk-border-strong`, `--mk-shadow`, `--mk-shadow-lg` |
| Fondo | `--mk-mesh-1`, `--mk-mesh-2`, `--mk-mesh-3` |
| Cristal | `--mk-glass-bg`, `--mk-glass-bg-2`, `--mk-glass-border`, `--mk-glass-highlight` |
| Neumorfismo | `--mk-neu-bg` (por defecto `--mk-surface`), `--mk-neu-light`, `--mk-neu-dark` |
| Acento del tema | `--mk-rgb-accent`, `--mk-rgb-accent-2` (componentes en formato `r, g, b`) |
| Colores semánticos | `--mk-rgb-primary`, `--mk-rgb-primary-2`, `--mk-rgb-success`, `--mk-rgb-success-2`, `--mk-rgb-warning`, `--mk-rgb-warning-2`, `--mk-rgb-danger`, `--mk-rgb-danger-2`, `--mk-rgb-info`, `--mk-rgb-info-2`, `--mk-rgb-violet`, `--mk-rgb-violet-2`, `--mk-rgb-rose`, `--mk-rgb-rose-2`, `--mk-rgb-neutral`, `--mk-rgb-neutral-2` |
| Botones / FAB | `--mk-btn-rgb`, `--mk-btn-rgb-2`, `--mk-btn-fg`, `--mk-btn-glow` (los definen las clases de color; puedes redefinirlos en tus propios botones) |
| Internas de componentes | `--mk-box-rgb` (color rgb de `.mk-icon-box`), `--mk-toast-rgb` (color rgb de `.mk-toast-*`), `--mk-chevron` (máscara del chevron de `.mk-collapse`), `--mk-icon`, `--mk-icon-size`, `--mk-range-pct` (relleno de `.mk-range`, lo escribe el JS), `--mk-progress` (ancho de `.mk-progress-bar`). Normalmente no necesitas tocarlas, pero puedes: por ejemplo `.mk-icon-box.mi-marca { --mk-box-rgb: 20, 184, 166; }` crea un recuadro de icono con tu color. |

### Ajustar un tema existente

```css
/* Mi versión del tema ocean: fondo más oscuro y acento más cálido */
:root[data-mk-theme="ocean"] {
  --mk-bg: #010b13;
  --mk-surface: #061a28;
  --mk-mesh-1: rgba(56, 189, 248, .30);
  --mk-rgb-accent: 34, 211, 238;
  --mk-rgb-accent-2: 14, 165, 233;
}
```

### Crear un tema nuevo

1. En tu CSS, define los tokens con un valor nuevo de `data-mk-theme`:

```css
:root[data-mk-theme="candy"] {
  --mk-bg: #1a0622;
  --mk-surface: #2a0d35;
  --mk-surface-2: #351245;
  --mk-surface-3: #431a56;
  --mk-fg: #fff0ff;
  --mk-muted: #c9a4d6;
  --mk-mesh-1: rgba(244, 114, 182, .40);
  --mk-mesh-2: rgba(59, 130, 246, .32);
  --mk-mesh-3: rgba(250, 204, 21, .22);
  --mk-rgb-accent: 244, 114, 182;
  --mk-rgb-accent-2: 219, 39, 119;
}
```

2. Registra el nombre en `js/mobilkit.js` (si usas el archivo minificado, en tu copia antes de minificar, o redefine el objeto en tu propio script) añadiendo `candy: '#1a0622'` a `THEME_COLORS`. Solo los nombres registrados ahí pueden aplicarse con `data-mk-theme`, `setTheme()` y `data-mk-theme-set`. Si no quieres tocar el JS, usa como nombre uno de los 8 existentes y redefine sus tokens en CSS.

### Crear un color de botón o FAB propio

Las clases de color solo aportan tokens, así que un color nuevo funciona con todos los estilos automáticamente:

```css
.mk-btn-marca, .mk-fab-marca {
  --mk-btn-rgb: 20, 184, 166;
  --mk-btn-rgb-2: 13, 148, 136;
  --mk-btn-fg: #ffffff;
  --mk-btn-glow: rgba(20, 184, 166, .5);
}
```

```html
<button class="mk-btn mk-btn-marca">Sólido</button>
<button class="mk-btn mk-btn-glass mk-btn-marca">Glass</button>
<button class="mk-btn mk-btn-neu mk-btn-marca">Neu</button>
<button class="mk-fab mk-fab-marca" data-icon="plus" aria-label="Añadir"></button>
```

### Otras personalizaciones

- **Radio de los botones**: `.mk-btn { border-radius: 12px; }`.
- **Cristal más o menos intenso**: `:root { --mk-blur: 26px; }`.
- **Ancho máximo del contenido en tablets**: `:root { --mk-content-max: 720px; }`.
- **Ripple global off**: `<html data-mk-ripple="false">`.
- **Sin animaciones para quien lo prefiera**: el CSS ya respeta `@media (prefers-reduced-motion: reduce)` y el JS no añade el ripple en ese caso.
- **Tema claro y contraste**: si personalizas `light`, recuerda ajustar `--mk-fg`, `--mk-muted`, `--mk-border*`, `--mk-shadow*`, `--mk-glass-*` y `--mk-neu-*` (mira los valores de `light` en `css/mobilkit.css` como plantilla).
- **Añadir un tema al `<meta name="theme-color">`**: se actualiza solo con `THEME_COLORS` del JS.

## 22. Preguntas frecuentes

**No se ven los iconos.**
Comprueba que (1) usas `css/mobilkit.min.css` (o `mobilkit.css`) de esta versión, donde los iconos van embebidos; (2) el nombre existe (`data-icon="star"` o `class="mk-icon mk-icon-star"`); (3) el elemento tiene un tamaño: con `data-icon` el icono es el `::before` del elemento, y con `.mk-icon` el propio elemento necesita `width`/`height` si le añades estilos que lo anulen; (4) tu CSP permite `img-src data:`. Un icono dentro de un botón con `display: none` o un contenedor de altura 0 no se verá.

**El tema no se guarda al abrir con `file://`.**
Algunos navegadores restringen `localStorage` en archivos locales o en modo incógnito. MobilKit ignora el error y sigue funcionando, pero la preferencia no persiste. Solución: sirve la app por HTTP(S) o fija el tema con `data-mk-theme` (y `data-mk-persist="false"` si quieres evitar lecturas).

**¿Cómo evito el parpadeo del tema guardado al recargar?**
El tema de `localStorage` se aplica al arrancar el JS (al final del `<body>`), así que entre el primer pintado y el arranque puede verse el tema del HTML. Para pintarlo desde el principio, añade este script en `<head>` **antes** del `<link>` del CSS:

```html
<script>
  try {
    var temaGuardado = localStorage.getItem('mk-theme');
    if (temaGuardado) document.documentElement.setAttribute('data-mk-theme', temaGuardado);
  } catch (error) { /* sin almacenamiento */ }
</script>
<link rel="stylesheet" href="css/mobilkit.min.css">
```

Si usas `data-mk-persist="false"`, no lo añadas.

**El tema cambia solo o no obedece al sistema.**
MobilKit no tiene en cuenta el tema del sistema: no hay `prefers-color-scheme` en el CSS ni en el JS. El tema solo cambia con `data-mk-theme`, `data-mk-theme-toggle`, `data-mk-theme-set`, `MobilKit.setTheme()` o `MobilKit.toggleTheme()`. Si al recargar aparece otro tema, es por la preferencia guardada en `localStorage` (`mk-theme`); usa `data-mk-persist="false"` o borra las claves `mk-theme` y `mk-theme-last-dark`.

**Al pulsar un enlace no ocurre nada.**
Revisa que: el `href` sea `#id` y exista una `.mk-page` con ese `id`; el enlace no esté dentro de `[data-mk-island]`; no tenga `download`, `rel="external"`, `target`, `data-mk-ajax="false"` ni un esquema como `https:` (esos se dejan pasar de forma nativa).

**Hago clic en un enlace y recarga toda la página.**
Lo más probable es que sea un enlace con `data-mk-ajax="true"` que no apunta a una página existente y la carga ha fallado (no hay servidor, o el HTML no tiene `.mk-page`), por lo que `loadPage` navega de forma normal. Revisa la consola/red.

**El formulario no emite `mk:formsubmit`.**
El formulario debe tener `class="mk-form"`, `data-mk-form` o `data-mk-ajax="true"`, y no estar dentro de `[data-mk-island]`. Si es un formulario cualquiera sin esas marcas, se envía de forma nativa y no emite eventos.

**El panel o diálogo no se cierra.**
El fondo atenuado cierra paneles; el overlay del diálogo se cierra al pulsar fuera de la tarjeta; `Escape` cierra primero el diálogo y luego el panel. Dentro puedes usar `data-mk-close-panel` / `data-mk-close-dialog`. Si el panel se abrió con `MobilKit.openPanel`, se cierra con `MobilKit.closePanel`. Asegúrate de que el panel/diálogo está fuera de `.mk-page` (si está dentro de una página inactiva no se verá).

**La página no hace scroll.**
Cada `.mk-page` necesita un hijo `.mk-content` que es quien desplaza. El `body` no hace scroll. No pongas `overflow: hidden` en `.mk-content` ni alturas fijas que impidan el scroll.

**`mk-btn-glass` no muestra el desenfoque.**
`backdrop-filter` necesita algo detrás que se vea a través del botón. Si el botón está sobre un color plano, solo se verá el tinte translúcido (que es el comportamiento esperado). Si el navegador no soporta `backdrop-filter`, se ve el tinte plano.

**¿Funciona sin JavaScript?**
El CSS y los `<details>` funcionan, pero la navegación multipágina, los paneles, los diálogos, el cambio de tema, los rangos animados, los toasts y los formularios gestionados necesitan JavaScript. La app está pensada para llevar `mobilkit.min.js`.

**¿Puedo usar React, Vue, Svelte o Angular con MobilKit?**
Sí, siempre que dejes que MobilKit controle el DOM de las páginas y las capas, o que inicialices tus componentes dentro de islas. La vía más sencilla es usar MobilKit como capa de presentación en HTML estático y montar los componentes de tu framework dentro de `<div data-mk-island>` (y llamar a `MobilKit.refresh()` si añades páginas nuevas). Ten en cuenta que los frameworks que reescriben el DOM pueden eliminar las clases de estado (`.mk-active`, `.mk-open`, `.mk-leaving`, `.mk-ripple`) que gestiona MobilKit.

## 23. Ejemplo completo

Una app de notas con dos páginas (Inicio y Ajustes), navbar glass, tabbar, panel lateral, diálogo, formulario gestionado con toast y cambio de tema:

```html
<!DOCTYPE html>
<html lang="es" data-mk-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#070a14">
  <title>Notas · MobilKit</title>
  <link rel="stylesheet" href="css/mobilkit.min.css">
</head>
<body>

  <!-- ============ PÁGINA: INICIO ============ -->
  <section class="mk-page" id="inicio">
    <header class="mk-navbar">
      <div class="mk-navbar-inner">
        <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-panel="#menu" data-icon="menu" aria-label="Menú"></button>
        <h1 class="mk-navbar-title">Notas</h1>
        <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>
      </div>
    </header>

    <main class="mk-content mk-has-fab">
      <div class="mk-card mk-card-hero">
        <span class="mk-chip mk-chip-accent mk-mb-sm" data-icon="edit">MobilKit v1.0.0</span>
        <h2 class="mk-h2">Mis notas</h2>
        <p class="mk-card-text">Pulsa el botón + para añadir una nota.</p>
      </div>

      <h3 class="mk-section">Últimas notas</h3>
      <ul class="mk-list" id="listaNotas">
        <li>
          <div class="mk-list-item" data-icon="bookmark">
            <span class="mk-grow">
              <span class="mk-list-title">Bienvenido a Notas</span>
              <span class="mk-list-sub">Creada con MobilKit</span>
            </span>
          </div>
        </li>
      </ul>
    </main>

    <nav class="mk-tabbar" aria-label="Principal">
      <a class="mk-tab" href="#inicio" data-icon="home">Inicio</a>
      <a class="mk-tab" href="#ajustes" data-icon="settings">Ajustes</a>
    </nav>

    <button type="button" class="mk-fab mk-fab-primary" data-mk-dialog="#dlgNota" data-icon="plus" aria-label="Nueva nota"></button>
  </section>

  <!-- ============ PÁGINA: AJUSTES ============ -->
  <section class="mk-page" id="ajustes">
    <header class="mk-navbar">
      <div class="mk-navbar-inner">
        <a href="#inicio" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-back data-icon="back" aria-label="Atrás"></a>
        <h1 class="mk-navbar-title">Ajustes</h1>
        <button type="button" class="mk-btn mk-btn-icon mk-btn-glass" data-mk-theme-toggle data-icon="sun" aria-label="Cambiar tema"></button>
      </div>
    </header>

    <main class="mk-content">
      <div class="mk-card mk-col">
        <div class="mk-row mk-between">
          <div>
            <div class="mk-card-title">Modo compacto</div>
            <p class="mk-card-text">Ejemplo de interruptor.</p>
          </div>
          <label class="mk-switch">
            <input type="checkbox" id="compacto">
            <span class="mk-switch-track"></span>
          </label>
        </div>

        <div class="mk-field">
          <label class="mk-label" for="tamano">Tamaño de letra</label>
          <div class="mk-range-row">
            <input class="mk-range" id="tamano" type="range" min="12" max="24" value="16">
            <output>16</output>
          </div>
        </div>
      </div>

      <h3 class="mk-section">Tema</h3>
      <div class="mk-card">
        <div class="mk-row">
          <button type="button" class="mk-chip" data-mk-theme-set="dark">Dark</button>
          <button type="button" class="mk-chip" data-mk-theme-set="aurora">Aurora</button>
          <button type="button" class="mk-chip" data-mk-theme-set="sunset">Sunset</button>
          <button type="button" class="mk-chip" data-mk-theme-set="ocean">Ocean</button>
          <button type="button" class="mk-chip" data-mk-theme-set="neon">Neon</button>
          <button type="button" class="mk-chip" data-mk-theme-set="light">Light</button>
        </div>
      </div>
    </main>

    <nav class="mk-tabbar" aria-label="Principal">
      <a class="mk-tab" href="#inicio" data-icon="home">Inicio</a>
      <a class="mk-tab" href="#ajustes" data-icon="settings">Ajustes</a>
    </nav>
  </section>

  <!-- ============ CAPAS GLOBALES ============ -->
  <aside class="mk-panel" id="menu" aria-label="Menú">
    <div class="mk-row mk-between">
      <span class="mk-chip mk-chip-accent" data-icon="edit">Notas</span>
      <button type="button" class="mk-btn mk-btn-icon mk-btn-sm mk-btn-soft" data-mk-close-panel data-icon="close" aria-label="Cerrar"></button>
    </div>
    <h2 class="mk-panel-title">Menú</h2>
    <ul class="mk-list">
      <li><a class="mk-list-item" href="#inicio" data-icon="home">Inicio</a></li>
      <li><a class="mk-list-item" href="#ajustes" data-icon="settings">Ajustes</a></li>
    </ul>
  </aside>

  <div class="mk-dialog" id="dlgNota" role="dialog" aria-modal="true" aria-labelledby="dlgNotaTitulo">
    <div class="mk-dialog-card mk-glass">
      <h3 class="mk-dialog-title" id="dlgNotaTitulo">Nueva nota</h3>
      <form class="mk-form" id="formNota">
        <div class="mk-field">
          <label class="mk-label" for="textoNota">Texto</label>
          <input class="mk-input" id="textoNota" name="texto" placeholder="Escribe tu nota" required>
        </div>
        <div class="mk-dialog-actions">
          <button type="button" class="mk-btn mk-btn-soft" data-mk-close-dialog>Cancelar</button>
          <button type="submit" class="mk-btn mk-btn-primary" data-icon="check">Guardar</button>
        </div>
      </form>
    </div>
  </div>

  <script src="js/mobilkit.min.js"></script>
  <script>
    // Al enviar el formulario del diálogo, añadimos la nota a la lista
    MobilKit.on('mk:formsubmit', function (event) {
      var form = event.detail.form;
      if (form.id !== 'formNota') return;

      var texto = String(event.detail.data.get('texto') || '').trim();
      if (!texto) return;

      var item = document.createElement('li');
      var row = document.createElement('div');
      row.className = 'mk-list-item';
      row.setAttribute('data-icon', 'bookmark');
      var wrap = document.createElement('span');
      wrap.className = 'mk-grow';
      var title = document.createElement('span');
      title.className = 'mk-list-title';
      title.textContent = texto;
      var sub = document.createElement('span');
      sub.className = 'mk-list-sub';
      sub.textContent = 'Hace un momento';
      wrap.append(title, sub);
      row.append(wrap);
      item.append(row);
      document.getElementById('listaNotas').prepend(item);

      form.reset();
      MobilKit.closeDialog();
      MobilKit.toast('Nota guardada', { type: 'success' });
    });

    // El rango de Ajustes guarda su valor cuando el usuario lo suelta
    document.getElementById('tamano').addEventListener('change', function () {
      try { localStorage.setItem('notas-tamano', this.value); } catch (error) { /* sin almacenamiento */ }
      MobilKit.toast('Tamaño guardado: ' + this.value, { type: 'info' });
    });
  </script>
</body>
</html>
```

Notas del ejemplo:

- El FAB abre el diálogo con `data-mk-dialog="#dlgNota"`.
- El formulario del diálogo usa `mk-form`: MobilKit intercepta el envío, emite `mk:formsubmit`, y nuestro listener crea la nota, resetea el formulario, cierra el diálogo y muestra un toast de éxito.
- Cambiar de página cierra automáticamente paneles y diálogos.
- Los chips de tema usan `data-mk-theme-set` y se marcan solos con `.mk-active`.
- La tabbar resalta el tab de la página activa sin código extra.
- El rango de Ajustes ilustra el evento nativo `change`: el relleno y el `<output>` ya los actualiza MobilKit; tu código guarda el valor y muestra un toast.

---

¿Dudas o algo no cuadra? Revisa también [CARACTERISTICAS.md](CARACTERISTICAS.md), el [CHANGELOG](../CHANGELOG.md) y la [guía para contribuir](../CONTRIBUTING.md). Si vas a modificar el framework, en `tests/` están el minificador y las pruebas automatizadas (ver [tests/README.md](../tests/README.md)).
