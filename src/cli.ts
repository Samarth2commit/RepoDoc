#!/usr/bin/env node
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import pc from "picocolors";
import { checks } from "./checks/index.js";
import { createContext } from "./context.js";
import { formatJson } from "./reporters/json.js";
import { formatPretty } from "./reporters/pretty.js";
import { runChecks } from "./runner.js";

const validIds = checks.map((check) => check.id);

const HELP = `Usage: repodoctor [path] [--only ids] [--skip ids] [--json]

Find out why a repo won't run on your machine, and how to fix it.

  path         folder to check (default: current folder)
  --only ids   run only these checks (comma-separated)
  --skip ids   skip these checks, even if listed in --only
  --json       print the report as JSON
  --help       show this help
  --version    show the version

Check IDs: ${validIds.join(", ")}
Exit codes: 0 no errors, 1 at least one error, 2 bad usage`;

function parseIds(value?: string) {
  return value?.split(",").map((id) => id.trim());
}

async function main(): Promise<number> {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        only: { type: "string" },
        skip: { type: "string" },
        json: { type: "boolean" },
        help: { type: "boolean" },
        version: { type: "boolean" },
      },
    });
  } catch (error) {
    return badUsage((error as Error).message);
  }
  const { values, positionals } = args;

  if (values.help) {
    console.log(HELP);
    return 0;
  }
  if (values.version) {
    const pkg = readFileSync(new URL("../package.json", import.meta.url), "utf8");
    console.log(JSON.parse(pkg).version);
    return 0;
  }
  if (positionals.length > 1) return badUsage("Expected only one path");

  const only = parseIds(values.only);
  const skip = parseIds(values.skip) ?? [];
  for (const id of [...(only ?? []), ...skip]) {
    if (!validIds.includes(id)) {
      return badUsage(`Unknown check "${id}". Valid IDs: ${validIds.join(", ")}`);
    }
  }
  const selected = checks.filter(({ id }) => (!only || only.includes(id)) && !skip.includes(id));

  const root = resolve(positionals[0] ?? ".");
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
    return badUsage(`Not a folder: ${root}`);
  }

  const report = await runChecks(createContext(root), selected);
  // picocolors always allows colour on Windows, even when output goes to a file.
  const useColor = pc.isColorSupported && (process.stdout.isTTY || Boolean(process.env.FORCE_COLOR));
  console.log(values.json ? formatJson(report) : formatPretty(report, useColor));
  return report.results.some((result) => result.status === "error") ? 1 : 0;
}

function badUsage(message: string): number {
  console.error(`${message}\nRun repodoctor --help for usage.`);
  return 2;
}

process.exitCode = await main();
