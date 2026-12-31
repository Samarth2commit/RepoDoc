import semver from "semver";
import type { Check, Context } from "../types.js";

type Matcher = (version: string) => boolean;

const COMMANDS: [string, string[]][] = [
  ["python3", ["--version"]],
  ["python", ["--version"]],
  ["py", ["-3", "--version"]],
];

export const pythonVersion: Check = {
  id: "python-version",
  title: "Python version",
  async run(ctx) {
    const requirement = await findRequirement(ctx);
    if (!requirement) return { status: "skip", message: "No Python version requirement found" };

    const { wanted, matches } = requirement;
    if (!matches) return { status: "skip", message: "The Python requirement is not a simple version or range" };

    const fix = `install a Python version matching ${wanted} (https://www.python.org/downloads/)`;
    const versions = await findPythons(ctx);
    if (versions.length === 0) {
      return { status: "error", message: `Needs ${wanted}, but Python was not found`, fix };
    }
    const match = versions.find(matches);
    if (match) return { status: "pass", message: `Needs ${wanted}, found ${match}` };
    return { status: "error", message: `Needs ${wanted}, found ${versions.join(", ")}`, fix };
  },
};

async function findRequirement(ctx: Context): Promise<{ wanted: string; matches: Matcher | null } | null> {
  const pinned = (await ctx.readText(".python-version"))
    ?.split(/\r?\n/)
    .map((line) => line.replace(/#.*/, "").trim())
    .filter(Boolean);
  if (pinned?.length) return { wanted: pinned.join(" or "), matches: matchPinned(pinned) };

  const project = (await ctx.readText("pyproject.toml"))?.split(/^\s*\[project\]\s*(?:#.*)?$/m)[1];
  const table = project?.split(/^\s*\[/m)[0];
  const wanted = /^\s*requires-python\s*=\s*(["'])(.+?)\1/m.exec(table ?? "")?.[2];
  return wanted ? { wanted, matches: parsePythonRange(wanted) } : null;
}

/** pyenv allows several versions, one per line. 3.12 means any 3.12 release. */
function matchPinned(pinned: string[]): Matcher | null {
  if (!pinned.every((version) => /^\d+(\.\d+){0,2}$/.test(version))) return null;
  return (version) => pinned.some((pin) => semver.satisfies(version, `~${pin}`));
}

/** Handles simple PEP 440 ranges such as ">=3.10,<3.14". Null for anything else. */
export function parsePythonRange(range: string): Matcher | null {
  const matchers: Matcher[] = [];
  for (const part of range.split(",").map((text) => text.trim()).filter(Boolean)) {
    const match = /^(>=|<=|>|<|==|!=|~=)\s*(\d+(?:\.\d+){0,2})(\.\*)?$/.exec(part);
    if (!match) return null;
    const [, operator, version, wildcard] = match;
    const matcher = toMatcher(operator!, version!, Boolean(wildcard));
    if (!matcher) return null;
    matchers.push(matcher);
  }
  return matchers.length > 0 ? (version) => matchers.every((matches) => matches(version)) : null;
}

function toMatcher(operator: string, version: string, wildcard: boolean): Matcher | null {
  const parts = version.split(".");
  const full = [...parts, "0", "0"].slice(0, 3).join(".");

  if (wildcard) {
    if (parts.length > 2) return null;
    const inLine: Matcher = (found) => semver.satisfies(found, `${version}.x`);
    if (operator === "==") return inLine;
    if (operator === "!=") return (found) => !inLine(found);
    return null;
  }
  switch (operator) {
    case ">=":
      return (found) => semver.gte(found, full);
    case "<=":
      return (found) => semver.lte(found, full);
    case ">":
      return (found) => semver.gt(found, full);
    case "<":
      return (found) => semver.lt(found, full);
    case "==":
      return (found) => semver.eq(found, full);
    case "!=":
      return (found) => semver.neq(found, full);
    default: // ~=3.11 allows any later 3.x, and ~=3.11.2 any later 3.11.x.
      if (parts.length === 1) return null;
      return (found) => semver.satisfies(found, `${parts.length === 2 ? "^" : "~"}${full}`);
  }
}

async function findPythons(ctx: Context): Promise<string[]> {
  const outputs = await Promise.all(COMMANDS.map(([command, args]) => ctx.run(command, args)));
  // The Microsoft Store stub prints a message instead of a version.
  const versions = outputs.map((output) => /^Python (\d+\.\d+\.\d+)/.exec(output ?? "")?.[1]);
  return [...new Set(versions.filter((version) => version !== undefined))];
}
