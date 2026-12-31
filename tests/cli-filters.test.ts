import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";
import { checks } from "../src/checks/index.js";
import type { Report } from "../src/types.js";

function run(...flags: string[]) {
  return spawnSync(process.execPath, ["dist/cli.js", "examples/broken-app", "--json", ...flags], {
    encoding: "utf8",
  });
}

function ids(stdout: string) {
  const report: Report = JSON.parse(stdout);
  return report.results.map((result) => result.id);
}

test("--only runs each selected check once in report order", () => {
  const result = run("--only", "env-file, python-version,env-file");
  expect(result.status).toBe(1);
  expect(ids(result.stdout)).toEqual(["python-version", "env-file"]);
});

test("--skip omits checks from the results", () => {
  const result = run("--skip", "ports,dependencies");
  const expected = checks.map((check) => check.id).filter((id) => id !== "ports" && id !== "dependencies");
  expect(ids(result.stdout)).toEqual(expected);
});

test("--skip removes errors from the selected checks and the exit code", () => {
  const result = run("--only", "env-file,python-version", "--skip", "env-file");
  expect(result.status).toBe(0);
  expect(ids(result.stdout)).toEqual(["python-version"]);
});

test.each(["--only", "--skip"])("%s rejects unknown IDs and lists the valid ones", (flag) => {
  const result = run(flag, "ports,unknown");
  expect(result.status).toBe(2);
  expect(result.stdout).toBe("");
  for (const check of checks) expect(result.stderr).toContain(check.id);
});
