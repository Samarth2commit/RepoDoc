import semver from "semver";
import type { Check, Context } from "../types.js";

export const goVersion: Check = {
  id: "go-version",
  title: "Go version",
  async run(ctx: Context) {
    const goMod = await ctx.readText("go.mod");
    if (!goMod) return { status: "skip", message: "No go.mod found" };

    const wanted = /^go\s+(\d+\.\d+(?:\.\d+)?)\s*$/m.exec(goMod)?.[1];
    if (!wanted) return { status: "skip", message: "No Go version directive found in go.mod" };

    const fix = `install Go ${wanted} or newer (https://go.dev/dl/)`;
    const output = await ctx.run("go", ["version"]);
    const found = /go(\d+\.\d+(?:\.\d+)?)/.exec(output ?? "")?.[1];
    if (!found) {
      return { status: "error", message: `Needs Go >= ${wanted}, but Go was not found`, fix };
    }

    const coerce = (v: string) => semver.coerce(v)?.version ?? v;
    if (semver.gte(coerce(found), coerce(wanted))) {
      return { status: "pass", message: `Needs Go >= ${wanted}, found ${found}` };
    }
    return { status: "error", message: `Needs Go >= ${wanted}, found ${found}`, fix };
  },
};
