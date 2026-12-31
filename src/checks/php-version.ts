import semver from "semver";
import type { Check, Context } from "../types.js";

export const phpVersion: Check = {
  id: "php-version",
  title: "PHP version",
  async run(ctx: Context) {
    const raw = await ctx.readText("composer.json");
    if (!raw) return { status: "skip", message: "No composer.json found" };

    let pkg: { require?: { php?: string } };
    try {
      pkg = JSON.parse(raw);
    } catch {
      return { status: "skip", message: "Could not parse composer.json" };
    }
    const wanted = pkg.require?.php?.trim();
    if (!wanted) return { status: "skip", message: "No PHP version requirement in composer.json" };

    const fix = `install PHP matching ${wanted} (https://www.php.net/downloads.php)`;
    const output = await ctx.run("php", ["-v"]);
    const found = /^PHP\s+(\d+\.\d+\.\d+)/m.exec(output ?? "")?.[1];
    if (!found) {
      return { status: "error", message: `Needs PHP ${wanted}, but PHP was not found`, fix };
    }

    const normalized = wanted.replace(/\|\|/g, "||").replace(/,/g, " ");
    if (semver.validRange(normalized) && semver.satisfies(found, normalized)) {
      return { status: "pass", message: `Needs PHP ${wanted}, found ${found}` };
    }
    return { status: "error", message: `Needs PHP ${wanted}, found ${found}`, fix };
  },
};
