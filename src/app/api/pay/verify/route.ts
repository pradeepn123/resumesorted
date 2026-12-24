import { checkoutSigned, markPaid, ownsOrder, practice } from "@/lib/server/pay";
import { deny, sameOrigin, userFrom } from "@/lib/server/session";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const user = await userFrom(req);
  if (!user) return deny("Log in first.", 401);
  const b = await req.json().catch(() => ({})) as Record<string, unknown>;
  const orderId = String(b.orderId ?? ""), paymentId = String(b.paymentId ?? ""), signature = String(b.signature ?? "");
  if (!(await ownsOrder(user.id, orderId))) return deny("That payment was not found.", 404);
  const ok = orderId.startsWith("practice_") ? practice : checkoutSigned(orderId, paymentId, signature);
  if (!ok) return deny("The payment could not be confirmed.", 400);
  await markPaid(orderId, paymentId || "practice");
  return Response.json({ ok: true });
}
