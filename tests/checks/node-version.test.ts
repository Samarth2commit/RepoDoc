import { expect, test } from "vitest";
import { nodeVersion } from "../../src/checks/node-version.js";
import { fakeContext } from "../helpers.js";

const run = (files: Record<string, string>, version = "22.12.0") =>
  nodeVersion.run(fakeContext({ files, nodeVersion: version }));
const engines = (node: string) => ({ "package.json": JSON.stringify({ engines: { node } }) });

test("passes when the version satisfies engines.node", async () => {
  expect((await run(engines(">=20"))).status).toBe("pass");
});

test("fails with a fix when the version is too old", async () => {
  expect(await run(engines(">=22"), "20.11.0")).toEqual({
    status: "error",
    message: "Needs >=22, found 20.11.0",
    fix: "install Node.js 22 (nvm install 22)",
  });
});

test.each([
  ["22", "22.99.1", "pass"],
  ["v22.3", "22.3.9", "pass"],
  ["v22.3", "22.4.0", "error"],
  ["22.3.1", "22.12.0", "pass"],
  ["22.3.1", "22.3.0", "error"],
  ["# comment\r\n22\r\n", "22.1.0", "pass"],
])(".nvmrc %j with Node %s gives %s", async (nvmrc, version, status) => {
  expect((await run({ ".nvmrc": nvmrc }, version)).status).toBe(status);
});

test("suggests a version that satisfies a narrow range", async () => {
  expect((await run({ ".nvmrc": "22.3" })).fix).toContain("nvm install 22.3.0");
});

test(".nvmrc wins over .node-version and package.json", async () => {
  const result = await run({ ".nvmrc": "22", ".node-version": "18", ...engines("16") });
  expect(result.status).toBe("pass");
});

test.each([
  ["no requirement", {}],
  ["an alias", { ".nvmrc": "lts/*" }],
  ["invalid package.json", { "package.json": "{ nope" }],
])("skips for %s", async (_name, files) => {
  expect((await run(files as Record<string, string>)).status).toBe("skip");
});
