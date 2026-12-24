// The host asks this often to see that the site is up. It leaves the database alone so a free one can sleep.
export const dynamic = "force-dynamic";
export const GET = () => Response.json({ ok: true });
