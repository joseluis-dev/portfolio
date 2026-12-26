/** Configuración leída del entorno en cada arranque; nada de esto entra en el bundle. */
const read = (name: string) => process.env[name]?.trim() ?? "";

const siteUrl = () => (read("SITE_URL") || "http://localhost:4321").replace(/\/+$/, "");

export const config = {
  /** Origen público, sin barra final. Todas las direcciones absolutas salen de aquí. */
  get siteUrl() {
    return siteUrl();
  },
  get origin() {
    return new URL(siteUrl()).origin;
  },
  get secure() {
    return siteUrl().startsWith("https://");
  },
  get dataDir() {
    return read("DATA_DIR") || "./data";
  },
};

const MIN_PASSWORD = 16;

/** Devuelve los datos de acceso, o los nombres de las variables que faltan o no valen. */
export function readAuthConfig() {
  const auth = { adminEmail: read("ADMIN_EMAIL").toLowerCase(), password: read("ADMIN_PASSWORD") };
  const missing = [
    !auth.adminEmail && "ADMIN_EMAIL",
    auth.password.length < MIN_PASSWORD && `ADMIN_PASSWORD (${MIN_PASSWORD} caracteres o más)`,
  ].filter((name): name is string => Boolean(name));
  return missing.length ? { ok: false as const, missing } : { ok: true as const, ...auth };
}
