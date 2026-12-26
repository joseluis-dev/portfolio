import type { APIRoute } from "astro";
import { config } from "../server/config";

export const GET: APIRoute = () => {
  const pages = { es: `${config.siteUrl}/`, en: `${config.siteUrl}/en` };
  const alternates = Object.entries(pages)
    .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
    .join("");
  const urls = Object.values(pages)
    .map((href) => `<url><loc>${href}</loc>${alternates}</url>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
