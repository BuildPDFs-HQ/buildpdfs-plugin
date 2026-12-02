# Contributing

In scope: the manifests, the skill, `GEMINI.md`, the docs and the checks in this repo.

Out of scope: the MCP server, its tools, billing and accounts. The server is not open source. Send those
questions and bug reports to support@buildpdfs.com.

Before you open a pull request:

1. Read `AGENTS.md`. Its rules apply to people too.
2. Run `bun scripts/check.ts`. If you have Claude Code, also run `claude plugin validate . --strict`.
3. Add one line to `CHANGELOG.md` under the next version.
