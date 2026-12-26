---
name: Portafolio de José Yépez
description: Portafolio bilingüe y panel de administración con la paleta de GitHub y la tipografía de Vercel.
colors:
  bg: "#0d1117"
  surface: "#151b23"
  hover: "#1f2630"
  raised: "#262c36"
  input: "#010409"
  line: "#2a313c"
  edge: "#3d444d"
  edge-strong: "#656c76"
  fg: "#f0f6fc"
  fg-2: "#9198a1"
  fg-3: "#868e98"
  go: "#238636"
  go-hover: "#1d7a30"
  act: "#1f6feb"
  act-hover: "#1a60cf"
  done: "#8957e5"
  on-solid: "#ffffff"
  link: "#4493f8"
  open: "#3fb950"
  merged: "#ab7df8"
  wait: "#d29922"
  danger: "#f85149"
  pink: "#db61a2"
  tab: "#f78166"
  link-soft: "#121d2f"
  open-soft: "#12261e"
  merged-soft: "#211e35"
  wait-soft: "#272115"
  danger-soft: "#25171c"
  pink-soft: "#251a26"
  selection: "#1f4378"
  code-key: "#7ee787"
  code-string: "#a5d6ff"
  code-constant: "#79c0ff"
  bg-light: "#ffffff"
  surface-light: "#f6f8fa"
  hover-light: "#eff2f5"
  raised-light: "#e6eaef"
  input-light: "#ffffff"
  line-light: "#dde3e9"
  edge-light: "#d1d9e0"
  edge-strong-light: "#818b98"
  fg-light: "#1f2328"
  fg-2-light: "#59636e"
  fg-3-light: "#636c76"
  go-light: "#1f883d"
  go-hover-light: "#1a7f37"
  act-light: "#0969da"
  act-hover-light: "#0860ca"
  done-light: "#8250df"
  on-solid-light: "#ffffff"
  link-light: "#0969da"
  open-light: "#1a7f37"
  merged-light: "#8250df"
  wait-light: "#9a6700"
  danger-light: "#d1242f"
  pink-light: "#bf3989"
  tab-light: "#fd8c73"
  link-soft-light: "#ddf4ff"
  open-soft-light: "#dafbe1"
  merged-soft-light: "#fbefff"
  wait-soft-light: "#fff8c5"
  danger-soft-light: "#ffebe9"
  pink-soft-light: "#ffeff7"
  selection-light: "#b6d7ff"
  code-key-light: "#116329"
  code-string-light: "#0a3069"
  code-constant-light: "#0550ae"
typography:
  display:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4.3vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.11
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title-sm:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  caption:
    fontFamily: "Geist Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
  mono:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
rounded:
  control: "6px"
  panel: "8px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.fg}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "2.5rem"
  button-hover:
    backgroundColor: "{colors.hover}"
  button-compact:
    padding: "0 0.75rem"
    height: "2.25rem"
  button-solid:
    backgroundColor: "{colors.go}"
    textColor: "{colors.on-solid}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "2.5rem"
  button-solid-hover:
    backgroundColor: "{colors.go-hover}"
  button-solid-disabled:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.fg-3}"
  button-act:
    backgroundColor: "{colors.act}"
    textColor: "{colors.on-solid}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "2.5rem"
  button-act-hover:
    backgroundColor: "{colors.act-hover}"
  icon-button:
    textColor: "{colors.fg-2}"
    rounded: "{rounded.control}"
    size: "2.25rem"
  icon-button-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.fg}"
  link:
    textColor: "{colors.link}"
  tag:
    backgroundColor: "{colors.link-soft}"
    textColor: "{colors.link}"
    rounded: "999px"
    padding: "0.125rem 0.625rem"
  state:
    backgroundColor: "{colors.go}"
    textColor: "{colors.on-solid}"
    rounded: "999px"
    padding: "0.25rem 0.75rem"
  field:
    backgroundColor: "{colors.input}"
    textColor: "{colors.fg}"
    rounded: "{rounded.control}"
    padding: "0.4375rem 0.75rem"
    height: "2.375rem"
  admin-nav-item:
    textColor: "{colors.fg-2}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem"
  admin-nav-item-current:
    backgroundColor: "{colors.link-soft}"
    textColor: "{colors.fg}"
---

# Design System: Portafolio de José Yépez

## Overview

**Creative North Star: "El historial de ramas"**

La interfaz trata una trayectoria profesional como un repositorio: los puestos son ramas que se abren, conviven y se fusionan. De GitHub toma la paleta completa, los Octicons, las etiquetas, las pestañas y el grafo; de Vercel, la familia Geist, los titulares grandes y los divisores de 1 px. No es una terminal: no hay prompts, cursores parpadeantes ni texto corrido en monoespaciada.

Los fondos son los neutros azulados de GitHub y sobre ellos el color trabaja: dice qué se puede pulsar, en qué estado está cada cosa y a qué categoría pertenece. El tema oscuro es el predeterminado y el claro redefine los mismos tokens, sin componentes propios.

La página pública respira, con titulares grandes y secciones amplias. El panel de administración usa el mismo vocabulario con más densidad: controles compactos, campos en dos columnas y una barra fija que siempre indica el siguiente paso. El CV en PDF tiene un diseño propio (`src/server/cv`) y queda fuera de este sistema.

**Key Characteristics:**

- Paleta de GitHub, con un papel fijo para cada color.
- Listas separadas por líneas de 1 px en lugar de tarjetas.
- Geist para leer; Geist Mono para fechas y datos técnicos.
- Superficies planas, sin sombras de elevación.
- El grafo de ramas como única pieza de lucimiento.

## Colors

Los neutros azulados y los colores funcionales de GitHub. En el frontmatter, los nombres sin sufijo son el tema oscuro; los que acaban en `-light` son el valor del mismo token con `data-theme="light"`. En el código solo existe el nombre sin sufijo (`--bg`, `bg-bg`).

### Primary

- **Verde de acción** (`go`, `go-hover`, `on-solid`): botón que entrega o publica («Descargar CV», «Guardar y publicar», «Entrar») y estado «Activo».
- **Azul de acción** (`act`, `act-hover`): el paso intermedio que toca antes («Traducir») y el tronco del grafo.

### Secondary

- **Azul enlace** (`link`, `link-soft`): enlaces, primera línea del titular profesional, foco, elemento actual del panel, cursor de fecha y textos «por revisar».
- **Naranja de pestaña** (`tab`): subrayado de la sección que se está leyendo en la cabecera pública. No tiene otro uso.
- **Sintaxis** (`code-key`, `code-string`, `code-constant`): claves en verde, cadenas y constantes en azules, solo en el editor de JSON.

### Tertiary

- **Verde activo** (`open`): rama en curso y confirmaciones del panel.
- **Morado fusionado** (`merged`) y **Morado sólido** (`done`): rama terminada y su estado «Finalizado».
- **Ámbar pendiente** (`wait`): texto sin traducir, cambios sin guardar y notas de estudios como «en curso».
- **Rojo error** (`danger`): validación y fallos.
- **Rosa** (`pink`): intereses.
- **Suaves** (`*-soft`): fondo opaco de las etiquetas y avisos del mismo tono.

Los puntos de tecnología usan el color de GitHub (Linguist) o el de la marca, definido en `src/lib/tech.ts`; los iconos de redes, el de cada marca. Son los únicos colores fuera de los tokens y siempre acompañan a un nombre.

### Neutral

- **Fondo** (`bg`): página y navegación del panel.
- **Superficie** (`surface`): cabeceras, secciones alternas (Proyectos y Contacto), botones de contorno, cabecera del editor de JSON y barra de guardado.
- **Paso del cursor** (`hover`) y **Relieve** (`raised`): respuesta al puntero; botón relleno deshabilitado.
- **Hueco** (`input`): interior de los campos.
- **Línea** (`line`): divisores entre secciones y filas.
- **Borde** (`edge`): contorno de botones, imágenes, cabeceras y paneles.
- **Borde fuerte** (`edge-strong`): contorno de los campos y borde del botón al pasar el puntero.
- **Texto** (`fg`), **Texto secundario** (`fg-2`), **Texto terciario** (`fg-3`): contenido; metadatos y etiquetas; segunda línea del titular, ayudas, notas y números de línea.
- **Selección** (`selection`): fondo del texto seleccionado.

### Named Rules

**The Color con Papel Rule.** Cada color tiene un solo papel: azul navega y edita, verde publica o está activo, morado está terminado, ámbar espera, rojo falla, naranja marca la pestaña actual. Las categorías (grupos de habilidades, tecnologías) sí pueden llevar color, siempre con su nombre escrito.

**The Estado con Palabra Rule.** Ningún estado depende solo del color: el verde y el morado van con icono y texto («Activo», «Finalizado») y los avisos del panel, con su mensaje.

**The Dos Temas Rule.** Todo color sale de un token definido en ambos temas. La paleta de Tailwind está anulada (`--color-*: initial`), así que una clase como `text-blue-500` no genera nada.

## Typography

**Display / Body Font:** Geist Variable (con system-ui, sans-serif)
**Label-Mono Font:** Geist Mono Variable (con ui-monospace, monospace)

Una sola familia para titulares y texto, con tracking negativo en los tamaños grandes. La monoespaciada es puntual y lleva cifras tabulares en las fechas.

### Hierarchy

- **Display** (600, `clamp(2.125rem, 4.3vw, 3.75rem)`, 1.06, -0.04em): solo el `h1` público. El nombre va en `fg`, la primera línea del titular en `link` y las demás en `fg-3`, dentro de la misma frase.
- **Headline** (600, 2.25rem, -0.025em): `h2` de la página pública; baja a 1.875rem por debajo de 64rem.
- **Title** (600, 1.5rem, -0.025em): `h3` de Acerca de mí, títulos de sección del panel y acceso. El proyecto destacado sube a 1.875rem desde 64rem.
- **Title pequeño** (600, 1.25rem, -0.025em): empresas y proyectos en lista. Los subgrupos del panel usan 1.125rem.
- **Lead** (400, 1.125rem, 1.625): presentación, Acerca de mí y mensaje de contacto, entre 60ch y 65ch.
- **Body** (400, 1rem, 1.625): descripciones (65ch) y tareas (70ch).
- **Label** (500, 0.875rem): botones y estados. Con peso 400 sirve para navegación, metadatos, etiquetas y campos.
- **Caption** (400, 0.75rem): ayudas, errores y estado de traducción en el panel.
- **Mono** (400, 0.875rem; 0.75rem en el eje de años): periodos, fecha del grafo, variables de entorno y editor JSON (0.8125rem).

El correo de Contacto es la excepción de escala: un enlace de `clamp(1.5rem, 4.6vw, 3rem)` a peso 600.

### Named Rules

**The Mono para Datos Rule.** Geist Mono solo aparece en fechas, años, nombres de variables y JSON. Nunca en titulares, botones ni párrafos.

## Layout

El contenido público va en un contenedor de 76rem (`shell`) con margen lateral de `clamp(1.25rem, 4vw, 2.5rem)`. Los fondos y divisores de sección ocupan todo el ancho.

- **Columnas:** las filas de Experiencia y Habilidades usan `15rem 1fr` desde 48rem y `20rem 1fr` desde 64rem. Acerca de mí y Contacto invierten el reparto, `1fr 20rem`. El proyecto destacado usa `7fr 5fr`. En móvil todo queda en una columna.
- **Ritmo:** secciones con 5rem de relleno vertical y 7rem desde 64rem; filas de 1.25rem a 2.5rem; separación entre columnas de 2rem a 5rem.
- **Cabecera:** fija, de 3.5rem. Por debajo de 48rem, la navegación pasa a una segunda fila con desplazamiento horizontal y el margen de ancla sube de 5rem a 7.5rem.
- **Panel:** menú lateral de 13.5rem y editor de hasta 64rem. Por debajo de 48rem, el menú es una fila horizontal fija bajo la cabecera. Los pares español e inglés se colocan en dos columnas desde 64rem.
- **Cortes:** 40rem, 48rem y 64rem, los de Tailwind.

## Elevation & Depth

No hay sombras de elevación. La profundidad es tonal (`bg`, `surface`, `raised`) y las capas fijas se separan con un borde de 1 px y fondo opaco.

**Shadow Vocabulary**

- **Halo del nodo** (`0 0 0 3px var(--bg)`): recorta los nodos del grafo sobre las líneas.
- **Contorno del tirador** (`0 0 0 1px var(--link)`): perfila el control de fecha.
- **Foco del campo** (`inset 0 0 0 1px var(--link)`): engrosa el borde a 2 px sin mover el contenido; con error usa `var(--danger)`.

### Named Rules

**The Línea antes que Sombra Rule.** Para separar se usa un divisor de 1 px o un cambio de superficie. `box-shadow` solo dibuja contornos nítidos, nunca elevación difuminada.

## Shapes

Las esquinas son discretas: 6px (`control`) en botones, campos y elementos de menú; 8px (`panel`) en imágenes, avisos con recuadro y el editor de JSON. Las etiquetas, los estados y los contadores son píldoras. El círculo queda para los nodos y el tirador del grafo y los puntos de tecnología. Los bordes son de 1 px y las ramas, de 2 px sin escalar.

Las capturas se recortan a 16:10 desde arriba y la foto personal es cuadrada; ambas llevan borde `edge`. Los iconos son Octicons rellenos a 16px (18px en la lista de redes) con `currentColor`; los logotipos de redes que no son Octicons siguen la misma regla.

## Components

### Buttons

Sobrios y compactos: contorno por defecto, relleno solo para la acción que toca.

- **Contorno** (`button`): fondo `surface`, borde `edge`, 2.5rem de alto. Al pasar el puntero, fondo `hover` y borde `edge-strong`.
- **Sólido** (`button button-solid`): verde `go` con texto blanco. Con `button-act`, azul `act`. Deshabilitado, pasa a `raised` con texto `fg-3`.
- **Compacto** (`min-h-9 px-3`): 2.25rem de alto, en cabeceras y en el panel.
- **Icono** (`icon-button`): 2.25rem (2rem en listas del panel), sin borde. Deshabilitado, opacidad 0.35. Siempre lleva nombre accesible.
- **Foco:** contorno de 2px en `link`, separado 2px. Las transiciones de fondo, borde y color duran 150ms.

**The Un Solo Sólido Rule.** Cada grupo de acciones tiene un único botón relleno. En el panel se desplaza con el flujo: «Traducir», en azul, mientras falten textos; «Guardar y publicar», en verde, después.

### Enlaces

Azules y sin subrayado en reposo; al pasar el puntero aparece un subrayado de 1px separado 0.2em. El correo de Contacto siempre va subrayado. Los que abren otra pestaña lo anuncian a los lectores de pantalla.

### Etiquetas, estados y puntos

- **Etiqueta** (`tag` con `data-tone`): píldora con fondo suave, borde y texto del mismo tono. Cada grupo de habilidades recibe un tono por orden (azul, morado, verde, ámbar, rosa); las notas de estudios van en ámbar y los intereses en rosa.
- **Estado** (`state`): píldora rellena con icono, como «Open» y «Merged». Verde para «Activo» y morado para «Finalizado».
- **Punto de tecnología:** círculo de 12px y nombre en `fg-2`, como los lenguajes de un repositorio. Sin color conocido, usa `fg-3`.
- **Contador** (`counter`): número del menú del panel, con fondo al 15 % de su propio color.

Ninguno es interactivo.

### Filas con divisor

Sustituyen a las tarjetas en Experiencia, Habilidades, redes y las listas del panel. La lista abre con una línea superior y cada fila cierra con la suya (`line`). En Experiencia, el periodo y el estado van a la izquierda y el contenido a la derecha.

### Inputs / Fields

Exclusivos del panel. Fondo `input`, borde `edge-strong` y 6px de radio.

- **Foco:** borde y contorno interior en `link`.
- **Error:** borde `danger`, `aria-invalid` y mensaje de 0.75rem debajo, que desaparece al corregir.
- **Área de texto:** crece con el contenido, de 4.25rem a 28rem.
- **Par de idiomas:** español e inglés juntos bajo un título común, con «Sin traducir» en `wait` o «Traducido: revísalo» en `fg-2` y la acción «Traducir».

### Navigation

- **Pública:** pestañas con Octicon desde 64rem, en `fg-2`; la sección que se está leyendo pasa a `fg` con un subrayado `tab` de 2px sobre el borde de la cabecera; a la derecha, idioma, tema y descarga del CV.
- **Panel:** cada sección lleva su Octicon; la actual, fondo `link-soft`, texto `fg` e icono `link`. Un contador indica errores (`danger`), textos sin traducir (`wait`) o por revisar (`link`), en ese orden de prioridad.

### Acordeón del panel

Filas de 3.5rem con chevrón que gira al abrir y controles para subir, bajar y quitar siempre visibles. Quitar no pide confirmación: la barra ofrece «Deshacer» y recibe el foco.

### Editor de JSON

Un archivo visto en GitHub: cabecera fija en `surface` con nombre, líneas, tamaño, «Copiar» y «Aplicar al formulario»; debajo, números de línea y sintaxis en color. Es un área de texto transparente sobre el mismo texto coloreado (`src/scripts/admin/json-editor.ts`), así que las dos capas deben compartir fuente, interlineado y relleno. Al aplicar un JSON roto, el aviso aparece en la cabecera y la línea se marca en `danger-soft`.

### Barra de guardado

Fija al pie, sobre `surface` con borde `edge`. Reúne el estado (`role="status"`), el idioma de escritura, «Traducir» y «Guardar y publicar». Los errores llevan icono y texto `danger`; las confirmaciones, icono y texto `open`; lo pendiente, un punto y texto `wait`.

### Grafo de ramas

Es la firma del sistema. El tronco es una línea `act`; cada puesto sube a su carril con una curva y sigue en verde hasta hoy, con nodo hueco, o vuelve al tronco en morado, con nodo lleno. El eje horizontal es el tiempo.

- **Carriles:** 56px, o 44px con más de cinco puestos. Los nombres enlazan con su fila de Experiencia y tapan las líneas que pasan por detrás. El cargo se oculta por debajo de 48rem o si no cabe.
- **Cursor de fecha:** un control deslizante nativo sobre el tronco, manejable con puntero, tacto o teclado. Al explorar, las ramas inactivas bajan a opacidad 0.28, sus nombres pasan a `fg-3` y la línea superior dice el mes y las empresas.
- **Entrada:** se dibuja una vez de izquierda a derecha en 1.1s con `cubic-bezier(0.16, 1, 0.3, 1)`. Con `prefers-reduced-motion` aparece completo.

## Do's and Don'ts

### Do:

- **Do** usar los tokens de `src/styles/global.css` y definir cualquier color nuevo en los dos temas.
- **Do** separar el contenido con divisores de 1 px (`line`) o alternando `bg` y `surface`.
- **Do** acompañar cada color de estado con texto.
- **Do** mantener un único botón sólido por grupo de acciones.
- **Do** comprobar el contraste AA (4.5:1) de los textos de estado también sobre `hover` y `raised`, en ambos temas.
- **Do** escribir los estilos en archivos y los scripts como módulos: la CSP bloquea los scripts y las etiquetas `<style>` en línea. Los atributos `style` sí están permitidos y sirven para posiciones calculadas, como las del grafo.
- **Do** respetar `prefers-reduced-motion` en toda animación nueva.

### Don't:

- **Don't** usar la metáfora de terminal: ni prompts, ni ventanas de consola, ni monoespaciada como texto general.
- **Don't** dar a un color un segundo papel ni usarlo sin texto que diga lo mismo.
- **Don't** convertir la trayectoria en una línea de tiempo de tarjetas ni el inicio en un hero partido con foto.
- **Don't** añadir sombras difuminadas, degradados ni fondos de color a secciones enteras.
- **Don't** repetir el grafo de ramas como adorno: representa fechas reales.
- **Don't** aplicar este sistema al CV en PDF.
