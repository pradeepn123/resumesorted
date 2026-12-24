import { auth, dbReady } from "./auth";
export async function userFrom(req: Request) { await dbReady(); return (await auth.api.getSession({ headers: req.headers }))?.user ?? null; }
/** Changes must come from our own pages. */
export const sameOrigin = (req: Request) => { const o = req.headers.get("origin"); try { return !o || new URL(o).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; } };
export const deny = (error: string, status: number) => Response.json({ error }, { status });
