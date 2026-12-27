import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll } from "vitest";

const dataDir = mkdtempSync(join(tmpdir(), "portfolio-test-"));
Object.assign(process.env, {
  DATA_DIR: dataDir,
  SITE_URL: "https://portfolio.example",
  ADMIN_EMAIL: "admin@example.com",
  ADMIN_PASSWORD: "una-clave-de-prueba-larga",
});
afterAll(() => rmSync(dataDir, { recursive: true, force: true }));
