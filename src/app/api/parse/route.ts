import { ImportError, MAX_BYTES, readFile } from "@/lib/parse/extract";

export const runtime = "nodejs";
export const maxDuration = 30;

const hits = new Map<string, number[]>();
/** 20 files a minute per visitor, counted on this server only. */
function tooMany(req: Request) {
  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local", now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(who) ?? []).filter((t) => now - t < 60_000);
  hits.set(who, [...recent, now]);
  return recent.length >= 20;
}

/** Reads an uploaded resume in memory and returns structured data. Nothing is stored or logged. */
export async function POST(req: Request) {
  const fail = (error: string, status: number) => Response.json({ error }, { status });
  if (tooMany(req)) return fail("Too many files at once. Wait a minute and try again.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 4096) return fail("This file is larger than 4 MB. Remove large images and try again.", 413);
  let file: FormDataEntryValue | null, look = false;
  try { const f = await req.formData(); file = f.get("file"); look = f.get("check") === "1"; } catch { return fail("No file was received.", 400); }
  if (!(file instanceof File)) return fail("No file was received.", 400);
  try {
    const { data, facts } = await readFile(file.name, new Uint8Array(await file.arrayBuffer()), look);
    return Response.json(look ? { data, facts } : { data });
  } catch (e) {
    if (e instanceof ImportError) return fail(e.message, 422);
    return fail("Something went wrong while reading this file.", 500);
  }
}
