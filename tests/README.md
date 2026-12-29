# Herramientas de desarrollo (opcionales)

Esta carpeta **no forma parte del framework** y no es necesaria para usar MobilKit: la app solo necesita `css/mobilkit.min.css` y `js/mobilkit.min.js`. Aquí viven las herramientas para mantener el proyecto:

| Archivo | Para qué sirve |
|---|---|
| `build.mjs` | Minifica `css/mobilkit.css` → `css/mobilkit.min.css` y `js/mobilkit.js` → `js/mobilkit.min.js` con esbuild. |
| `test.mjs` | Pruebas de comportamiento con jsdom: arranque, temas, navegación, transiciones, paneles, diálogos, formularios, AJAX, rangos, toasts, colapsables, islas, gestos y API. |
| `integration.mjs` | Arranca `demo.html` y `ejemplo.html` con su script de demo y simula clics reales (botones que navegan, tabs, FAB, diálogo, bottom sheet, temas, menú, transiciones, tabbar, isla y enlaces profundos). |
| `check-html.mjs` | Comprobación estática de las demos: clases `mk-*` definidas en el CSS, iconos existentes, destinos de `data-mk-panel`/`data-mk-dialog`, `aria-labelledby`, `label[for]`, enlaces `#` y estructura de cada `.mk-page`. |
| `fixture.html` | Marcado mínimo que usan las pruebas de comportamiento (`test.mjs`): 5 páginas de prueba, panel, bottom sheet, diálogos, rango y formulario. No es una demo. |

## Cómo ejecutarlas

Requieren Node.js 22.22+ (probado con Node 26; `jsdom` 31 pide `^22.22.2`, `^24.15.0` o `>=26`). Instalan dos dependencias **solo para desarrollo** (`esbuild` y `jsdom`):

```bash
cd tests
npm install
npm test          # pruebas con la fuente + con los .min + integración + HTML
npm run test:min  # solo las pruebas contra js/min.js
npm run build     # regenera los .min a partir de las fuentes
```

Sin `npm install`, si ya tienes `esbuild` y `jsdom` disponibles, puedes ejecutar directamente `node test.mjs`, `node integration.mjs`, `node check-html.mjs` o `node build.mjs`.

## Notas

- `test.mjs` usa `jsdom` (sin navegador real): no evalúa el renderizado visual ni `backdrop-filter`, pero sí el DOM, los eventos, el historial, `localStorage`, `FormData` y los estilos en línea que escribe el JS.
- `build.mjs` escribe los archivos con una cabecera de licencia y sin comentarios (salvo la cabecera) ni espacios innecesarios.
- No se guarda `node_modules` ni `package-lock.json` en el repositorio.
- Si añades o cambias componentes, actualiza `docs/USO.md`, `docs/CARACTERISTICAS.md` y `CHANGELOG.md` (en la raíz), y ejecuta `npm run build && npm test`.
- La integración continua (`.github/workflows/ci.yml`) repite estas pruebas en Node 22, 24 y 26 y comprueba que los `.min` estén sincronizados con las fuentes.
