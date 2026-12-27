import type { APIRoute } from "astro";
import { endSession } from "../../server/auth";

export const POST: APIRoute = ({ cookies, redirect }) => {
  endSession(cookies);
  return redirect("/admin/login", 303);
};
