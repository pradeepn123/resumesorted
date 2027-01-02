import { adminFrom, change, changeSchema } from "@/lib/server/admin";
import { deny, sameOrigin } from "@/lib/server/session";
/** Every change made on the admin pages. Anyone who is not an admin is told it does not exist. */
export async function POST(req: Request) {
  const who = await adminFrom(req.headers);
  if (who.is !== "yes") return deny("Not found.", 404);
  if (!sameOrigin(req)) return deny("Not allowed.", 403);
  const c = changeSchema.safeParse(await req.json().catch(() => null));
  if (!c.success) return deny("Something is missing or not valid. Nothing was changed.", 400);
  const [message, status] = await change(who.email, c.data);
  return status ? deny(message, status) : Response.json({ message });
}
