import { db } from "@/lib/server/db";
import { deny, userFrom } from "@/lib/server/session";
export async function GET(req: Request) {
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const rows = await db.selectFrom("resume").select("body").where("userId", "=", user.id).execute();
  return Response.json({ resumes: rows.map((r) => r.body) }, { headers: { "cache-control": "no-store" } });
}
