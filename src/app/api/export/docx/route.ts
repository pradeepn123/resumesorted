import { toDocx } from "@/lib/docx-export";
import { resumeSchema } from "@/lib/schema";
import { access, take, WRONG_NAME } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
/** Made on the server so the paid check cannot be skipped in the browser. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const text = await req.text();
  if (text.length > 600_000) return deny("This resume is too large.", 413);
  let json: unknown; try { json = JSON.parse(text); } catch { return deny("Not valid.", 400); }
  const r = resumeSchema.safeParse(json);
  if (!r.success) return deny("This resume has a field that is too long or not valid.", 400);
  const unpaid = () => deny("Pay for this resume to download it.", 402);
  if (!(await access(user.id, r.data.id)).unlocked) return unpaid();
  // Made first, so a file that fails is not counted.
  const file = await toDocx(r.data);
  const got = await take(user.id, r.data.id, r.data.data.basics.name);
  if (got !== "ok") return got === "name" ? deny(WRONG_NAME, 409) : unpaid();
  return new Response(file, { headers: { "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" } });
}
