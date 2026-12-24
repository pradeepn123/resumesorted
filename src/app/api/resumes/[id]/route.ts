import { sql } from "kysely";
import { resumeSchema } from "@/lib/schema";
import { db } from "@/lib/server/db";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";

const MAX = 600_000, MAX_RESUMES = 100;
type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const { id } = await params, text = await req.text();
  if (text.length > MAX) return deny("This resume is too large to save.", 413);
  let json: unknown;
  try { json = JSON.parse(text); } catch { return deny("Not valid.", 400); }
  const parsed = resumeSchema.safeParse(json);
  if (!parsed.success || parsed.data.id !== id) return deny("This resume has a field that is too long or not valid.", 400);
  const r = parsed.data;
  const mine = await db.selectFrom("resume").select("id").where("userId", "=", user.id).execute();
  if (mine.length >= MAX_RESUMES && !mine.some((m) => m.id === id)) return deny("You have reached 100 resumes. Delete one first.", 409);
  // An older copy from another device never replaces a newer one.
  await db.insertInto("resume").values({ userId: user.id, id, body: sql`${JSON.stringify(r)}::jsonb`, updatedAt: String(r.updatedAt) })
    .onConflict((c) => c.columns(["userId", "id"]).doUpdateSet({ body: sql`excluded.body`, updatedAt: sql`excluded."updatedAt"` }).where(sql<boolean>`resume."updatedAt" <= excluded."updatedAt"`)).execute();
  return Response.json({ ok: true });
}
export async function DELETE(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  await db.deleteFrom("resume").where("userId", "=", user.id).where("id", "=", (await params).id).execute();
  return Response.json({ ok: true });
}
