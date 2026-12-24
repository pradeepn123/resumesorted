import { take } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
/** Counts this resume towards the pass before its PDF is made. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const { resumeId } = await req.json().catch(() => ({})) as { resumeId?: unknown };
  if (typeof resumeId !== "string" || !resumeId || resumeId.length > 64) return deny("Not valid.", 400);
  return (await take(user.id, resumeId)) ? Response.json({ ok: true }) : deny("Pay for this resume to download it.", 402);
}
