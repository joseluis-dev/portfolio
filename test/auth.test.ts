import type { APIContext, AstroCookies } from "astro";
import { SignJWT } from "jose";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "../src/pages/auth/login";
import { login, readSession } from "../src/server/auth";

const EMAIL = "admin@example.com";
const PASSWORD = "una-clave-de-prueba-larga";

class Jar {
  values = new Map<string, string>();
  options = new Map<string, Record<string, unknown>>();
  get = (name: string) => (this.values.has(name) ? { value: this.values.get(name)! } : undefined);
  set = (name: string, value: string, options: Record<string, unknown>) => {
    this.values.set(name, value);
    this.options.set(name, options);
  };
  delete = (name: string) => void this.values.delete(name);
}
const cookies = (jar: Jar) => jar as unknown as AstroCookies;

async function enter(email = EMAIL, password = PASSWORD) {
  const jar = new Jar();
  const error = await login(email, password, cookies(jar));
  return { error, jar, session: await readSession(cookies(jar)) };
}

// Cada test empieza una hora después del anterior, sin intentos fallidos recientes.
let clock = Date.now();
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: (clock += 3_600_000) });
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("con el correo y la contraseña correctos se entra, con cookie protegida", async () => {
  const { error, session, jar } = await enter(" Admin@Example.com ", ` ${PASSWORD} `);
  expect(error).toBeNull();
  expect(session).toBe(EMAIL);
  expect(jar.options.get("__Host-session")).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
});

test.each([
  ["otro correo", "otra@example.com", PASSWORD],
  ["otra contraseña", EMAIL, "una-clave-de-prueba-largA"],
  ["una contraseña vacía", EMAIL, ""],
])("rechaza %s", async (_name, email, password) => {
  expect(await enter(email, password)).toMatchObject({ error: "denied", session: null });
});

test("el registro dice qué dato falla, sin mostrar lo recibido", async () => {
  await enter(EMAIL, "secreto-equivocado");
  const [message] = vi.mocked(console.warn).mock.calls[0];
  expect(message).toContain("18 caracteres recibidos, 25 esperados");
  expect(message).not.toContain("correo");
  expect(message).not.toContain("secreto");
});

test.each([
  ["ADMIN_PASSWORD", "corta"],
  ["ADMIN_PASSWORD", ""],
  ["ADMIN_EMAIL", ""],
])("con %s = «%s» no se puede entrar", async (name, value) => {
  vi.stubEnv(name, value);
  const jar = new Jar();
  expect(await login(name === "ADMIN_EMAIL" ? value : EMAIL, name === "ADMIN_PASSWORD" ? value : PASSWORD, cookies(jar))).toBe("config");
  expect(jar.values.size).toBe(0);
});

test("tras diez fallos hay que esperar un minuto, y las sesiones abiertas siguen", async () => {
  const { jar } = await enter();
  for (let i = 0; i < 10; i++) expect((await enter(EMAIL, "mala")).error).toBe("denied");
  expect((await enter()).error).toBe("busy");
  expect(await readSession(cookies(jar))).toBe(EMAIL);
  vi.setSystemTime(clock + 60_000);
  expect((await enter()).error).toBeNull();
});

test("la sesión caduca a las 12 horas", async () => {
  const { jar } = await enter();
  vi.setSystemTime(clock + 11.9 * 3_600_000);
  expect(await readSession(cookies(jar))).toBe(EMAIL);
  vi.setSystemTime(clock + 12.1 * 3_600_000);
  expect(await readSession(cookies(jar))).toBeNull();
});

test("la sesión deja de valer si cambia el correo o la contraseña, o si se falsifica", async () => {
  const { jar } = await enter();
  for (const name of ["ADMIN_EMAIL", "ADMIN_PASSWORD"]) {
    vi.stubEnv(name, "otra-clave-de-prueba@example.com");
    expect(await readSession(cookies(jar))).toBeNull();
    vi.unstubAllEnvs();
  }
  expect(await readSession(cookies(jar))).toBe(EMAIL);
  const forged = await new SignJWT({ email: EMAIL }).setProtectedHeader({ alg: "HS256" }).sign(Buffer.alloc(32));
  jar.values.set("__Host-session", forged);
  expect(await readSession(cookies(jar))).toBeNull();
});

test("el formulario redirige según el resultado y no acepta cuerpos enormes", async () => {
  const send = async (body: string) => {
    const request = new Request("https://portfolio.example/auth/login", { method: "POST", body });
    const redirect = (location: string, status: number) => new Response(null, { status, headers: { location } });
    const response = await POST({ request, cookies: cookies(new Jar()), redirect } as unknown as APIContext);
    return [response.status, response.headers.get("location")];
  };
  const form = new URLSearchParams({ email: EMAIL, password: PASSWORD }).toString();
  expect(await send(form)).toEqual([303, "/admin"]);
  expect(await send(new URLSearchParams({ email: EMAIL, password: "mala" }).toString())).toEqual([303, "/admin/login?error=denied"]);
  expect(await send(`${form}&x=${"x".repeat(5000)}`)).toEqual([303, "/admin/login?error=denied"]);
});
