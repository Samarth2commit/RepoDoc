import { ENV_EXAMPLE_FILES, parseEnv } from "../parse-env.js";
import type { Check, Context } from "../types.js";

const COMPOSE_FILES = ["compose.yaml", "compose.yml", "docker-compose.yaml", "docker-compose.yml"];

// These point at services the project connects to, so they should be busy.
const SERVICE_PORT =
  /(^|_)(DB|DATABASE|SQL|POSTGRES|POSTGRESQL|PG|MYSQL|MARIADB|MSSQL|MONGO|MONGODB|REDIS|VALKEY|MEMCACHED|RABBITMQ|AMQP|KAFKA|NATS|MQTT|ELASTIC|ELASTICSEARCH|SMTP|MAIL|EMAIL|IMAP|LDAP|SSH|SFTP|FTP|PROXY)_/i;

export const ports: Check = {
  id: "ports",
  title: "Ports",
  async run(ctx) {
    const wanted = [...new Set([...(await envPorts(ctx)), ...(await composePorts(ctx))])];
    if (wanted.length === 0) return { status: "skip", message: "No ports found" };

    const busy: number[] = [];
    for (const port of wanted) {
      if (await ctx.isPortBusy(port)) busy.push(port);
    }
    if (busy.length === 0) {
      return { status: "pass", message: `${describe(wanted)} free` };
    }
    return {
      status: "warn",
      message: `${describe(busy)} already in use`,
      fix: "stop the process using it, or change the port (ignore this if the project is already running)",
    };
  },
};

function describe(numbers: number[]): string {
  return numbers.length === 1 ? `Port ${numbers[0]} is` : `Ports ${numbers.join(", ")} are`;
}

async function envPorts(ctx: Context): Promise<number[]> {
  for (const file of [".env", ...ENV_EXAMPLE_FILES]) {
    const text = await ctx.readText(file);
    if (text === null) continue;
    return [...parseEnv(text)]
      .filter(([key]) => /(^|_)PORT$/.test(key) && !SERVICE_PORT.test(key))
      .flatMap(([, value]) => toPort(value));
  }
  return [];
}

async function composePorts(ctx: Context): Promise<number[]> {
  for (const file of COMPOSE_FILES) {
    const text = await ctx.readText(file);
    if (text !== null) return parseComposePorts(text);
  }
  return [];
}

/** Reads only simple "host:container" entries under a ports: key. */
export function parseComposePorts(text: string): number[] {
  const found: number[] = [];
  let inPorts = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(#.*)?$/.test(line)) continue;
    const key = /^\s*ports:\s*(.*)$/.exec(line);
    if (key) {
      inPorts = true;
      const inline = /^\[(.*)\]/.exec(key[1]!);
      for (const item of inline?.[1]?.split(",") ?? []) found.push(...hostPort(item));
      continue;
    }
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (!item) inPorts = false;
    else if (inPorts) found.push(...hostPort(item[1]!));
  }
  return found;
}

function hostPort(item: string): number[] {
  const match = /^\s*(["']?)(\d+):\d+(?:\/tcp)?\1\s*(?:#.*)?$/.exec(item);
  return match ? toPort(match[2]!) : [];
}

function toPort(value: string): number[] {
  const port = /^\d+$/.test(value) ? Number(value) : 0;
  return port >= 1 && port <= 65535 ? [port] : [];
}
