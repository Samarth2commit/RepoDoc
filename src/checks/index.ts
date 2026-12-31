import type { Check } from "../types.js";
import { dependencies } from "./dependencies.js";
import { envFile } from "./env-file.js";
import { nodeVersion } from "./node-version.js";
import { ports } from "./ports.js";
import { pythonVersion } from "./python-version.js";
import { rubyVersion } from "./ruby-version.js";

export const checks: Check[] = [nodeVersion, pythonVersion, rubyVersion, envFile, dependencies, ports];
