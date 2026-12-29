# Política de seguridad

## Versiones con soporte

| Versión | Soporte de seguridad |
|---|---|
| 1.0.x | Sí |
| 0.2.x y anteriores | No |

## Cómo informar de una vulnerabilidad

**No abras un issue público con los detalles de la vulnerabilidad.**

1. Usa el formulario privado de GitHub: en la pestaña **Security** del repositorio, entra en **Advisories** → **Report a vulnerability**.
2. Si no está disponible, contacta en privado con la persona mantenedora ([@elemyzh](https://github.com/elemyzh)) indicando «Seguridad MobilKit».

Incluye siempre que puedas:

- Descripción del problema y del impacto (qué se consigue explotarlo).
- Pasos para reproducirlo con un ejemplo mínimo (HTML/CSS/JS).
- Versiones afectadas (`MobilKit.version`, archivos `.min` utilizados).
- Navegador, versión y dispositivo.
- Mitigación o corrección sugerida, si la conoces.

## Alcance

- `js/mobilkit.js` y `js/mobilkit.min.js`.
- `css/mobilkit.css` y `css/mobilkit.min.css` (incluye los iconos embebidos).
- Las demos `demo.html` y `ejemplo.html` y las plantillas de `.github/`.

Quedan fuera de alcance:

- Vulnerabilidades en librerías de terceros que integres dentro de una isla `data-mk-island`.
- Contenido o HTML que tú mismo inyectes en tus páginas.
- Ataques de ingeniería social o denegación de servicio triviales.

## Consideraciones sobre el modelo de seguridad

- MobilKit **no tiene dependencias en producción**, no usa `eval`, no carga scripts, fuentes ni hojas de estilo externas y no envía datos a servidores de terceros.
- La carga de páginas (`MobilKit.loadPage` / `data-mk-ajax="true"`) descarga HTML de la URL que tú indiques y lo analiza con `DOMParser` para insertar su `.mk-page`; los formularios AJAX envían los datos a la URL de su atributo `action`. Usa solo orígenes de tu confianza.
- La librería no implementa autenticación ni cifrado propios: la seguridad de la app depende de tu servidor y del contexto HTTPS en el que la publiques.
- Los archivos de `tests/` (`esbuild`, `jsdom`) son herramientas de desarrollo y no forman parte de la app distribuida.

## Proceso

- Confirmaremos la recepción del informe en un plazo orientativo de 2–3 días laborables (mejor esfuerzo, proyecto mantenido en tiempo libre).
- Investigaremos, pediremos aclaraciones si hacen falta y coordinaremos contigo la corrección y la divulgación.
- Cuando haya una corrección, se publicará un aviso de seguridad de GitHub y una entrada en [CHANGELOG.md](CHANGELOG.md), y se te acreditará salvo que prefieras permanecer en el anonimato.

Gracias por ayudar a mantener MobilKit seguro para todo el mundo.
