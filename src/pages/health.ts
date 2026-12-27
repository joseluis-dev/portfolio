import type { APIRoute } from "astro";
import { getSnapshot } from "../server/store";

export const GET: APIRoute = async () => {
  await getSnapshot();
  return new Response("ok");
};
