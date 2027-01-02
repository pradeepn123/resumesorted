import { NextResponse, type NextRequest } from "next/server";
import { moved } from "@/lib/moved";

/** Login works only on the site's own domain, so visitors to the old address are sent there. */
export function proxy(req: NextRequest) {
  const to = moved(req.headers.get("host"), req.nextUrl.pathname + req.nextUrl.search, { BETTER_AUTH_URL: process.env.BETTER_AUTH_URL, RENDER_EXTERNAL_URL: process.env.RENDER_EXTERNAL_URL });
  return to ? NextResponse.redirect(to, 308) : NextResponse.next();
}

// Never /api: Razorpay's webhook and Render's health check still use the old address.
export const config = { matcher: "/((?!api/|_next/).*)" };
