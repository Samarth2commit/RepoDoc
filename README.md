<div align="center">

# RepoDoctor

### Cloned a repo and it won't run? Find out why in one command.

[![CI](https://github.com/Samarth2commit/RepoDoc/actions/workflows/ci.yml/badge.svg)](https://github.com/Samarth2commit/RepoDoc/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 20+](https://img.shields.io/badge/node-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Quick start](#quick-start) · [What it checks](#what-it-checks) · [Roadmap](#roadmap) · [Contribute](#contribute)

<img src="assets/demo.gif" alt="RepoDoctor finds a missing environment key and missing dependencies in my-app. After both are fixed, every check passes." width="850">

</div>

## The problem

You clone a project, follow the README, and it fails. You fix that error and hit the next one:

1. Wrong Node.js version.
2. Then a missing environment variable.
3. Then dependencies that were never installed.
4. Then a port that is already taken.

Many beginners give up here, before writing a single line of code.

**RepoDoctor shows you all of it at once, with a fix for each problem.** It works from the files the
project already has, so maintainers don't need to set anything up.

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/Samarth2commit/RepoDoc.git
cd RepoDoc
npm install
npm link
```

Now run it in any project:

```bash
cd path/to/any-project
repodoctor
```

**Want to see it find something?** From the RepoDoc folder, try the example app, which is broken on
purpose:

```bash
repodoctor examples/broken-app
```

```text
RepoDoctor  broken-app
Detected: Node.js

  ✗ Node.js version   Needs >=99, found 26.13.1
      Fix: install Node.js 99 (nvm install 99)
  ✗ Environment file  1 key missing from .env: JWT_SECRET
      Fix: add it to .env (see .env.example)
  ✗ Dependencies      node_modules is missing
      Fix: run npm install
  ✓ Ports             Port 3000 is free

3 errors, 0 warnings, 1 passed, 1 skipped
```

## How it works

```mermaid
flowchart LR
    A["Project files<br/>package.json, .env.example, ..."] --> C{"RepoDoctor<br/>compares"}
    B["Your machine<br/>versions, folders, ports"] --> C
    C --> D["One report<br/>every problem, with a fix"]
```

## What it checks

| Check | What it reads | What it catches |
| --- | --- | --- |
| **Node.js version** | `.nvmrc`, `.node-version`, `package.json` | A version the project doesn't support |
| **Python version** | `.python-version`, `pyproject.toml` | Python missing, or the wrong version |
| **Environment file** | `.env.example`, `.env.sample`, `.env.template` | No `.env`, missing keys, empty values |
| **Dependencies** | `package.json`, `requirements.txt`, `pyproject.toml` | No `node_modules` or Python virtual environment |
| **Ports** | `.env`, `.env.example`, Compose files | A port that is already in use |

It also suggests the right install command for npm, pnpm, Yarn or Bun, based on the lockfile.

## Safe to run on any repo

- **Read-only.** It never changes files, installs anything or stops processes.
- **Never runs the project's code.** It only reads files and runs commands such as `python --version`.
- **Never prints secret values.** You see the names of environment variables, nothing more.
- **Works offline.** No network requests, no telemetry, no AI.
- **Doesn't guess.** If it can't tell what a project needs, it skips that check.

## How it compares

| | Shows what's on your machine | Compares it with the project | Not tied to one framework |
| --- | :---: | :---: | :---: |
| `envinfo` | Yes | No | Yes |
| `flutter doctor` | Yes | No, checks your Flutter setup | No |
| **RepoDoctor** | Yes | **Yes** | **Yes** |

## Usage

```bash
repodoctor              # check the current folder
repodoctor ../my-app    # check another folder
repodoctor --json       # print the report as JSON, for scripts and CI
repodoctor --only node-version,ports
repodoctor ../my-app --skip env-file,dependencies --json
```

Use `repodoctor --help` to list the check IDs. Both flags take comma-separated IDs. If you use both,
`--skip` removes checks from the `--only` list. Only checks that run affect the report and exit code.
An unknown ID prints the valid IDs and exits with code 2.

| Exit code | Meaning |
| :---: | --- |
| `0` | No errors (there may be warnings) |
| `1` | At least one error |
| `2` | Bad usage, such as a missing folder |

## Roadmap

- [x] Node.js, Python, environment file, dependency and port checks
- [x] JSON output
- [ ] More languages: Go, Java, Ruby, Rust, PHP
- [ ] Services: Docker, PostgreSQL, MySQL, Redis
- [x] `--only` and `--skip` to choose checks
- [ ] Monorepo support
- [ ] A GitHub Action that comments the report on pull requests
- [ ] Plugins for community checks

## Contribute

**Your first contribution can be one small file and its test.** Each check stands on its own, so you
don't need to understand the whole codebase to add one.

| Level | Ideas |
| --- | --- |
| **Beginner** | Add a check for Go, Java, Ruby, Rust or PHP, or translate this README |
| **Intermediate** | Check Docker and databases, or show which process is using a port |
| **Advanced** | Build the GitHub Action, monorepo support or the plugin system |

1. Pick an [open issue](https://github.com/Samarth2commit/RepoDoc/issues) and comment that you'd like to work on it.
2. Follow [Add a check in 4 steps](CONTRIBUTING.md#add-a-check-in-4-steps), which includes a full example.
3. Open a pull request.

New to open source? Questions are welcome in any issue. Please also read our
[Code of Conduct](CODE_OF_CONDUCT.md).

## Built with

TypeScript, Node.js, Vitest and GitHub Actions. The tests run on Windows, macOS and Linux for every
change.

## License

[MIT](LICENSE)

---

<div align="center">

**If RepoDoctor saved you some setup time, give it a star so others can find it.**

</div>
