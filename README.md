# RepoDoctor

**Find out why a repo won't run on your machine, and how to fix it.**

You clone a project, follow the README, and it fails. The runtime version is wrong, an environment
variable is missing, dependencies aren't installed, or a port is taken. Each problem shows up one at
a time as a confusing error.

RepoDoctor reads the project's own files, works out what it needs, compares that with your machine,
and lists every problem at once with a fix for each.

```text
RepoDoctor  broken-app
Detected: Node.js

  ✖ Node.js version   Needs >=99, found 26.13.1
      Fix: install Node.js 99 (nvm install 99)
  ✖ Environment file  1 key missing from .env: JWT_SECRET
      Fix: add it to .env (see .env.example)
  ✖ Dependencies      node_modules is missing
      Fix: run npm install
  ✔ Ports             Port 3000 is free

3 errors, 0 warnings, 1 passed, 1 skipped
```

## Install

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/Samarth2commit/RepoDoc.git
cd RepoDoc
npm install
```

Try it on the example app, which has problems on purpose:

```bash
node dist/cli.js examples/broken-app
```

To use the `repodoctor` command in any folder, run `npm link` once.

## Usage

```bash
repodoctor              # check the current folder
repodoctor ../my-app    # check another folder
repodoctor --json       # print the report as JSON
```

| Exit code | Meaning |
| --- | --- |
| 0 | No errors (there may be warnings) |
| 1 | At least one error |
| 2 | Bad usage, such as a missing folder |

## Checks

| Check | Reads | Reports |
| --- | --- | --- |
| `node-version` | `.nvmrc`, `.node-version`, `engines.node` in `package.json` | Error if your Node.js version doesn't match |
| `python-version` | `.python-version`, `requires-python` in `pyproject.toml` | Error if Python is missing or doesn't match |
| `env-file` | `.env.example`, `.env.sample` or `.env.template` | Error if `.env` or any of its keys is missing, warning if a key is empty |
| `dependencies` | `package.json`, `requirements.txt`, `pyproject.toml` | Error if `node_modules` is missing, warning if there is no `.venv` or `venv` |
| `ports` | `PORT` and `*_PORT` in `.env`, Compose files | Warning if a port is already in use |

If RepoDoctor can't tell what a project needs, it skips the check instead of guessing.

## Safe to run

- **Read-only.** It never changes files, installs anything or stops processes.
- **It never runs the repo's code.** It only reads files and runs commands such as `python --version`.
- **It never prints secret values**, only the names of environment variables.
- **It works offline.** No network requests, no telemetry.

## Roadmap

- More languages: Go, Java, Ruby, Rust, PHP
- Services: Docker, PostgreSQL, MySQL, Redis
- `--only` and `--skip` to choose checks
- Monorepo support
- A GitHub Action that comments the report on pull requests

## Contributing

Each check is one small file with its own test, so adding one is a good first contribution.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## Tech stack

TypeScript, Node.js, Vitest, GitHub Actions

## License

[MIT](LICENSE)
