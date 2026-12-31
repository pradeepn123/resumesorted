import { findJobs, JobsError, jobsReady, tooMany } from "@/lib/server/jobs";
import { JOBS_ON } from "@/lib/site";
import { deny } from "@/lib/server/session";
/** Open to everyone: Adzuna's terms do not allow its jobs behind a login or a payment. */
export async function GET(req: Request) {
  if (!JOBS_ON) return deny("Not found.", 404);
  if (!jobsReady) return deny("Job search is not switched on yet.", 503);
  const q = new URL(req.url).searchParams, get = (k: string, max: number) => (q.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const title = get("title", 80), skills = get("skills", 400), place = get("place", 60), page = Math.min(10, Math.max(1, Math.floor(Number(q.get("page"))) || 1));
  if (!title && !skills) return deny("Enter a job title or a skill first.", 400);
  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return deny("That is a lot of searches. Try again in a few minutes.", 429);
  try { return Response.json(await findJobs(title, skills, place, page)); }
  catch (e) { return e instanceof JobsError ? deny(e.message, e.status) : deny("The search did not finish. Try again.", 500); }
}
