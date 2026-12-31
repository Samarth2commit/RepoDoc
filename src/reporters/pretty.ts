import pc from "picocolors";
import type { Report, Status } from "../types.js";

const ORDER: Exclude<Status, "skip">[] = ["error", "warn", "pass"];

export function formatPretty(report: Report, useColor: boolean): string {
  const color = pc.createColors(useColor);
  // Windows Terminal draws ✖, ✔ and ⚠ as emoji, which ignore colour and overlap the text.
  const symbols = {
    error: color.red("✗"),
    warn: color.yellow("!"),
    pass: color.green("✓"),
  };
  const lines = [
    `${color.bold("RepoDoctor")}  ${report.name}`,
    `Detected: ${report.detected.join(", ") || "no supported language"}`,
    "",
  ];

  const width = Math.max(...report.results.map((result) => result.title.length)) + 2;
  for (const status of ORDER) {
    for (const result of report.results.filter((entry) => entry.status === status)) {
      lines.push(`  ${symbols[status]} ${result.title.padEnd(width)}${result.message}`);
      if (result.fix) lines.push(`      ${color.cyan("Fix:")} ${result.fix}`);
    }
  }

  const count = (status: Status) => report.results.filter((r) => r.status === status).length;
  const summary = [plural(count("error"), "error"), plural(count("warn"), "warning"), `${count("pass")} passed`];
  if (count("skip") > 0) summary.push(`${count("skip")} skipped`);
  if (count("skip") < report.results.length) lines.push("");
  lines.push(summary.join(", "));
  return lines.join("\n");
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
