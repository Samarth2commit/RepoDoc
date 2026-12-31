import { ENV_EXAMPLE_FILES, parseEnv } from "../parse-env.js";
import type { Check } from "../types.js";

export const envFile: Check = {
  id: "env-file",
  title: "Environment file",
  async run(ctx) {
    let exampleFile: string | undefined;
    let example = new Map<string, string>();
    for (const file of ENV_EXAMPLE_FILES) {
      const text = await ctx.readText(file);
      if (text === null) continue;
      exampleFile = file;
      example = parseEnv(text);
      break;
    }
    if (!exampleFile || example.size === 0) {
      return { status: "skip", message: "No example environment file with keys found" };
    }

    const env = await ctx.readText(".env");
    // Next.js, Vite and others also read .env.local, which overrides .env.
    const local = await ctx.readText(".env.local");
    if (env === null && local === null) {
      return {
        status: "error",
        message: ".env is missing",
        fix: `copy ${exampleFile} to .env and fill in the values`,
      };
    }

    // Only key names may be shown. Values can be secrets.
    const actual = new Map([...parseEnv(env ?? ""), ...parseEnv(local ?? "")]);
    const target = env === null ? ".env.local" : ".env";
    const missing = [...example.keys()].filter((key) => !actual.has(key));
    if (missing.length > 0) {
      return {
        status: "error",
        message: `${countKeys(missing)} missing from ${target}: ${missing.join(", ")}`,
        fix: `add ${missing.length === 1 ? "it" : "them"} to ${target} (see ${exampleFile})`,
      };
    }

    const empty = [...example].filter(([key, value]) => value && !actual.get(key)).map(([key]) => key);
    if (empty.length > 0) {
      return {
        status: "warn",
        message: `${countKeys(empty)} empty in ${target}: ${empty.join(", ")}`,
        fix: `set a value in ${target} (see ${exampleFile})`,
      };
    }
    return { status: "pass", message: `All ${countKeys([...example.keys()])} from ${exampleFile} set` };
  },
};

function countKeys(keys: string[]): string {
  return `${keys.length} ${keys.length === 1 ? "key" : "keys"}`;
}
