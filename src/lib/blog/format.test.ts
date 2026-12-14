// Run: node --test src/lib/blog/format.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readingTime, slugify } from "./format.ts";

test("slugify makes URL-safe slugs", () => {
  assert.equal(slugify("Hello, World!"), "hello-world");
  assert.equal(slugify("  Café & Crème  "), "cafe-creme");
  assert.equal(slugify("Next.js 15: what's new?"), "next-js-15-what-s-new");
  assert.equal(slugify("!!!"), "");
});

test("slugify never returns a reserved route", () => {
  assert.equal(slugify("Admin"), "admin-post");
});

test("readingTime ignores code and has a 1 minute floor", () => {
  assert.equal(readingTime(""), 1);
  assert.equal(readingTime("word ".repeat(460)), 2);
  assert.equal(readingTime("```\n" + "code ".repeat(2000) + "\n```"), 1);
});
