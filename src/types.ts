export type Status = "pass" | "warn" | "error" | "skip";

export interface CheckResult {
  status: Status;
  message: string;
  fix?: string; // required for warn and error
}

export interface Context {
  root: string;
  nodeVersion: string;
  /** Paths are relative to the repo root. */
  exists(path: string): Promise<boolean>;
  /** File contents, or null if the file can't be read. */
  readText(path: string): Promise<string | null>;
  /** Runs a fixed command without a shell, with a timeout. Null on failure. */
  run(command: string, args: string[]): Promise<string | null>;
  isPortBusy(port: number): Promise<boolean>;
}

export interface Check {
  id: string; // "node-version"
  title: string; // "Node.js version"
  run(ctx: Context): Promise<CheckResult>;
}

export interface ReportEntry extends CheckResult {
  id: string;
  title: string;
}

export interface Report {
  name: string;
  detected: string[];
  results: ReportEntry[];
}
