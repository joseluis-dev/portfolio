# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Principal:** reclutadores y líderes técnicos que evalúan a José Yépez para un puesto a tiempo completo. Llegan desde LinkedIn, GitHub o un CV, dedican uno o dos minutos y quieren comprobar experiencia, stack y proyectos, y llevarse el CV en PDF.
- **Secundario:** el propio José, que actualiza su información y su CV desde el panel de administración, normalmente en unos minutos y en un solo idioma.

## Product Purpose

Portafolio personal bilingüe (español e inglés) cuyo contenido sale de un único archivo JSON. La página pública y los dos CV en PDF se generan a partir de ese archivo, así que nunca se contradicen. Funciona si un reclutador encuentra en segundos quién es, qué ha hecho y cómo descargar el CV, y si José puede cambiar un dato en ambos idiomas sin tocar código.

## Positioning

Lo que se lee en la página y lo que se descarga en el CV son la misma fuente: guardar un cambio publica ambos a la vez, en los dos idiomas.

## Operating Context

- El CV en PDF mantiene el diseño del documento original de Word (`JoseYepezCV.pdf`).
- El panel traduce entre español e inglés con un modelo pequeño que corre en el navegador del administrador. El servidor no hace inferencia.
- Despliegue en contenedor Docker en un servidor compartido con pocos recursos.

## Capabilities and Constraints

- Stack: Astro, Tailwind CSS y TypeScript.
- Sin base de datos: un archivo JSON y dos PDF en un volumen, sin historial ni copias anteriores.
- Los cambios se ven sin reconstruir ni reiniciar.
- Administración con una única cuenta: correo y contraseña definidos en variables de entorno.
- Traducción con los modelos y el motor de Firefox (WebAssembly en CPU), servidos desde el propio servidor.

## Brand Commitments

- Nombre público: José Yépez. En el CV: José Luis Yépez García.
- Lenguaje visual fijado por el usuario: «el estilo visual vamos a tomar el de github y vercel, no el de la terminal». Es la misma base que declara el sistema de diseño de NexusTerm: neutro casi negro de Vercel/Geist y colores de estado de GitHub oscuro. Sin metáfora de terminal. El 2026-12-26 precisó que la paleta debe ser la de GitHub, con azul, verde y ámbar visibles, no casi monocromática.
- Icono existente: `public/joseIcon.png`.

## Evidence on Hand

- Cuatro puestos reales, con fechas y tareas (`data/`, extraídos de la web y el CV anteriores).
- Cuatro proyectos con captura; dos conservan sitio y repositorio. Los enlaces de Bonus-Calc y Netsys daban 404 el 26-12-2026 y se dejaron vacíos.
- Estudios: ESPOCH, UNIR (máster en curso) y CCNA.
- No hay testimonios, métricas de impacto ni logotipos de clientes: no inventarlos.

## Product Principles

1. Una sola fuente: ningún dato se escribe dos veces.
2. El CV está siempre a un clic.
3. Los hechos mandan sobre los adjetivos.
4. Un cambio cuesta minutos, no un despliegue.
5. El servidor hace lo mínimo; lo pesado corre en el navegador de quien administra.

## Accessibility & Inclusion

WCAG 2.2 AA, navegación completa con teclado y respeto a `prefers-reduced-motion`. Cada idioma declara su `lang`.
