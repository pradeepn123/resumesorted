import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { STEPS } from "@/lib/count";
import { sameOrigin, userFrom } from "@/lib/server/session";
import { seen } from "@/lib/server/visits";
const schema = z.object({ id: z.uuid(), step: z.enum([...STEPS, "clicks"]), clicks: z.number().int().min(0).max(5000) });
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|uptime/i;
const recent = new Map<string, number>(); let since = 0;
/** Too many from one address in a minute is a script, not a person. */
function flood(req: Request) {
  if (Date.now() - since > 60_000) { recent.clear(); since = Date.now(); }
  const from = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "", n = (recent.get(from) ?? 0) + 1;
  recent.set(from, n); return n > 240;
}
/** Always answers the same, so it tells a caller nothing. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  if (!sameOrigin(req) || BOT.test(req.headers.get("user-agent") ?? "bot") || flood(req)) return done;
  const r = schema.safeParse(await req.json().catch(() => null));
  if (!r.success) return done;
  try {
    // The owner looking at their own site is not a visitor.
    const user = await userFrom(req);
    if (!user || !isAdminEmail(user.email)) await seen(r.data.id, r.data.step, r.data.clicks);
  } catch (e) { console.error("Visit not counted:", (e as Error).message); }
  return done;
}
