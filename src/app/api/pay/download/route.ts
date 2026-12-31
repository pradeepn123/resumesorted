import { isTemplate, refusal, take } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
/** Checks the plan and the name before a PDF is made, and counts the template towards the plan. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const { resumeId, template, name } = await req.json().catch(() => ({})) as { resumeId?: unknown; template?: unknown; name?: unknown };
  if (typeof resumeId !== "string" || !resumeId || resumeId.length > 64 || !isTemplate(template)) return deny("Not valid.", 400);
  const got = await take(user.id, resumeId, template, typeof name === "string" ? name.slice(0, 300) : "");
  return got === "ok" ? Response.json({ ok: true }) : deny(...(await refusal(got, user.id, resumeId)));
}
