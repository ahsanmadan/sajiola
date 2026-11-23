import assert from "node:assert/strict";
import test from "node:test";

import { isConventionalCommitSubject } from "./check-commit-messages.mjs";

test("accepts conventional subjects with and without a scope", () => {
  assert.equal(isConventionalCommitSubject("feat(landing-page): add public page"), true);
  assert.equal(isConventionalCommitSubject("fix: correct mobile navigation"), true);
});

test("accepts a breaking-change marker", () => {
  assert.equal(isConventionalCommitSubject("feat(api)!: remove legacy endpoint"), true);
});

test("rejects non-conventional or empty subjects", () => {
  assert.equal(isConventionalCommitSubject("update page"), false);
  assert.equal(isConventionalCommitSubject("feat: "), false);
});
