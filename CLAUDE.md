# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

pukuv - cname clash for DNS records, in TypeScript.

## Layout

- `index.ts`: single entry point (`run`).
- `README.md`, `USAGE.md`, `DESIGN.md`: docs.

## Conventions

- No runtime dependencies.
- Keep output deterministic and exit codes stable.
