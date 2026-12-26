import type { APIRoute } from "astro";
import { cvResponse } from "../server/cv/response";

export const GET: APIRoute = ({ request }) => cvResponse("es", request);
