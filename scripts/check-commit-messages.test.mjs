import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  getCommitRange,
  isConventionalCommitSubject,
} from "./check-commit-messages.mjs";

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

test("checks full history when a push has no base commit", () => {
  assert.equal(getCommitRange("0".repeat(40), "a".repeat(40), false), "a".repeat(40));
  assert.equal(getCommitRange("b".repeat(40), "a".repeat(40), false), "a".repeat(40));
});

test("checks only commits added after an available base commit", () => {
  assert.equal(
    getCommitRange("b".repeat(40), "a".repeat(40), true),
    `${"b".repeat(40)}..${"a".repeat(40)}`,
  );
});

test("ignores the GitHub merge commit when validating a release push", () => {
  const repository = mkdtempSync(path.join(tmpdir(), "sajiola-merge-check-"));
  const git = (...args) =>
    execFileSync("git", args, { cwd: repository, stdio: "ignore" });

  try {
    git("init", "-b", "main");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.invalid");
    writeFileSync(path.join(repository, "base.txt"), "base\n");
    git("add", "base.txt");
    git("commit", "-m", "chore: add base");
    const baseSha = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repository,
      encoding: "utf8",
    }).trim();

    git("switch", "-c", "feature");
    writeFileSync(path.join(repository, "feature.txt"), "feature\n");
    git("add", "feature.txt");
    git("commit", "-m", "feat: add feature");
    const featureSha = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repository,
      encoding: "utf8",
    }).trim();
    git("switch", "main");
    writeFileSync(path.join(repository, "release.txt"), "release\n");
    git("add", "release.txt");
    git("commit", "-m", "docs: add release note");
    git("merge", "--no-ff", "feature", "-m", "Merge pull request #1 from feature");
    const mergeSha = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repository,
      encoding: "utf8",
    }).trim();

    const result = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("./check-commit-messages.mjs", import.meta.url))],
      {
        cwd: repository,
        encoding: "utf8",
        env: {
          ...process.env,
          EVENT_NAME: "push",
          PUSH_BEFORE_SHA: baseSha,
          PUSH_AFTER_SHA: mergeSha,
        },
      },
    );

    assert.equal(result.status, 0, result.stderr);

    const invalidTitle = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("./check-commit-messages.mjs", import.meta.url))],
      {
        cwd: repository,
        encoding: "utf8",
        env: {
          ...process.env,
          EVENT_NAME: "pull_request",
          PR_BASE_REF: "develop",
          PR_HEAD_REF: "feature",
          PR_BASE_SHA: baseSha,
          PR_HEAD_SHA: featureSha,
          PR_TITLE: "Update feature files",
        },
      },
    );

    assert.equal(invalidTitle.status, 1);
    assert.match(invalidTitle.stderr, /Pull request titles must use Conventional Commits/);
  } finally {
    rmSync(repository, { recursive: true, force: true });
  }
});
