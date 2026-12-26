import type { APIRoute } from "astro";
import { login } from "../../server/auth";
import { readBody } from "../../server/body";

const MAX_BYTES = 4 * 1024;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = new URLSearchParams(await readBody(request, MAX_BYTES).catch(() => ""));
  const error = await login(form.get("email") ?? "", form.get("password") ?? "", cookies);
  return redirect(error ? `/admin/login?error=${error}` : "/admin", 303);
};
