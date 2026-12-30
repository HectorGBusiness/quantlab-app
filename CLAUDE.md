# Thor (antes QuantLab), app web para iPhone

Pantallas de un simulador de mercados con dinero ficticio. HTML, CSS y JavaScript sin compilación. GitHub Pages publica la rama `main`.

- `index.html`: armazón y política de seguridad (CSP). `config.js`: dirección pública del servidor.
- `app.js`: datos, navegación y pantallas (objeto `P`). `graficos.js`: indicadores y gráficos. `asistente.js`: respuestas con reglas. `equipo.js`: pantallas de los diez agentes y el auditor. `resultados.js`: ganancias y pérdidas (`Res`). La cartera principal es la de los diez agentes; las meme coins van aparte y no se suman a ella. `simbolos.js`: iconos dibujados de cada activo; los de las meme coins salen del nombre, a propósito, porque un logotipo se copia con facilidad.
- `estilo.css`: colores y piezas. `sw.js`: funcionamiento sin conexión. `graficos-lib.js`: Lightweight Charts 5 (Apache 2.0), no editar.

El motor, la base de datos y la API viven en Supabase y su código no está aquí. La app solo puede usar las rutas que ya existen.

## Reglas
1. Trabaja siempre en una rama y abre una propuesta (PR). No publiques en `main` sin el sí del usuario.
2. Nunca pongas claves, códigos, datos personales ni resultados del usuario en este repositorio: es público.
3. Todo texto externo se escapa con la plantilla `h`. No uses `innerHTML` con datos sin ella.
4. No añadas funciones que operen con dinero real ni que cambien límites de riesgo.
5. Distingue siempre lo real de lo simulado y no presentes el asistente como un modelo de lenguaje.
6. Español sencillo. Comprueba a 375 y 430 px de ancho, sin desbordes, con `node --check` en cada archivo tocado.
7. Los totales salen de los datos agregados del servidor, nunca de sumar la lista, que solo trae las últimas operaciones.
8. Al cambiar archivos, sube a la vez el número de `V` en `sw.js` y el `?v=` de todos los archivos de `index.html`: sin eso, durante unos 10 minutos se mezclan archivos viejos y nuevos y la app falla. Para deshacer una versión, revierte su commit.
