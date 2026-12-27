import { CV_FILES, type Lang } from "../../lib/content";
import { getCv } from "../store";

export async function cvResponse(lang: Lang, request: Request) {
  const { data, revision } = await getCv(lang);
  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${CV_FILES[lang]}"`,
    // El navegador puede guardarlo, pero siempre pregunta si hay una versión nueva.
    "Cache-Control": "no-cache",
    ETag: `"${revision}-${lang}"`,
  };
  if (request.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(data), { headers });
}
