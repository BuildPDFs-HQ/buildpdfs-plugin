# Rules for agents

This repo is the source of the BuildPDFs plugin. It has no code: manifests, one skill, one Gemini context file and
logos. The MCP server and its tools live in the private BuildPDFs app, at `https://buildpdfs.com/api/mcp`.

## If you are installing BuildPDFs for your user

Use the command for your app. Then tell the user to sign in: the first tool call opens a browser to sign in to
BuildPDFs. There is no key to copy.

| App | Command |
|---|---|
| Claude Code | `claude plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `claude plugin install buildpdfs@buildpdfs` |
| Codex | `codex plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `codex plugin add buildpdfs@buildpdfs` |
| Gemini CLI | `gemini extensions install https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Antigravity | `agy plugin install https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Other apps | Add the remote MCP server `https://buildpdfs.com/api/mcp` (Streamable HTTP, OAuth). |

## If you are editing this repo

1. Tool names and fields are a public contract: `create_document`, `edit_document`, `get_document`,
   `list_documents`, `list_templates`, and the fields `prompt`, `content`, `attachment_urls`, `template_id`,
   `document_id`, `model`. Directory reviews tested these names. Do not rename them here. If the server adds a tool or a
   field, update `skills/buildpdfs/SKILL.md` and `GEMINI.md`.
2. A version change goes in every manifest at once: `plugin.json`, `claude/.claude-plugin/plugin.json`,
   `.cursor-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `gemini-extension.json` and
   `metadata.version` in `skills/buildpdfs/SKILL.md`. The marketplace files have no version.
   `bun scripts/check.ts` fails if they differ.
   `claude/` is the Claude plugin folder. Do not edit its copies of the skill, icon, `.mcp.json` or license: edit
   the root files, then run `sh scripts/claude.sh`. The check fails when a copy differs.
3. `main` is the released version. The install commands read it. Make every edit in a pull request, and merge
   only when `main` is ready to ship. To release, raise the version in the pull request, merge, then push a
   `vX.Y.Z` tag. See `RELEASING.md`.
4. ChatGPT text (`plugin.json` → `extensions.com.openai`) must not mention plans, prices, upgrades or trials.
   `bun scripts/check.ts` checks it and the ChatGPT length limits.
5. Never put a key, token or `headers` in an MCP file (`mcp.json`, `.mcp.json`, `mcp_config.json`,
   `gemini-extension.json`). Sign-in is OAuth. Never add a repository secret.
6. Skills stay app-neutral: no app names (Claude, ChatGPT, Codex, Cursor and others) in `skills/`.
7. Do not add hooks, `.app.json`, a root `package.json` or a root `CLAUDE.md`. Directories reject them.
8. Before you change an app's manifest, read that app's current docs:
   - Claude Code plugins: https://code.claude.com/docs/en/plugins/manifest-reference
   - Codex plugins: https://developers.openai.com/codex/plugins
   - Cursor plugins: https://cursor.com/docs/plugins
   - Gemini CLI extensions: https://geminicli.com/docs/extensions/
   - Antigravity plugins: https://antigravity.google/docs/plugins
   - Agent Plugins format (`plugin.json`, `mcp.json`): https://agent-plugins.org
   - Agent Skills format: https://agentskills.io/specification
