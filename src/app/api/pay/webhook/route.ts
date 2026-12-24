import { dbReady } from "@/lib/server/auth";
import { hookSigned, markPaid } from "@/lib/server/pay";
/** Razorpay calls this too, so a payment counts even if the person closes the page straight after paying. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!hookSigned(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("bad signature", { status: 400 });
  const e = JSON.parse(raw) as { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };
  const p = e.payload?.payment?.entity;
  if ((e.event === "order.paid" || e.event === "payment.captured") && p?.order_id && p.id) { await dbReady(); await markPaid(p.order_id, p.id); }
  return new Response("ok");
}
