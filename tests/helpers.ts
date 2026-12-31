import type { Context } from "../src/types.js";

interface FakeMachine {
  /** File contents by path. Use an empty string for a folder. */
  files?: Record<string, string>;
  /** Command output by full command line, such as "python3 --version". */
  commands?: Record<string, string>;
  busyPorts?: number[];
  nodeVersion?: string;
}

/** A Context that never touches the real machine. */
export function fakeContext(machine: FakeMachine = {}): Context {
  const { files = {}, commands = {}, busyPorts = [], nodeVersion = "22.12.0" } = machine;
  return {
    root: "/fake/my-app",
    nodeVersion,
    exists: async (path) => path in files,
    readText: async (path) => files[path] ?? null,
    run: async (command, args) => commands[[command, ...args].join(" ")] ?? null,
    isPortBusy: async (port) => busyPorts.includes(port),
  };
}
