import type { Check, Context } from "../types.js";

function parseMajor(raw: string): number | null {
  const m = /^(?:1\.)?(\d+)/.exec(raw.trim());
  return m ? Number(m[1]) : null;
}

export const javaVersion: Check = {
  id: "java-version",
  title: "Java version",
  async run(ctx: Context) {
    const pom = await ctx.readText("pom.xml");
    const gradle = pom ? null : (await ctx.readText("build.gradle.kts")) ?? (await ctx.readText("build.gradle"));
    const raw =
      (pom
        ? /<maven\.compiler\.(?:release|source)>\s*([\d.]+)\s*</.exec(pom)?.[1] ??
          /<java\.version>\s*([\d.]+)\s*</.exec(pom)?.[1]
        : null) ??
      (gradle
        ? /JavaLanguageVersion\.of\(\s*(\d+)\s*\)/.exec(gradle)?.[1] ??
          /sourceCompatibility\s*=\s*["']?([\d._]+)["']?/.exec(gradle)?.[1]
        : null);
    if (!raw) return { status: "skip", message: "No Java version requirement found" };

    const wanted = parseMajor(raw.replace(/_/g, "."));
    if (wanted === null) return { status: "skip", message: `Unrecognized Java version: ${raw}` };

    const fix = `install JDK ${wanted} or newer (https://adoptium.net/)`;
    const output = await ctx.run("java", ["-version"]);
    const foundRaw = /version\s+"([\d._]+)"/.exec(output ?? "")?.[1];
    const found = foundRaw ? parseMajor(foundRaw.replace(/_/g, ".")) : null;
    if (found === null) {
      return { status: "error", message: `Needs Java ${wanted}, but java was not found`, fix };
    }
    if (found >= wanted) {
      return { status: "pass", message: `Needs Java >= ${wanted}, found ${foundRaw}` };
    }
    return { status: "error", message: `Needs Java >= ${wanted}, found ${foundRaw}`, fix };
  },
};
