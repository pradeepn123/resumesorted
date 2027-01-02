/** Where a visit to the old onrender.com address should go: the same page on the site's own domain. Null when it is already in the right place. */
export function moved(host: string | null, path: string, env: { BETTER_AUTH_URL?: string; RENDER_EXTERNAL_URL?: string }) {
  if (!host || !env.BETTER_AUTH_URL || !env.RENDER_EXTERNAL_URL) return null;
  const home = new URL(env.BETTER_AUTH_URL), old = new URL(env.RENDER_EXTERNAL_URL);
  if (host.toLowerCase() !== old.host || home.host === old.host) return null;
  // Joined as text on purpose: new URL("//other.com", home) would leave the site.
  return home.origin + path;
}
