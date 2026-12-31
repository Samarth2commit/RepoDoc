import semver from "semver";
import type { Check, Context } from "../types.js";

export const nodeVersion: Check = {
  id: "node-version",
  title: "Node.js version",
  async run(ctx) {
    const wanted = await findRequirement(ctx);
    if (!wanted) return { status: "skip", message: "No Node.js version requirement found" };

    const range = toRange(wanted);
    if (!range) return { status: "skip", message: "The Node.js requirement is not a plain version or range" };

    const found = `Needs ${wanted}, found ${ctx.nodeVersion}`;
    if (semver.satisfies(ctx.nodeVersion, range, { includePrerelease: true })) {
      return { status: "pass", message: found };
    }
    return { status: "error", message: found, fix: suggestInstall(range) };
  },
};

async function findRequirement(ctx: Context): Promise<string | null> {
  for (const file of [".nvmrc", ".node-version"]) {
    const line = (await ctx.readText(file))
      ?.split(/\r?\n/)
      .map((text) => text.replace(/#.*/, "").trim())
      .find(Boolean);
    if (line) return line;
  }
  try {
    const engine = JSON.parse((await ctx.readText("package.json")) ?? "{}")?.engines?.node;
    return typeof engine === "string" && engine.trim() ? engine.trim() : null;
  } catch {
    return null; // Not valid JSON, so there is no requirement to read.
  }
}

function toRange(wanted: string): string | null {
  // A full version such as 22.3.1 means "that release line, at least this build".
  if (/^v?\d+\.\d+\.\d+$/.test(wanted)) return semver.validRange(`^${wanted.replace(/^v/, "")}`);
  return semver.validRange(wanted); // Null for aliases such as lts/*.
}

function suggestInstall(range: string): string {
  const lowest = semver.minVersion(range);
  if (!lowest || lowest.major === 0) return `install a Node.js version matching ${range}`;
  // "22" installs the newest 22.x, so only suggest it if that would be accepted.
  const newestOfMajor = `${lowest.major}.9999.0`;
  const version = semver.satisfies(newestOfMajor, range) ? lowest.major : lowest.version;
  return `install Node.js ${version} (nvm install ${version})`;
}
