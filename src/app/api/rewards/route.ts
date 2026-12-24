import { wallet } from "@/lib/server/rewards";
import { deny, userFrom } from "@/lib/server/session";
export async function GET(req: Request) {
  const user = await userFrom(req);
  return user ? Response.json(await wallet(user.id), { headers: { "cache-control": "no-store" } }) : deny("Log in first.", 401);
}
