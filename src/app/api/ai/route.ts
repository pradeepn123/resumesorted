import { askSchema } from "@/lib/ai";
import { AiError, allowance, answer, provider, refund, reserve } from "@/lib/server/ai";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
export const maxDuration = 90;
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in to use AI writing.", 401);
  const text = await req.text();
  if (text.length > 60_000) return deny("That is too much text for one request.", 413);
  let json: unknown; try { json = JSON.parse(text); } catch { return deny("Not valid.", 400); }
  const ask = askSchema.safeParse(json);
  if (!ask.success) return deny("That is too long, or something is missing. Shorten it and try again.", 400);
  // Not counted when the AI runs on this computer: that is you testing, and it costs nothing.
  const counted = provider() !== "local", cost = counted ? await reserve(user.id, ask.data) : 0;
  if (counted && !cost) return deny("You have used your AI requests. Paying for a resume adds more.", 402);
  try {
    const out = await answer(ask.data);
    return Response.json({ ...out, left: counted ? (await allowance(user.id)).left : null });
  } catch (e) {
    if (cost && (!(e instanceof AiError) || e.refund)) await refund(user.id, cost);
    return e instanceof AiError ? deny(e.message, e.status) : deny("The AI did not finish. Try again.", 500);
  }
}
