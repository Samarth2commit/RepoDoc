import { execFile } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, resolve } from "node:path";
import type { Context } from "./types.js";

const COMMAND_TIMEOUT_MS = 5000;

export function createContext(root: string): Context {
  return {
    root,
    nodeVersion: process.versions.node,

    async exists(path) {
      try {
        await access(resolve(root, path));
        return true;
      } catch {
        return false;
      }
    },

    async readText(path) {
      try {
        const text = await readFile(resolve(root, path), "utf8");
        return text.replace(/^\uFEFF/, "");
      } catch {
        return null;
      }
    },

    run(command, args) {
      // Windows looks for programs in the working directory first, so running
      // inside the repo could start a python.exe that the repo ships.
      const cwd = process.platform === "win32" ? dirname(process.execPath) : root;
      return new Promise((done) => {
        execFile(
          command,
          args,
          { cwd, timeout: COMMAND_TIMEOUT_MS, windowsHide: true },
          (error, stdout, stderr) => done(error ? null : (stdout || stderr).trim()),
        );
      });
    },

    async isPortBusy(port) {
      // A port can be taken on one address only, so try each of them.
      for (const host of ["0.0.0.0", "::", "127.0.0.1", "::1"]) {
        if (await isAddressInUse(port, host)) return true;
      }
      return false;
    },
  };
}

function isAddressInUse(port: number, host: string): Promise<boolean> {
  return new Promise((done) => {
    const server = createServer();
    // Other errors (no IPv6, no permission) don't mean the port is taken.
    server.once("error", (error: NodeJS.ErrnoException) => done(error.code === "EADDRINUSE"));
    server.listen({ port, host, exclusive: true }, () => server.close(() => done(false)));
  });
}
