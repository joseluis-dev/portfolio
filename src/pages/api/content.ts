import type { APIRoute } from "astro";
import { readBody } from "../../server/body";
import { getSnapshot, InvalidContentError, saveContent, StaleRevisionError } from "../../server/store";

const MAX_BYTES = 512 * 1024;

export const GET: APIRoute = async () => {
  const { content, revision } = await getSnapshot();
  return Response.json({ content, revision });
};

export const PUT: APIRoute = async ({ request }) => {
  let body: { content?: unknown; revision?: unknown };
  try {
    body = (JSON.parse(await readBody(request, MAX_BYTES)) ?? {}) as typeof body;
  } catch (error) {
    const tooLarge = error instanceof RangeError;
    return Response.json({ error: tooLarge ? "size" : "json" }, { status: tooLarge ? 413 : 400 });
  }
  try {
    const { content, revision } = await saveContent(body.content, String(body.revision));
    return Response.json({ content, revision });
  } catch (error) {
    if (error instanceof InvalidContentError) {
      return Response.json({ error: "invalid", fields: error.fields }, { status: 422 });
    }
    if (error instanceof StaleRevisionError) return Response.json({ error: "stale" }, { status: 409 });
    console.error("[contenido] No se pudo guardar.", error);
    return Response.json({ error: "server" }, { status: 500 });
  }
};
