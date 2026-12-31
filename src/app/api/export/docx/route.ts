import { toDocx } from "@/lib/docx-export";
import { hasLetter } from "@/lib/letter";
import { resumeSchema } from "@/lib/schema";
import { mayDownload } from "@/lib/plans";
import { access, isTemplate, refusal, take } from "@/lib/server/pay";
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
  const { id, design: { template } } = r.data;
  if (!isTemplate(template)) return deny("Choose a template first.", 400);
  const letter = new URL(req.url).searchParams.get("letter") === "1";
  if (letter && !hasLetter(r.data.data)) return deny("Write your cover letter first.", 400);
  const a = await access(user.id, id);
  if (!mayDownload(a, template)) return deny(...(await refusal(Object.keys(a.templates).length ? "template" : "unpaid", user.id, id)));
  // Made first, so a file that fails is not counted.
  const file = await toDocx(r.data, letter);
  const got = await take(user.id, id, template, r.data.data.basics.name);
  if (got !== "ok") return deny(...(await refusal(got, user.id, id)));
  return new Response(file, { headers: { "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" } });
}
