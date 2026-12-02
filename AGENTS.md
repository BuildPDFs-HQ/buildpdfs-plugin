# Rules for agents

This repo is the source of the BuildPDFs plugin. It has no code: manifests, one skill, one Gemini context file and
logos. The MCP server and its tools live in the private BuildPDFs app, at `https://buildpdfs.com/api/mcp`.

1. Tool names and fields are a public contract: `create_document`, `edit_document`, `get_document`,
   `list_documents`, `list_templates`, and the fields `prompt`, `content`, `attachment_urls`, `template_id`,
   `document_id`. Directory reviews tested these names. Do not rename them here. If the server adds a tool or a
   field, update `skills/buildpdfs/SKILL.md` and `GEMINI.md`.
2. A release changes `version` in every manifest at once: `plugin.json`, `.claude-plugin/plugin.json`,
   `.claude-plugin/marketplace.json`, `.cursor-plugin/plugin.json`, `gemini-extension.json`.
   `bun scripts/check.ts` fails if they differ.
3. `main` is for edits. Directories read the `release` branch and the `vX.Y.Z` tags. To release: raise the
   version on `main`, then `git push origin main:release` and push the tag.
4. ChatGPT text (`plugin.json` → `extensions.com.openai`) must not mention plans, prices, upgrades or trials.
   `bun scripts/check.ts` checks it.
5. Never put a key, token or `headers` in `mcp.json` or `.mcp.json`. Sign-in is OAuth.
6. Skills stay provider-neutral: no "Claude" or "ChatGPT" in `skills/`.
