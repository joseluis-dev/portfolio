import { createHash, scryptSync, timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";
import { jwtVerify, SignJWT } from "jose";
import { config, readAuthConfig } from "./config";

const SESSION_HOURS = 12;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 60_000;

type AuthConfig = Extract<ReturnType<typeof readAuthConfig>, { ok: true }>;
export type LoginError = "config" | "denied" | "busy";

/** Con HTTPS, el prefijo `__Host-` impide que otro subdominio fije la cookie. */
const cookieName = () => (config.secure ? "__Host-session" : "session");
const cookieOptions = () => ({ httpOnly: true, secure: config.secure, sameSite: "lax" as const, path: "/" });

/**
 * La clave que firma las sesiones sale del correo y la contraseña: al cambiar cualquiera de los dos se cierran todas.
 * scrypt es lento a propósito, así que solo se calcula cuando cambian.
 */
let derived = { from: "", key: Buffer.alloc(0) };
function sessionKey({ adminEmail, password }: AuthConfig) {
  const from = `${adminEmail}\n${password}`;
  if (derived.from !== from) derived = { from, key: scryptSync(password, `portfolio-session:${adminEmail}`, 32) };
  return derived.key;
}

/** Compara resúmenes de igual longitud para que el tiempo de respuesta no revele nada. */
const digest = (value: string) => createHash("sha256").update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

/**
 * Límite común a todos los visitantes: detrás de un proxy la IP no es fiable y solo hay una cuenta que proteger.
 * Una sesión ya abierta no se ve afectada.
 */
let failures: number[] = [];

export async function login(email: string, password: string, cookies: AstroCookies): Promise<LoginError | null> {
  const auth = readAuthConfig();
  if (!auth.ok) return "config";

  const now = Date.now();
  failures = failures.filter((time) => now - time < FAILURE_WINDOW_MS);
  if (failures.length >= MAX_FAILURES) return "busy";

  const emailOk = same(email.trim().toLowerCase(), auth.adminEmail);
  // La configuración también se lee sin espacios alrededor, y al copiar es fácil arrastrar uno.
  const received = password.trim();
  const passwordOk = same(received, auth.password);
  if (!emailOk || !passwordOk) {
    failures.push(now);
    const reasons = [
      !emailOk && "el correo no es el de ADMIN_EMAIL",
      !passwordOk && `la contraseña no coincide (${received.length} caracteres recibidos, ${auth.password.length} esperados)`,
    ].filter(Boolean);
    console.warn(`[acceso] Intento rechazado: ${reasons.join("; ")}.`);
    return "denied";
  }

  failures = [];
  const token = await new SignJWT({ email: auth.adminEmail })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(sessionKey(auth));
  cookies.set(cookieName(), token, { ...cookieOptions(), maxAge: SESSION_HOURS * 3600 });
  return null;
}

/** Correo de la sesión, solo si sigue siendo la cuenta autorizada. */
export async function readSession(cookies: AstroCookies): Promise<string | null> {
  const token = cookies.get(cookieName())?.value;
  if (!token) return null;
  const auth = readAuthConfig();
  if (!auth.ok) return null;
  try {
    const { payload } = await jwtVerify(token, sessionKey(auth), { algorithms: ["HS256"] });
    return payload.email === auth.adminEmail ? auth.adminEmail : null;
  } catch {
    return null;
  }
}

export const endSession = (cookies: AstroCookies) => cookies.delete(cookieName(), cookieOptions());
