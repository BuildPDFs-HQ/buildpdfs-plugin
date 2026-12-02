# BuildPDFs plugin

![BuildPDFs](assets/logo.png)

The official BuildPDFs plugin for AI assistants and code editors. Ask for a document in plain words, or give your
notes, a draft or a file, and [BuildPDFs](https://buildpdfs.com) writes and lays out every page: cover, typography,
headings, tables, checklists, page numbers and a table of contents. You get a print-ready PDF link and an editor
link, and you can ask for changes in plain words.

Make lead magnet ebooks, course workbooks, kids' worksheets, planners, proposals, quotes and invoices, reports,
brochures, guides, resumes and book interiors, from one page to 50+. Start from scratch or from one of 150+ designed
templates.

Connected apps need a paid BuildPDFs plan. The web app at buildpdfs.com works on every plan.

## Install

| App | How |
|---|---|
| Claude Code | `claude plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `claude plugin install buildpdfs@buildpdfs` |
| Codex | `codex plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `codex plugin add buildpdfs` |
| Cursor | Cursor Marketplace, or [one click](https://buildpdfs.com/integrations/cursor) |
| Kiro | Powers panel → Add Custom Power → Import power from a repository URL → `https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Gemini CLI | `gemini extensions install https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Claude, ChatGPT and others | [buildpdfs.com/integrations](https://buildpdfs.com/integrations) |

The first tool call opens a browser. Sign in to BuildPDFs (email code or Google) and click Allow. There is no API
key to copy.

## What it runs, sends and fetches

This plugin has no code. It holds manifests, one skill and one context file:

- **One remote MCP server**, `https://buildpdfs.com/api/mcp` (Streamable HTTP, OAuth 2.1). Nothing runs on your
  computer.
- **Tools** (from the server): `create_document`, `edit_document`, `get_document`, `list_documents`,
  `list_templates`.
- **What goes to BuildPDFs**: the prompt, the source text and the file links that the assistant passes to a tool.
  BuildPDFs never receives your chat history.
- **What comes back**: document ids, titles, status, page counts, a PDF link (valid 1 hour) and an editor link.

Documents stay in your BuildPDFs account until you delete them. Disconnect an app at any time in BuildPDFs Settings
→ API & apps. Privacy: [buildpdfs.com/privacy](https://buildpdfs.com/privacy). Terms:
[buildpdfs.com/terms](https://buildpdfs.com/terms).

## Files

| Path | For |
|---|---|
| `plugin.json`, `mcp.json` | Agent Plugins format: ChatGPT and Codex (`extensions.com.openai`), Kiro Powers |
| `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.mcp.json` | Claude, Claude Code, Cowork |
| `.cursor-plugin/plugin.json` | Cursor (uses `.mcp.json`) |
| `.agents/plugins/marketplace.json` | Codex repo marketplace |
| `gemini-extension.json`, `GEMINI.md`, `commands/pdf.toml` | Gemini CLI |
| `skills/buildpdfs/SKILL.md` | When to use BuildPDFs and the create → wait → links flow |
| `assets/` | Logo and icon |
| `AGENTS.md`, `scripts/check.ts`, `.github/workflows/check.yml` | Rules for editors and the check that runs on every push (versions match, no keys, no selling words) |

## Release

Edit on `main`. Raise `version` in every manifest in the same commit, run `bun scripts/check.ts`, then
`git push origin main:release` and push a `vX.Y.Z` tag. Directories read `release` and the tags, not `main`. To build the ZIP for the OpenAI plugin portal:

```bash
zip -r buildpdfs-openai.zip plugin.json mcp.json skills assets -x '*.DS_Store'
```

Support: support@buildpdfs.com · [buildpdfs.com/support](https://buildpdfs.com/support)
