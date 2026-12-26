import { defineMiddleware } from "astro:middleware";
import { readSession } from "./server/auth";
import { config } from "./server/config";

const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

function contentSecurityPolicy(admin: boolean) {
  return [
    "default-src 'none'",
    // El motor de traducción del panel compila WebAssembly; la página pública no.
    `script-src 'self'${admin ? " 'wasm-unsafe-eval'" : ""}`,
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' https: data:",
    "font-src 'self'",
    `connect-src 'self'`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    ...(config.secure ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, cookies, locals, redirect } = context;
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const isAdmin = isUnder(path, "/admin");
  const isApi = isUnder(path, "/api");
  locals.admin = null;

  const respond = async () => {
    // El origen se compara con SITE_URL y no con la petición: detrás de un proxy TLS la petición llega por http.
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && request.headers.get("origin") !== config.origin) {
      return new Response("Origen no permitido", { status: 403 });
    }
    if (isAdmin || isApi) {
      locals.admin = await readSession(cookies);
      if (!locals.admin && isApi) return Response.json({ error: "session" }, { status: 401 });
      if (!locals.admin && path !== "/admin/login") return redirect("/admin/login");
      if (locals.admin && path === "/admin/login") return redirect("/admin");
    }
    return next();
  };

  const response = await respond();
  const { headers } = response;
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (config.secure) headers.set("Strict-Transport-Security", "max-age=31536000");
  // Solo en documentos HTML: aplicada a un PDF puede estropear el visor del navegador.
  const isHtml = headers.get("Content-Type")?.startsWith("text/html");
  if (isHtml && !import.meta.env.DEV) headers.set("Content-Security-Policy", contentSecurityPolicy(isAdmin));
  if (isAdmin || isApi || isUnder(path, "/auth")) {
    headers.set("Cache-Control", "no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow");
  } else if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-cache");
  }
  return response;
});
