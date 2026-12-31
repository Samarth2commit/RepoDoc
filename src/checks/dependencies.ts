import type { Check, CheckResult, Context } from "../types.js";

const NODE_INSTALL_COMMANDS: [lockfile: string, command: string][] = [
  ["pnpm-lock.yaml", "pnpm install"],
  ["yarn.lock", "yarn install"],
  ["bun.lock", "bun install"],
  ["bun.lockb", "bun install"],
];

export const dependencies: Check = {
  id: "dependencies",
  title: "Dependencies",
  async run(ctx) {
    const results = [await checkNode(ctx), await checkPython(ctx)].filter((result) => result !== null);
    if (results.length === 0) return { status: "skip", message: "No dependencies listed" };

    const status = (["error", "warn", "pass"] as const).find((s) => results.some((r) => r.status === s))!;
    const relevant = results.filter((result) => status === "pass" || result.status !== "pass");
    const fixes = relevant.flatMap((result) => result.fix ?? []);
    return {
      status,
      message: relevant.map((result) => result.message).join("; "),
      ...(fixes.length > 0 && { fix: fixes.join("; ") }),
    };
  },
};

async function checkNode(ctx: Context): Promise<CheckResult | null> {
  if (!listsNodeDependencies(await ctx.readText("package.json"))) return null;
  if (await ctx.exists("node_modules")) return { status: "pass", message: "node_modules found" };
  // Yarn Plug'n'Play does not use node_modules.
  if (await ctx.exists(".pnp.cjs")) return { status: "pass", message: "Yarn Plug'n'Play found" };

  let command = "npm install";
  for (const [lockfile, install] of NODE_INSTALL_COMMANDS) {
    if (await ctx.exists(lockfile)) {
      command = install;
      break;
    }
  }
  return { status: "error", message: "node_modules is missing", fix: `run ${command}` };
}

function listsNodeDependencies(packageJson: string | null): boolean {
  try {
    const pkg = JSON.parse(packageJson ?? "{}");
    return Object.keys({ ...pkg?.dependencies, ...pkg?.devDependencies }).length > 0;
  } catch {
    return false;
  }
}

async function checkPython(ctx: Context): Promise<CheckResult | null> {
  // Poetry keeps its environments outside the project, so we can't tell.
  if (await ctx.exists("poetry.lock")) return null;

  const hasRequirements = /^\s*[^#\s]/m.test((await ctx.readText("requirements.txt")) ?? "");
  // Many repos have a pyproject.toml that only configures tools.
  const hasProject = /^\s*dependencies\s*=\s*\[\s*(?:#.*\s*)*["']/m.test((await ctx.readText("pyproject.toml")) ?? "");
  if (!hasRequirements && !hasProject) return null;

  for (const folder of [".venv", "venv"]) {
    if (await ctx.exists(folder)) return { status: "pass", message: `${folder} found` };
  }
  const install = hasRequirements ? "pip install -r requirements.txt" : "pip install -e .";
  return {
    status: "warn",
    message: "No Python virtual environment (.venv or venv) found",
    fix: (await ctx.exists("uv.lock"))
      ? "run uv sync"
      : `run python -m venv .venv, activate it, then run ${install}`,
  };
}
