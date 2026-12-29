# Contribuir a MobilKit

¡Gracias por querer mejorar MobilKit! Este proyecto es un framework táctil para apps web hecho con HTML, CSS y JavaScript nativo, sin dependencias en producción. Cualquier aporte —código, documentación, pruebas, iconos o una demo nueva— es bienvenido.

Al participar, aceptas cumplir el [Código de conducta](CODE_OF_CONDUCT.md).

## Antes de abrir un issue o un pull request

- Busca primero en los issues existentes por si tu tema ya está reportado.
- Para **errores**, usa la plantilla de reporte de error e incluye pasos para reproducir, navegador/dispositivo y un fragmento mínimo de código.
- Para **ideas o cambios grandes** (nuevos componentes, cambios de API, nuevos temas), abre primero un issue de propuesta para acordar el enfoque antes de escribir código.
- Los problemas de **seguridad** no se reportan en issues públicos: sigue [SECURITY.md](SECURITY.md).

## Principios del proyecto

1. **Cero dependencias en producción.** Solo HTML, CSS y JavaScript nativo. No se añaden librerías, fuentes externas, CDN ni pasos de compilación para usar el framework.
2. **Prefijo `mk-`.** Clases `mk-*`, atributos `data-mk-*`, variables `--mk-*` y un único global `MobilKit`. No se contaminan estilos globales ni el espacio de nombres de quien usa el framework.
3. **Sin tema automático.** No se consulta `prefers-color-scheme` para colores; el único `matchMedia` permitido es `(prefers-reduced-motion: reduce)`.
4. **Móvil y tablet primero, accesible.** Áreas táctiles cómodas, foco visible, controles nativos, `aria-*` correctos y respeto por el movimiento reducido.
5. **Dos versiones de cada archivo.** `css/mobilkit.css` y `js/mobilkit.js` son las fuentes legibles y comentadas; los `.min` **se generan** con `npm run build` y nunca se editan a mano.
6. **Iconos embebidos.** Los iconos son máscaras SVG en data URI dentro del CSS; no se usa un sprite externo. Se usan iconos de [Material Icons](https://fonts.google.com/icons) (Apache 2.0) o propios.
7. **Documentación y pruebas al día.** Un cambio de comportamiento se acompaña de pruebas y de documentación actualizada.

## Preparar el entorno

Requisitos: **Node.js 22.22+** (probado con Node 26; `jsdom` 31 pide `^22.22.2`, `^24.15.0` o `>=26`). No hace falta instalar nada para *usar* MobilKit; Node solo se necesita para desarrollar y probar.

```bash
git clone https://github.com/elemyzh/MobilKit.git
cd MobilKit/tests
npm install
npm test
```

| Comando (dentro de `tests/`) | Qué hace |
|---|---|
| `npm test` | 31 pruebas de comportamiento con la fuente y con el `.min`, 14 pruebas de integración de las demos y revisión estática del HTML. |
| `npm run test:min` | Solo las pruebas de comportamiento contra `js/mobilkit.min.js`. |
| `npm run build` | Regenera `css/mobilkit.min.css` y `js/mobilkit.min.js` con esbuild. |

Las dependencias (`esbuild` y `jsdom`) son **solo de desarrollo** y viven en `tests/package.json`. No subas `tests/node_modules` ni `package-lock.json` (están en `.gitignore`).

## Estructura del repositorio

```
MobilKit/
├── demo.html            Demo oficial (multipágina, botones, transiciones y tabbar)
├── ejemplo.html         Ejemplo real pequeño (marcador ETECSA)
├── css/                 Hoja de estilos legible y minificada
├── js/                  Framework legible y minificado
├── docs/                Guía de uso (USO.md) y características (CARACTERISTICAS.md)
├── tests/               Pruebas, minificador y fixture (no se usa en producción)
├── CHANGELOG.md         Historial de versiones
├── README.md            Portada del proyecto
└── .github/             Plantillas de issues/PR y flujo de integración continua
```

## Cómo enviar cambios

1. Haz un fork del repositorio y crea una rama desde `main` (`feat/…`, `fix/…`, `docs/…`).
2. Realiza cambios pequeños y enfocados; evita mezclar refactorizaciones con funcionalidad nueva.
3. Añade o actualiza pruebas en `tests/` cuando cambie el comportamiento.
4. Actualiza la documentación afectada (`docs/USO.md`, `docs/CARACTERISTICAS.md`, `README.md`, `CHANGELOG.md`).
5. Ejecuta `npm run build && npm test` dentro de `tests/`. La integración continua también comprueba que los `.min` estén sincronizados con las fuentes.
6. Abre un pull request rellenando la plantilla: explica **qué** cambia, **por qué** y **cómo probarlo**. Si toca interfaz, indica en qué navegador/dispositivo lo probaste.

### Guía de estilo

- **Idioma:** documentación, comentarios y textos de la interfaz en español; identificadores de código en inglés o español coherentes con el resto del archivo.
- **Formato:** 2 espacios, sin tabuladores; comillas simples y punto y coma en JavaScript; UTF-8 y saltos de línea LF (hay `.editorconfig`).
- **CSS:** sigue el orden del archivo (tokens → base → componentes → utilidades → responsive). Usa las variables existentes (`--mk-*`) y define tokens nuevos solo si son reutilizables.
- **JavaScript:** JavaScript moderno compatible con ES2018 dentro de la función autoejecutable existente; sin `eval` ni dependencias; los componentes nuevos emiten eventos `mk:*` si lo necesitan y se documentan en `docs/USO.md`.
- **HTML:** etiquetas semánticas, `aria-label` en botones que solo llevan icono y nunca `href="#"` como botón (usa `<button type="button">`).
- **Commits:** mensajes claros y en imperativo; se recomienda el estilo `feat:`, `fix:`, `docs:`, `test:` o `chore:`.

### Añadir o cambiar componentes

- Actualiza `docs/USO.md` (referencia de clases y atributos) y `docs/CARACTERISTICAS.md` si cambian las capacidades.
- Añade pruebas en `tests/test.mjs` y, si afecta a las demos, en `tests/integration.mjs` y/o `tests/check-html.mjs` (la auditoría estática detecta clases o iconos inexistentes).
- Añade una entrada bajo `[No publicado]` en `CHANGELOG.md` siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
- Si el cambio es visual, pruébalo en un navegador real o dispositivo; jsdom no evalúa el renderizado.
- Los cambios incompatibles de API se estudian antes en un issue y suponen una versión mayor.

### Documentación e idioma

La documentación está en español y GitHub la muestra directamente. Si quieres añadir una traducción (por ejemplo al inglés), abre un issue para coordinar dónde ubicarla.

## Licencia

MobilKit se distribuye bajo licencia [MIT](LICENSE). Al enviar una contribución aceptas que se publique bajo la misma licencia.
