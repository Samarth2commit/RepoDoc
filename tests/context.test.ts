import { createServer, type AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { createContext } from "../src/context.js";

const ctx = createContext(fileURLToPath(new URL("../examples/broken-app", import.meta.url)));

test("reads files and returns null for missing ones", async () => {
  expect(await ctx.readText("package.json")).toContain("broken-app");
  expect(await ctx.readText("missing")).toBeNull();
  expect(await ctx.exists("missing")).toBe(false);
});

test("runs commands and returns null on failure", async () => {
  expect(await ctx.run(process.execPath, ["--version"])).toBe(process.version);
  expect(await ctx.run("repodoctor-no-such-command", [])).toBeNull();
});

test.each(["127.0.0.1", "0.0.0.0"])("detects a port in use on %s", async (host) => {
  const server = createServer();
  await new Promise<void>((done) => server.listen(0, host, done));
  const { port } = server.address() as AddressInfo;
  expect(await ctx.isPortBusy(port)).toBe(true);
  await new Promise((done) => server.close(done));
  expect(await ctx.isPortBusy(port)).toBe(false);
});
