import semver from "semver";
import type { Check, Context } from "../types.js";

export const rubyVersion: Check = {
  id: "ruby-version",
  title: "Ruby version",
  async run(ctx: Context) {
    const raw = (await ctx.readText(".ruby-version"))
      ?.split(/\r?\n/)
      .map((line) => line.replace(/#.*/, "").trim())
      .find(Boolean);
    if (!raw) return { status: "skip", message: "No .ruby-version found" };

    const wanted = raw.replace(/^ruby-/, "").trim();
    if (!/^\d+(\.\d+){0,2}$/.test(wanted)) {
      return { status: "skip", message: `Unrecognized Ruby version in .ruby-version: ${raw}` };
    }

    const fix = `install Ruby ${wanted} (https://www.ruby-lang.org/en/documentation/installation/)`;
    const output = await ctx.run("ruby", ["--version"]);
    const found = /^ruby\s+(\d+\.\d+\.\d+)/i.exec(output ?? "")?.[1];
    if (!found) {
      return { status: "error", message: `Needs Ruby ${wanted}, but Ruby was not found`, fix };
    }

    if (semver.satisfies(found, `~${wanted}`)) {
      return { status: "pass", message: `Needs Ruby ${wanted}, found ${found}` };
    }
    return { status: "error", message: `Needs Ruby ${wanted}, found ${found}`, fix };
  },
};
