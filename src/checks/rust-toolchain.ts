import semver from "semver";
import type { Check, Context } from "../types.js";

export const rustToolchain: Check = {
  id: "rust-toolchain",
  title: "Rust toolchain",
  async run(ctx: Context) {
    const toml = await ctx.readText("rust-toolchain.toml");
    const plain = toml ? null : await ctx.readText("rust-toolchain");
    const raw =
      (toml ? /^\s*channel\s*=\s*(["'])(.+?)\1/m.exec(toml)?.[2] : null) ??
      plain
        ?.split(/\r?\n/)
        .map((line) => line.replace(/#.*/, "").trim())
        .find(Boolean) ??
      null;
    if (!raw) return { status: "skip", message: "No rust-toolchain file found" };

    const fix = `install Rust toolchain ${raw} via rustup (https://rustup.rs/)`;
    const output = await ctx.run("rustc", ["--version"]);
    const found = /^rustc\s+(\d+\.\d+\.\d+)/i.exec(output ?? "")?.[1];
    if (!found) {
      return { status: "error", message: `Needs Rust ${raw}, but rustc was not found`, fix };
    }

    if (/^\d+(\.\d+){0,2}$/.test(raw)) {
      if (semver.satisfies(found, `~${raw}`)) {
        return { status: "pass", message: `Needs Rust ${raw}, found ${found}` };
      }
      return { status: "error", message: `Needs Rust ${raw}, found ${found}`, fix };
    }
    return { status: "pass", message: `Configured channel ${raw}, found rustc ${found}` };
  },
};
