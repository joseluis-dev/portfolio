import type { APIRoute } from "astro";
import { config } from "../server/config";

/** Público: no menciona el panel, que ya pide no ser indexado con `X-Robots-Tag`. */
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
