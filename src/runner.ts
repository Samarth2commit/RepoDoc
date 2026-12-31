import { basename } from "node:path";
import type { Check, Context, Report, ReportEntry } from "./types.js";

const LANGUAGE_FILES: Record<string, string[]> = {
  "Node.js": ["package.json", ".nvmrc", ".node-version"],
  Python: ["pyproject.toml", "requirements.txt", ".python-version"],
};

export async function runChecks(ctx: Context, checks: Check[]): Promise<Report> {
  const [detected, results] = await Promise.all([
    detectLanguages(ctx),
    Promise.all(checks.map((check) => runCheck(ctx, check))),
  ]);
  return { name: basename(ctx.root), detected, results };
}

async function runCheck(ctx: Context, check: Check): Promise<ReportEntry> {
  const { id, title } = check;
  try {
    return { id, title, ...(await check.run(ctx)) };
  } catch {
    // The error text is left out because it could quote a secret from a file.
    return {
      id,
      title,
      status: "warn",
      message: `The "${id}" check crashed, so its result is unknown`,
      fix: "this is a bug in RepoDoctor, please report it",
    };
  }
}

async function detectLanguages(ctx: Context): Promise<string[]> {
  const detected: string[] = [];
  for (const [language, files] of Object.entries(LANGUAGE_FILES)) {
    const found = await Promise.all(files.map((file) => ctx.exists(file)));
    if (found.includes(true)) detected.push(language);
  }
  return detected;
}
