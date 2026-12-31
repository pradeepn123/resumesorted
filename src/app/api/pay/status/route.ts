import { access, practice } from "@/lib/server/pay";
import { points } from "@/lib/server/rewards";
import { deny, userFrom } from "@/lib/server/session";
export async function GET(req: Request) {
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const [a, p] = await Promise.all([access(user.id, new URL(req.url).searchParams.get("resume") ?? ""), points(user.id)]);
  return Response.json({ templates: a.templates, more: a.from !== null, name: a.name, ended: a.ended, covered: a.covered, pass: a.pass, points: p.points, practice }, { headers: { "cache-control": "no-store" } });
}
