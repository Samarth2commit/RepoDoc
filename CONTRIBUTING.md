# Contributing to RepoDoctor

Thanks for helping! Beginners are welcome. By taking part you agree to the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

You need Git and Node.js 22.12 or newer, on an even-numbered release (22, 24, 26). RepoDoctor itself
runs on Node.js 20, but the test runner needs a newer version.

Fork the repo on GitHub, then:

```bash
git clone https://github.com/<your-username>/RepoDoc.git
cd RepoDoc
npm install
npm test
node dist/cli.js examples/broken-app
```

After changing the code, run `npm run build` before running `node dist/cli.js` again.

**On Windows**, if every test fails with "Vitest failed to find the current suite", your terminal
opened the folder with a lowercase drive letter. Run `cd` with the full path and an uppercase letter,
such as `cd D:\code\RepoDoc`, and try again.

## How it works

`src/cli.ts` reads the flags, `src/runner.ts` runs every check, and `src/reporters/` prints the
results. Each check lives in `src/checks/` and returns one of these statuses:

| Status | When to use it |
| --- | --- |
| `pass` | The machine has what the project needs |
| `warn` | It might be a problem |
| `error` | The project will not run like this |
| `skip` | The project doesn't need this, or we can't tell |

## Add a check in 4 steps

This example checks the Bun version against a `.bun-version` file.

### 1. Create the check

`src/checks/bun-version.ts`:

```ts
import semver from "semver";
import type { Check } from "../types.js";

export const bunVersion: Check = {
  id: "bun-version",
  title: "Bun version",
  async run(ctx) {
    const wanted = (await ctx.readText(".bun-version"))?.trim();
    if (!wanted || !semver.validRange(wanted)) {
      return { status: "skip", message: "No Bun version requirement found" };
    }

    const fix = `install Bun ${wanted} (https://bun.sh/docs/installation)`;
    const found = semver.valid(await ctx.run("bun", ["--version"]));
    if (!found) {
      return { status: "error", message: `Needs ${wanted}, but Bun was not found`, fix };
    }

    const message = `Needs ${wanted}, found ${found}`;
    if (semver.satisfies(found, wanted)) return { status: "pass", message };
    return { status: "error", message, fix };
  },
};
```

Use only `ctx` to reach the machine. That keeps checks safe and lets tests use a fake machine.

### 2. Add it to the list

In `src/checks/index.ts`, import the check and add it to the `checks` array:

```ts
import { bunVersion } from "./bun-version.js";
```

If your check is for a new language, also add its files to `LANGUAGE_FILES` in `src/runner.ts`, so
the language appears in the "Detected" line.

### 3. Test it

`tests/checks/bun-version.test.ts`, covering pass, fail and skip:

```ts
import { expect, test } from "vitest";
import { bunVersion } from "../../src/checks/bun-version.js";
import { fakeContext } from "../helpers.js";

const files = { ".bun-version": "1.2.0\n" };

test("passes when the version matches", async () => {
  const ctx = fakeContext({ files, commands: { "bun --version": "1.2.0" } });
  expect((await bunVersion.run(ctx)).status).toBe("pass");
});

test("fails with a fix when the version is wrong", async () => {
  const ctx = fakeContext({ files, commands: { "bun --version": "1.0.0" } });
  const result = await bunVersion.run(ctx);
  expect(result.status).toBe("error");
  expect(result.fix).toBeTruthy();
});

test("skips when the project doesn't ask for Bun", async () => {
  expect((await bunVersion.run(fakeContext())).status).toBe("skip");
});
```

### 4. Run everything and document it

```bash
npm run build
npm test
```

Try it on a real project, add a row to the checks table in the README, and open a pull request.

## Rules for checks

- **Read-only.** Never change files, install anything or stop processes.
- **Never run the repo's code.** Only read files and run fixed commands such as `go version`.
- **Never show secret values.** Key names are fine.
- **No network requests.**
- **No false alarms.** If you can't tell what the project needs, return `skip`.
- **Every `warn` and `error` needs a `fix`.**
- **Support Windows, macOS and Linux.**
- Ask in an issue before adding a dependency.

## Pull requests

1. Comment on an issue to say you're working on it.
2. Create a branch, and keep the change to one topic.
3. Open the pull request and fill in the template.

Stuck? Ask in the issue. Questions are welcome.
