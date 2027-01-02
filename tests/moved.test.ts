import assert from "node:assert/strict";
import { test } from "node:test";
import { moved } from "../src/lib/moved";

const env = { BETTER_AUTH_URL: "https://cv.example.com", RENDER_EXTERNAL_URL: "https://cv.onrender.com" };

test("the old address sends people to the same page on the new one", () => {
  assert.equal(moved("cv.onrender.com", "/pricing?ref=a", env), "https://cv.example.com/pricing?ref=a");
  assert.equal(moved("CV.onrender.com", "/", env), "https://cv.example.com/");
});
test("the new address, unknown hosts and a site without its own domain are left alone", () => {
  assert.equal(moved("cv.example.com", "/", env), null);
  assert.equal(moved("10.0.0.1:10000", "/", env), null);
  assert.equal(moved(null, "/", env), null);
  assert.equal(moved("cv.onrender.com", "/", { RENDER_EXTERNAL_URL: env.RENDER_EXTERNAL_URL }), null);
  assert.equal(moved("cv.onrender.com", "/", { ...env, BETTER_AUTH_URL: env.RENDER_EXTERNAL_URL }), null);
});
test("a crafted path cannot send people to another site", () => {
  assert.equal(new URL(moved("cv.onrender.com", "//evil.com/x", env)!).host, "cv.example.com");
});
