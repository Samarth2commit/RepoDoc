import { expect, test } from "vitest";
import { envFile } from "../../src/checks/env-file.js";
import { parseEnv } from "../../src/parse-env.js";
import { fakeContext } from "../helpers.js";

const run = (files: Record<string, string>) => envFile.run(fakeContext({ files }));

test("passes when every key is set", async () => {
  expect((await run({ ".env.example": "A=1\nB=", ".env": "A=2\nB=" })).status).toBe("pass");
});

test("fails when .env is missing", async () => {
  expect(await run({ ".env.sample": "A=1" })).toEqual({
    status: "error",
    message: ".env is missing",
    fix: "copy .env.sample to .env and fill in the values",
  });
});

test("names missing keys but never shows values", async () => {
  const result = await run({ ".env.example": "A=example-secret\nB=1\nC=1", ".env": "B=real-secret" });
  expect(result).toMatchObject({ status: "error", message: "2 keys missing from .env: A, C" });
  expect(JSON.stringify(result)).not.toContain("secret");
});

test("warns when a key is empty but the example has a value", async () => {
  const result = await run({ ".env.example": "A=1", ".env": "A=" });
  expect(result).toMatchObject({ status: "warn", message: "1 key empty in .env: A" });
  expect(result.fix).toBeTruthy();
});

test("accepts keys from .env.local", async () => {
  expect((await run({ ".env.example": "A=1\nB=1", ".env": "A=1", ".env.local": "B=1" })).status).toBe("pass");
});

test("skips without an example file", async () => {
  expect((await run({ ".env": "A=1" })).status).toBe("skip");
});

test("parses comments, export, quotes, multi-line values and Windows line endings", () => {
  const text = [
    "# comment", "", "export A=1", 'B="two # not a comment"', "C='three'", "D=four # comment",
    "E=", "F=# empty", '  G = "line one', 'NOT_A_KEY=x"', "# H=commented out", "I=a#b",
  ].join("\r\n");
  expect([...parseEnv(text)]).toEqual([
    ["A", "1"], ["B", "two # not a comment"], ["C", "three"], ["D", "four"],
    ["E", ""], ["F", ""], ["G", "line one\nNOT_A_KEY=x"], ["I", "a#b"],
  ]);
});
