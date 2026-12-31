import type { Check, Context } from "../types.js";

const LOCKFILES = [
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lock",
  "bun.lockb",
];

export const multipleLockfiles: Check = {
  id: "multiple-lockfiles",
  title: "Lockfiles",
  async run(ctx: Context) {
    const present = (
      await Promise.all(LOCKFILES.map(async (file) => ((await ctx.exists(file)) ? file : null)))
    ).filter((file): file is string => file !== null);

    if (present.length === 0) {
      return { status: "skip", message: "No JS lockfile found" };
    }
    if (present.length === 1) {
      return { status: "pass", message: `Single lockfile: ${present[0]}` };
    }
    return {
      status: "warn",
      message: `Multiple lockfiles found: ${present.join(", ")}`,
      fix: "keep only the lockfile for your repo's package manager and remove the others",
    };
  },
};
