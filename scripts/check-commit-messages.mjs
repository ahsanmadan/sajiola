import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const subjectPattern =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9][a-z0-9._/-]*\))?(!)?: \S(?:.*\S)?$/;

export function isConventionalCommitSubject(subject) {
  return subjectPattern.test(subject);
}

export function getCommitRange(baseSha, headSha, baseCommitExists) {
  return /^0+$/.test(baseSha) || !baseCommitExists
    ? headSha
    : `${baseSha}..${headSha}`;
}

function main() {
  const isPullRequest = process.env.EVENT_NAME === "pull_request";
  const baseRef = isPullRequest
    ? process.env.PR_BASE_REF
    : undefined;
  const headRef = isPullRequest
    ? process.env.PR_HEAD_REF
    : undefined;

  if (isPullRequest && baseRef === "main" && headRef !== "develop") {
    console.error("Release PRs to main must come from develop.");
    process.exitCode = 1;
    return;
  }

  if (isPullRequest && !isConventionalCommitSubject(process.env.PR_TITLE ?? "")) {
    console.error("Pull request titles must use Conventional Commits.");
    process.exitCode = 1;
    return;
  }

  const baseSha = isPullRequest
    ? process.env.PR_BASE_SHA
    : process.env.PUSH_BEFORE_SHA;
  const headSha = isPullRequest
    ? process.env.PR_HEAD_SHA
    : process.env.PUSH_AFTER_SHA;

  if (!baseSha || !headSha || !/^[0-9a-f]{40,64}$/i.test(baseSha) || !/^[0-9a-f]{40,64}$/i.test(headSha)) {
    console.error("Cannot determine the commit range to validate.");
    process.exitCode = 1;
    return;
  }

  let baseCommitExists = /^0+$/.test(baseSha);
  if (!baseCommitExists) {
    try {
      execFileSync("git", ["cat-file", "-e", `${baseSha}^{commit}`], {
        stdio: "ignore",
      });
      baseCommitExists = true;
    } catch {
      baseCommitExists = false;
    }
  }

  const range = getCommitRange(baseSha, headSha, baseCommitExists);
  const subjects = execFileSync("git", ["log", "--no-merges", "--format=%s", range], {
    encoding: "utf8",
  })
    .split(/\r?\n/)
    .filter(Boolean);
  const invalid = subjects.filter((subject) => !isConventionalCommitSubject(subject));

  if (invalid.length > 0) {
    console.error("Commit subjects must use Conventional Commits:");
    for (const subject of invalid) console.error(`- ${subject}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
