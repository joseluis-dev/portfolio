import node from "@astrojs/node";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, passthroughImageService } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  // Las imágenes vienen de Cloudinary ya optimizadas: no hace falta sharp en el servidor.
  image: { service: passthroughImageService() },
  devToolbar: { enabled: false },
  // El origen lo comprueba `src/middleware.ts` contra SITE_URL, que también vale detrás de un proxy TLS.
  security: { checkOrigin: false },
  // Nada en línea: la política de seguridad de contenido solo admite archivos propios.
  build: { inlineStylesheets: "never" },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
    // Todo va dentro del servidor compilado salvo pdfkit, que lee tablas de sus propios archivos.
    // Por eso es la única dependencia de producción de package.json.
    ssr: process.argv.includes("build") ? { noExternal: true, external: ["pdfkit"] } : {},
    // El motor de traducción se carga con `importScripts`, que solo existe en los workers clásicos.
    worker: { format: "iife" },
  },
});
