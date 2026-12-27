# Portafolio

Página personal en español (`/`) e inglés (`/en`) cuyo contenido sale de un único JSON. Desde `/admin` se edita, se traduce y se publica. Al guardar se actualizan la página y los dos CV en PDF.

Hecho con Astro, Tailwind CSS y TypeScript. No usa base de datos.

## Puesta en marcha

```sh
npm install
cp .env.example .env     # opcional: solo hace falta para entrar en /admin
npm run dev              # http://localhost:4321
```

| Orden             | Qué hace                                                           |
| :---------------- | :----------------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                                             |
| `npm test`        | Tests                                                              |
| `npm run build`   | Comprueba los tipos y compila en `dist/`                           |
| `npm run preview` | Sirve lo compilado                                                 |

## Contenido

El contenido publicado vive en `DATA_DIR` (`/data` en Docker, `./data` en local):

```text
portfolio.json          todo el contenido
JoseYepezCV.pdf         CV en español, servido en /JoseYepezCV.pdf
JoseYepezCV-en.pdf      CV en inglés, servido en /JoseYepezCV-en.pdf
```

La primera vez, `portfolio.json` se crea a partir de [`src/data/portfolio.json`](src/data/portfolio.json). Desde entonces **manda el del volumen**: cambiar el del repositorio no altera una instalación que ya tiene datos.

Hay dos formas de cambiarlo, ambas en caliente:

- **Panel:** `/admin`.
- **A mano:** edita `portfolio.json` en el volumen. La página lo relee en la siguiente visita. Si queda mal escrito, se sigue sirviendo la última versión buena y el error aparece en el log.

Un texto que cambia con el idioma es un par `{ "es": "…", "en": "…" }`. El resto son valores normales.

| Clave        | Contenido                                                              | Página | CV  |
| :----------- | :--------------------------------------------------------------------- | :----: | :-: |
| `person`     | Nombre, titular, foto, correo, teléfono (solo CV) y web (solo CV)      |   ✓    |  ✓  |
| `intro`      | Presentación                                                           |   ✓    |     |
| `about`      | Párrafos de «Acerca de mí»                                             |   ✓    |     |
| `experience` | Puestos; `start` y `end` en `AAAA-MM`, `end: null` si sigue activo     |   ✓    |  ✓  |
| `projects`   | Proyectos; el primero sale destacado                                   |   ✓    |     |
| `skills`     | Grupos de habilidades                                                  |   ✓    |  ✓  |
| `education`  | Estudios                                                               |   ✓    |  ✓  |
| `interests`  | Intereses                                                              |   ✓    |  ✓  |
| `contact`    | Mensaje de contacto                                                    |   ✓    |     |
| `links`      | Redes                                                                  |   ✓    |     |

Las reglas exactas están en [`src/server/schema.ts`](src/server/schema.ts).

No se guarda historial. Para tener una copia, copia `portfolio.json` o su contenido desde la sección JSON del panel.

## Administración

1. Escribe en un idioma (se elige abajo, en «Escribo en»).
2. **Traducir** rellena el otro idioma en los textos nuevos o cambiados. Lo que ya habías traducido o retocado no se toca.
3. Lee las traducciones: el modelo es pequeño y se equivoca, sobre todo en frases sueltas y términos técnicos.
4. **Guardar y publicar** (o `Ctrl+S`).

La traducción ocurre en tu navegador, con los modelos de Firefox y WebAssembly; no usa la tarjeta gráfica ni servicios externos. La primera vez descarga unos 31 MB por idioma (26 del modelo y 5 del motor) desde este mismo servidor, y el navegador los guarda. La página pública no carga nada de esto.

### Acceso

La página pública no enlaza ni menciona el panel: se llega escribiendo `/admin` en el navegador.

Se entra con el correo y la contraseña de `.env`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`. La contraseña necesita 16 caracteres o más; `openssl rand -hex 16` genera una válida. Si el acceso falla, `docker compose logs` indica qué dato no coincide.

La sesión dura 12 horas. Para cerrar todas las sesiones, cambia la contraseña y vuelve a crear el contenedor con `docker compose up -d`. Tras 10 intentos fallidos en un minuto, el acceso se detiene hasta que pase ese minuto.

## Producción con Docker

```sh
cp .env.example .env     # rellena todas las variables
docker compose up -d --build
```

También se puede desplegar sin construir: cada fusión a `main` comprueba la imagen y la publica en `ghcr.io/joseluis-dev/portfolio`, con el commit como etiqueta (`sha-` y sus 7 primeros caracteres). No hay etiqueta `latest`, así que siempre se elige una versión concreta. La misma imagen sirve para cualquier dominio, porque `SITE_URL` se lee al arrancar.

Si en vez del volumen montas una carpeta del servidor en `/data`, debe pertenecer al uid 1000.

El contenedor escucha solo en `127.0.0.1:${PORT}`, así que necesita delante un proxy con HTTPS (Caddy, nginx, Cloudflare Tunnel…). `SITE_URL` debe ser exactamente la dirección pública: de ella dependen el acceso, las cookies y la comprobación de origen.

Corre sin privilegios, con el sistema de archivos de solo lectura salvo el volumen `/data`, y expone `/health`.

```sh
docker compose cp portfolio:/data/portfolio.json copia.json    # copia de seguridad
docker compose logs -f                                         # errores de contenido o de acceso
```

## Estructura

```text
src/data/portfolio.json   contenido inicial
src/server/               contenido, acceso y CV (solo servidor)
src/server/cv/            generación del PDF y sus fuentes
src/pages/                rutas públicas, /admin, /api y /auth
src/scripts/admin/        editor y traductor
src/components/           secciones de la página
public/models/            modelos de traducción
scripts/fetch-models.mjs  descarga los modelos
```

## Licencias de terceros

- Modelos de `public/models/`: [Firefox Translations](https://github.com/mozilla/firefox-translations-models) de Mozilla, MPL-2.0, sin modificar salvo la compresión. Se actualizan con `node scripts/fetch-models.mjs`.
- Motor de traducción: [Bergamot](https://github.com/browsermt/bergamot-translator), MPL-2.0.
- Fuentes del CV: derivadas de Carlito y Merriweather, OFL 1.1 (ver [`src/server/cv/fonts`](src/server/cv/fonts)).
- Fuentes de la página: Geist, OFL 1.1.
