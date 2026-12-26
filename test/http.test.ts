import type { APIContext } from "astro";
import { afterEach, expect, test, vi } from "vitest";
import { onRequest } from "../src/middleware";
import { PUT } from "../src/pages/api/content";
import { readSession } from "../src/server/auth";
import { getSnapshot } from "../src/server/store";

vi.mock("astro:middleware", () => ({ defineMiddleware: (handler: unknown) => handler }));
vi.mock("../src/server/auth", () => ({ readSession: vi.fn(async () => null) }));
afterEach(() => vi.mocked(readSession).mockResolvedValue(null));

const SITE = "https://portfolio.example";

/** La petición llega por http, como detrás de un proxy TLS. */
async function visit(path: string, init: RequestInit = {}) {
  const request = new Request(`http://127.0.0.1:4321${path}`, init);
  const next = vi.fn(async () => new Response("<p>", { headers: { "Content-Type": "text/html; charset=utf-8" } }));
  const context = {
    request,
    url: new URL(request.url),
    cookies: {},
    locals: {},
    redirect: (location: string) => new Response(null, { status: 302, headers: { location } }),
  };
  const response = (await onRequest(context as unknown as APIContext, next)) as Response;
  return { response, next };
}

test.each(["/admin", "/admin/", "/admin/index"])("sin sesión, %s lleva al acceso", async (path) => {
  const { response, next } = await visit(path);
  expect(response.headers.get("location")).toBe("/admin/login");
  expect(next).not.toHaveBeenCalled();
});

test("sin sesión, la API responde 401 y no se ejecuta", async () => {
  const { response, next } = await visit("/api/content");
  expect(response.status).toBe(401);
  expect(next).not.toHaveBeenCalled();
});

test("con sesión, solo se aceptan escrituras desde el propio sitio", async () => {
  vi.mocked(readSession).mockResolvedValue("admin@example.com");
  const put = (origin?: string) => visit("/api/content", { method: "PUT", headers: origin ? { origin } : {} });
  expect((await put()).response.status).toBe(403);
  expect((await put("https://evil.example")).response.status).toBe(403);
  expect((await put(SITE)).next).toHaveBeenCalled();
});

test("solo el panel puede compilar WebAssembly, y no se guarda en caché", async () => {
  vi.mocked(readSession).mockResolvedValue("admin@example.com");
  const { response: admin } = await visit("/admin");
  const { response: home } = await visit("/");
  vi.stubEnv("DEV", false);
  expect(admin.headers.get("Cache-Control")).toBe("no-store");
  expect(home.headers.get("Strict-Transport-Security")).toBeTruthy();
  const csp = async (path: string) => (await visit(path)).response.headers.get("Content-Security-Policy");
  expect(await csp("/admin")).toContain("wasm-unsafe-eval");
  expect(await csp("/")).not.toContain("wasm-unsafe-eval");
  vi.unstubAllEnvs();
});

const save = async (body: string) =>
  (await PUT({ request: new Request(`${SITE}/api/content`, { method: "PUT", body }) } as APIContext)).status;

test("la API distingue cada motivo por el que no guarda", async () => {
  const { content, revision } = await getSnapshot();
  expect(await save("{ roto")).toBe(400);
  expect(await save(JSON.stringify({ content, revision: "vieja" }))).toBe(409);
  expect(await save(JSON.stringify({ content: {}, revision }))).toBe(422);
  expect(await save("x".repeat(600 * 1024))).toBe(413);
  expect(await save(JSON.stringify({ content, revision }))).toBe(200);
});
