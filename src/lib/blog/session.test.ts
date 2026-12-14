// Run: node --test src/lib/blog/session.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.SESSION_SECRET = crypto.randomUUID();
process.env.ADMIN_PASSWORD = "test-only password";
const {
  createSessionToken,
  verifySessionToken,
  checkPassword,
  SESSION_MAX_AGE,
} = await import("./session.ts");

test("a fresh token verifies", async () => {
  assert.equal(await verifySessionToken(await createSessionToken()), true);
});

test("tampered, malformed and missing tokens fail", async () => {
  const t = await createSessionToken();
  const [exp, sig] = t.split(".");
  assert.equal(await verifySessionToken(`${Number(exp) + 999}.${sig}`), false);
  assert.equal(
    await verifySessionToken(
      `${exp}.${sig.startsWith("x") ? "y" : "x"}${sig.slice(1)}`,
    ),
    false,
  );
  assert.equal(await verifySessionToken("garbage"), false);
  assert.equal(await verifySessionToken(`${t}.extra`), false);
  assert.equal(await verifySessionToken(undefined), false);
});

test("expired tokens fail", async () => {
  const t = await createSessionToken(
    Date.now() - (SESSION_MAX_AGE + 60) * 1000,
  );
  assert.equal(await verifySessionToken(t), false);
});

test("password check", async () => {
  assert.equal(await checkPassword("test-only password"), true);
  assert.equal(await checkPassword("wrong"), false);
  assert.equal(await checkPassword(""), false);
});
