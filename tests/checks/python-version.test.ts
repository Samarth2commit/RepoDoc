import { expect, test } from "vitest";
import { parsePythonRange, pythonVersion } from "../../src/checks/python-version.js";
import { fakeContext } from "../helpers.js";

const pyproject = { "pyproject.toml": '[project]\nname = "app"\nrequires-python = ">=3.11"\n\n[tool.x]\n' };

test("passes when Python satisfies requires-python", async () => {
  const ctx = fakeContext({ files: pyproject, commands: { "python3 --version": "Python 3.12.4" } });
  expect(await pythonVersion.run(ctx)).toEqual({ status: "pass", message: "Needs >=3.11, found 3.12.4" });
});

test("fails with a fix when Python is too old", async () => {
  const ctx = fakeContext({ files: pyproject, commands: { "python3 --version": "Python 3.9.1" } });
  const result = await pythonVersion.run(ctx);
  expect(result).toMatchObject({ status: "error", message: "Needs >=3.11, found 3.9.1" });
  expect(result.fix).toBeTruthy();
});

test("ignores the Microsoft Store stub and falls back to py -3", async () => {
  const commands = { "python3 --version": "Python was not found; run without arguments", "py -3 --version": "Python 3.12.0" };
  expect((await pythonVersion.run(fakeContext({ files: pyproject, commands }))).status).toBe("pass");
});

test("fails when Python is missing", async () => {
  const result = await pythonVersion.run(fakeContext({ files: pyproject }));
  expect(result).toMatchObject({ status: "error", message: "Needs >=3.11, but Python was not found" });
});

test.each([
  ["3.12\n", "3.12.9", "pass"],
  ["3.12", "3.13.0", "error"],
  ["3.11\n3.12\n", "3.12.1", "pass"],
  ["pypy3.10", "3.10.1", "skip"],
])(".python-version %j with Python %s gives %s", async (pinned, version, status) => {
  const ctx = fakeContext({
    files: { ".python-version": pinned },
    commands: { "python3 --version": `Python ${version}` },
  });
  expect((await pythonVersion.run(ctx)).status).toBe(status);
});

test("skips when nothing is required", async () => {
  expect((await pythonVersion.run(fakeContext())).status).toBe("skip");
  const toolOnly = fakeContext({ files: { "pyproject.toml": '[tool.x]\nrequires-python = ">=3.11"\n' } });
  expect((await pythonVersion.run(toolOnly)).status).toBe("skip");
});

test.each([
  [">=3.10,<3.14", "3.13.2", true],
  [">=3.10,<3.14", "3.14.0", false],
  [">3.10", "3.10.1", true],
  ["~=3.11", "3.14.0", true],
  ["~=3.11", "4.0.0", false],
  ["~=3.11.2", "3.12.0", false],
  ["==3.11.*", "3.11.7", true],
  [">=3.9, !=3.10.*", "3.10.4", false],
])("range %s with %s is %s", (range, version, expected) => {
  expect(parsePythonRange(range)?.(version)).toBe(expected);
});

test.each(["^3.11", ">=3.11rc1", "~=3", ""])("range %j is not guessed", (range) => {
  expect(parsePythonRange(range)).toBeNull();
});
