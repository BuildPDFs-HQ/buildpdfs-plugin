# Changelog

One line for each change. Copy the top entry, in plain words, to `publication.release_notes` in `plugin.json`.

## Unreleased

## 1.2.1

- ChatGPT listing: the category is Creativity, the closest match for a tool that designs documents. The OpenAI check asked for a closer category than Productivity.

## 1.2.0

- ChatGPT listing: says that documents use credits from the BuildPDFs account, and that some accounts can choose the AI model.
- Skill and `GEMINI.md`: how to use the `model` field, and that each run uses credits. `GEMINI.md` no longer forbids other tools.
- Claude plugin: `claude/README.md` has no install commands or file names (the directory policy refuses them). The check keeps it so.
- Claude plugin: the skill no longer tells the assistant not to use other tools. It says when to use BuildPDFs, and to do it the user's way when they ask.
- Claude plugin: `claude/README.md` names the companies of the models that the BuildPDFs agent runs on.
- The Claude plugin moved to `claude/`: the claude.ai directory takes a folder with Claude files only. The marketplace installs `./claude`. `scripts/claude.sh` copies the shared files in, and the check fails when a copy differs.

## 1.1.1

- ChatGPT: `mcp.json` names the OAuth `authorizationUrl` and `tokenUrl`. The OpenAI upload check requires both, even with CIMD.

## 1.1.0

- `main` is the released version. The `release` branch is gone.
- New Antigravity files: `.antigravity-plugin/plugin.json` and `mcp_config.json`.
- Gemini CLI reads the server from `httpUrl` and signs in with OAuth.
- Codex installs from the checkout you added (`local` source), not from a second clone.
- Claude manifest: display name, icon, and links to docs, support and terms.
- The marketplace files have no version. The plugin manifests hold it.
- The skill has a license, a version and a Codex card (`agents/openai.yaml`). It now names `list_documents`.
- Removed the placeholder demo video URL from the ChatGPT listing.
- CI runs `claude plugin validate` and more checks. A tag builds the ChatGPT ZIP and the skill file.
- New README install links, `RELEASING.md`, `SECURITY.md`, `CONTRIBUTING.md` and `CODEOWNERS`.

## 1.0.0

- First release: create, edit and list designed PDF documents, browse templates, and get fresh PDF links.
