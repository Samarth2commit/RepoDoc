export const ENV_EXAMPLE_FILES = [".env.example", ".env.sample", ".env.template"];

// KEY=value, where a quoted value may span several lines.
const ENTRY =
  /^[ \t]*(?:export[ \t]+)?([A-Za-z_][\w.-]*)[ \t]*=[ \t]*('[^']*'|"(?:\\[\s\S]|[^"\\])*"|[^\n]*)/gm;

export function parseEnv(text: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [, key, raw] of text.replace(/\r\n?/g, "\n").matchAll(ENTRY)) {
    entries.set(key!, cleanValue(raw!));
  }
  return entries;
}

function cleanValue(raw: string): string {
  const quoted = /^(['"])([\s\S]*)\1$/.exec(raw);
  if (quoted) return quoted[2]!;
  return raw.replace(/(^|\s)#.*$/, "").trim();
}
