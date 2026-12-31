import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { EXAMPLES } from "../src/lib/examples";
import { SAMPLE_DATA } from "../src/lib/sample";
import { PAGES } from "../src/lib/seo";
import { JOBS_ON } from "../src/lib/site";
import { TEMPLATES } from "../src/lib/templates";

test("each job example quotes its own resume and uses a real template", () => {
  assert.equal(new Set(EXAMPLES.map((e) => e.slug)).size, EXAMPLES.length); assert.deepEqual(new Set(EXAMPLES.map((e) => e.who)), new Set(Object.keys(SAMPLE_DATA)));
  for (const e of EXAMPLES) {
    const lines = SAMPLE_DATA[e.who].sections.flatMap((s) => s.items.flatMap((i) => i.text.split("\n")));
    for (const [, strong] of e.swaps) assert.ok(lines.includes(strong), `${e.slug}: ${strong}`);
    assert.ok(TEMPLATES.some((t) => t.id === e.template), e.template); assert.ok(e.description.length <= 160, `${e.slug} ${e.description.length}`);
  }
});
test("every page is either listed for search or hidden from it", () => {
  const files = (readdirSync("src/app", { recursive: true }) as string[]).filter((f) => f.endsWith("page.tsx"));
  for (const f of files) {
    const path = "/" + f.replace(/\/?page\.tsx$/, ""), code = readFileSync(`src/app/${f}`, "utf8");
    if (path === "/resume-examples/[job]") continue;
    if (PAGES.includes(path === "/" ? "" : path)) assert.ok(code.includes(`path: "${path}"`), `${path} needs its own address`); else assert.match(code, /hidden\("/, `${path} should be hidden`);
  }
  assert.equal(PAGES.includes("/jobs"), JOBS_ON);
  assert.ok(existsSync("public/og.png") && existsSync("public/logo.png"));
});
