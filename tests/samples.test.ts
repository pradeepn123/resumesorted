import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { runChecks } from "../src/lib/check";
import { cleared, exampleParts, SAMPLE_PHOTOS, SAMPLES } from "../src/lib/sample";
import { resumeSchema } from "../src/lib/schema";
import { designFor, TEMPLATES } from "../src/lib/templates";

for (const [who, make] of Object.entries(SAMPLES)) test(`the ${who} example is good, valid and recognised as an example`, () => {
  const data = make(), r = { id: who, name: who, updatedAt: 1, design: designFor("ledger"), data }, { score, checks } = runChecks(r);
  assert.ok(resumeSchema.safeParse(r).success); assert.ok(existsSync(`public${data.basics.photo}`));
  assert.ok(score >= 90, `${score}: ${checks.filter((c) => !c.ok).map((c) => c.label).join(", ")}`);
  assert.ok(exampleParts(data).size >= 4); assert.equal(exampleParts(cleared(data)).size, 0, "all of it can be cleared");
});
test("every example and photo is used", () => {
  assert.deepEqual(new Set(TEMPLATES.map((t) => t.who)), new Set(Object.keys(SAMPLES)));
  assert.deepEqual(new Set(SAMPLE_PHOTOS), new Set(Object.values(SAMPLES).map((s) => s().basics.photo)));
});
