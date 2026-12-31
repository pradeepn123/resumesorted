import { isPlan, mayDownload } from "@/lib/plans";
import { db } from "@/lib/server/db";
import { createOrder, payReady, practice, access, isTemplate } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  if (!payReady && !practice) return deny("Payments are not switched on yet. Nothing was charged.", 503);
  const { plan, resumeId, template, usePoints } = await req.json().catch(() => ({})) as { plan?: unknown; resumeId?: unknown; template?: unknown; usePoints?: unknown };
  if (!isPlan(plan) || typeof resumeId !== "string" || !isTemplate(template)) return deny("Choose a plan first.", 400);
  if (!(await db.selectFrom("resume").select("id").where("userId", "=", user.id).where("id", "=", resumeId).executeTakeFirst())) return deny("This resume is not saved to your account yet. Wait a moment and try again.", 409);
  if (mayDownload(await access(user.id, resumeId), template)) return deny("This resume is already paid for. Reload the page to download it.", 409);
  try { return Response.json({ ...(await createOrder(user.id, plan, resumeId, usePoints !== false)), name: user.name, email: user.email }); }
  catch { return deny("The payment could not be started. Nothing was charged. Try again.", 502); }
}
