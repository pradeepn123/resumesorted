import { COOKIE, isCode } from "@/lib/rewards";
import { dbReady } from "@/lib/server/auth";
import { inviter } from "@/lib/server/rewards";
import { deny, sameOrigin } from "@/lib/server/session";
/** Remembers for 30 days who invited this visitor. The sign-up step reads it. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const { code } = await req.json().catch(() => ({})) as { code?: unknown };
  if (!isCode(code)) return deny("Not an invite.", 404);
  await dbReady();
  if (!(await inviter(code))) return deny("Not an invite.", 404);
  return Response.json({ ok: true }, { headers: { "set-cookie": `${COOKIE}=${code}; Path=/; Max-Age=${30 * 86_400}; HttpOnly; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}` } });
}
