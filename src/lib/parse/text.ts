/** Text files do not say how they were saved. Reading one the wrong way garbles every accented letter. */
export function decode(buf: Uint8Array): string {
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder("utf-16le").decode(buf);
  if (buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder("utf-16be").decode(buf);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { return new TextDecoder("windows-1252").decode(buf); }
}
/** Takes away markdown's symbols and keeps the words. */
export const plainMarkdown = (t: string) => t
  .replace(/^\s*([-*_])(\s*\1){2,}\s*$/gm, "").replace(/^#{1,6}\s+/gm, "").replace(/^\s*>\s?/gm, "")
  .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
  // A profile link is worth more than its label.
  .replace(/\[([^\]]+)\]\((?:mailto:)?([^)\s]+)[^)]*\)/g, (_, label: string, url: string) => (label === url || /github|linkedin|@|portfolio|website/i.test(label + url) ? url : `${label} ${url}`))
  .replace(/(\*\*|__)(?=\S)(.+?)\1/g, "$2").replace(/(^|[\s(])([*_])(?=\S)([^*_\n]*?\S)\2(?=$|[\s).,;:|])/gm, "$1$3").replace(/`([^`\n]+)`/g, "$1");
