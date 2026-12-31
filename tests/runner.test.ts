import { expect, test } from "vitest";
import { formatJson } from "../src/reporters/json.js";
import { formatPretty } from "../src/reporters/pretty.js";
import { runChecks } from "../src/runner.js";
import type { Check } from "../src/types.js";
import { fakeContext } from "./helpers.js";

const passing: Check = {
  id: "passing",
  title: "Passing",
  run: async () => ({ status: "pass", message: "Fine" }),
};
const crashing: Check = {
  id: "crashing",
  title: "Crashing",
  run: async () => {
    throw new Error("secret-value");
  },
};

test("a crashing check becomes a warning and the others still run", async () => {
  const { results } = await runChecks(fakeContext(), [crashing, passing]);
  expect(results.map((result) => result.status)).toEqual(["warn", "pass"]);
  expect(results[0]!.message).toContain("crashing");
  expect(results[0]!.fix).toBeTruthy();
  expect(JSON.stringify(results)).not.toContain("secret-value");
});

test("reports the repo name and languages", async () => {
  const files = { "package.json": "{}", "requirements.txt": "" };
  const report = await runChecks(fakeContext({ files }), []);
  expect(report).toMatchObject({ name: "my-app", detected: ["Node.js", "Python"] });
});

test("reporters print the results", async () => {
  const report = await runChecks(fakeContext(), [crashing, passing]);
  expect(JSON.parse(formatJson(report))).toEqual(report);
  const text = formatPretty(report, false);
  expect(text).toContain("0 errors, 1 warning, 1 passed");
  expect(text).not.toContain("\u001b");
});
