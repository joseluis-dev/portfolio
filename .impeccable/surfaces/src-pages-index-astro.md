---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/pages/en/index.astro"]
---

# Portafolio público (`/` y `/en`)

- **Scope:** página pública bilingüe. **Mode:** experience.
- **Audience:** reclutadores y líderes técnicos con uno o dos minutos.
- **Job:** comprobar experiencia, stack y proyectos, y descargar el CV.
- **Proof:** cuatro puestos con fechas reales, dos de ellos activos a la vez; proyectos con captura y repositorio.
- **Constraints:** todo el contenido sale del JSON; el grafo debe aguantar cualquier número de puestos. Sin métricas ni testimonios inventados.

## Direction contract

- **THESIS:** La trayectoria es un historial de ramas: cada puesto se abre, convive con otros y se fusiona. Rechaza la línea de tiempo de tarjetas y el hero partido con foto.
- **OWN-WORLD:** Neutros azulados de GitHub (#0D1117), divisores de 1 px, Geist en pesos medios, botón principal verde. Color con papel fijo: azul navega, verde activo, morado fusionado, ámbar pendiente, naranja en la pestaña actual; etiquetas por categoría y puntos por tecnología. Tema claro equivalente.
- **STORY:** Quién es, qué ha hecho y cuándo, qué ha construido, cómo llevarse el CV o escribirle.
- **FIRST VIEWPORT:** Nombre y titular como una sola frase grande a la izquierda, a todo el ancho; debajo, introducción y «Descargar CV» como acción principal junto a «Escribirme». El tercio inferior lo ocupa el grafo de ramas a todo el ancho del contenido, con eje de años y un cursor de fecha que dice qué puestos estaban activos en ese mes.
- **FORM:** Trayectoria como grafo de commits, quinta de mi lista; seed:5359f793fc9a5efb
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Decisions

- Build path: code-led (sin generación de imágenes en este entorno).
- La persona fijó el lenguaje visual («el de github y vercel, no el de la terminal») y delegó la elección de diseño; la estructura repartida en primer lugar se adoptó sin ronda de decisión.
- Firma: el cursor de fecha del grafo. Movimiento: las ramas se dibujan una vez, de izquierda a derecha; con `prefers-reduced-motion` aparecen ya dibujadas.
- 2026-12-26: la persona pidió una paleta «más acorde con github», con azul, verde y ámbar, porque la anterior le resultaba plana y monocromática. Se conservan estructura, tipografía y grafo.
