import { expect, test } from "vitest";
import { dependencies } from "../../src/checks/dependencies.js";
import { fakeContext } from "../helpers.js";

const run = (files: Record<string, string>) => dependencies.run(fakeContext({ files }));
const node = { "package.json": '{ "dependencies": { "a": "1" } }' };

test("passes when node_modules exists", async () => {
  expect(await run({ ...node, node_modules: "" })).toEqual({ status: "pass", message: "node_modules found" });
});

test("passes for Yarn Plug'n'Play", async () => {
  expect((await run({ ...node, ".pnp.cjs": "" })).status).toBe("pass");
});

test.each([
  ["package-lock.json", "run npm install"],
  ["pnpm-lock.yaml", "run pnpm install"],
  ["yarn.lock", "run yarn install"],
  ["bun.lock", "run bun install"],
])("fails without node_modules and matches %s", async (lockfile, fix) => {
  expect(await run({ ...node, [lockfile]: "" })).toEqual({ status: "error", message: "node_modules is missing", fix });
});

test("warns when there is no Python virtual environment", async () => {
  const result = await run({ "requirements.txt": "flask\n" });
  expect(result.status).toBe("warn");
  expect(result.fix).toContain("pip install -r requirements.txt");
  expect((await run({ "requirements.txt": "flask\n", ".venv": "" })).status).toBe("pass");
});

test("reports Node.js and Python problems together", async () => {
  const result = await run({ ...node, "pyproject.toml": '[project]\ndependencies = [\n  "flask",\n]\n' });
  expect(result.status).toBe("error");
  expect(result.message).toContain("node_modules is missing; No Python virtual environment");
});

test.each([
  ["an empty repo", {}],
  ["no listed dependencies", { "package.json": "{}", "requirements.txt": "# none\n" }],
  ["a pyproject.toml that only configures tools", { "pyproject.toml": "[tool.ruff]\nline-length = 100\n" }],
  ["Poetry, which keeps environments elsewhere", { "requirements.txt": "flask", "poetry.lock": "" }],
])("skips for %s", async (_name, files) => {
  expect((await run(files as Record<string, string>)).status).toBe("skip");
});
