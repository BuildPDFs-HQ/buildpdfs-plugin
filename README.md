# BuildPDFs plugin

[Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=BuildPDFs&connectorUrl=https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp) · [Add to Cursor](https://cursor.com/en/install-mcp?name=buildpdfs&config=eyJ1cmwiOiJodHRwczovL2J1aWxkcGRmcy5jb20vYXBpL21jcCJ9) · [Add to VS Code](https://vscode.dev/redirect/mcp/install?name=buildpdfs&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp%22%7D) · [Add to Kiro](https://kiro.dev/launch/mcp/add?name=buildpdfs&config=%7B%22url%22%3A%22https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp%22%7D)

![BuildPDFs](assets/logo.png)

The official BuildPDFs plugin for AI assistants and code editors. Ask for a document in plain words, or give your
notes, a draft or a file, and [BuildPDFs](https://buildpdfs.com) writes and lays out every page: cover, typography,
headings, tables, checklists, page numbers and a table of contents. You get a print-ready PDF link and an editor
link, and you can ask for changes in plain words.

Make lead magnet ebooks, course workbooks, kids' worksheets, planners, proposals, quotes and invoices, reports,
brochures, guides, resumes and book interiors, from one page to 50+. Start from scratch or from one of 150+ designed
templates.

Works with any BuildPDFs account, including Free. Each document uses your BuildPDFs credits, the same as in the web app.

## Install

| App | How |
|---|---|
| Claude (claude.ai, Desktop) | [Add to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=BuildPDFs&connectorUrl=https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp), then sign in when it asks |
| Claude Code | `claude plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `claude plugin install buildpdfs@buildpdfs` |
| Codex | `codex plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin`, then `codex plugin add buildpdfs@buildpdfs` |
| Cursor | [Add to Cursor](https://cursor.com/en/install-mcp?name=buildpdfs&config=eyJ1cmwiOiJodHRwczovL2J1aWxkcGRmcy5jb20vYXBpL21jcCJ9), or the Cursor Marketplace |
| VS Code, GitHub Copilot | [Add to VS Code](https://vscode.dev/redirect/mcp/install?name=buildpdfs&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp%22%7D), or `copilot plugin install BuildPDFs-HQ/buildpdfs-plugin` |
| Gemini CLI | `gemini extensions install https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Antigravity | `agy plugin install https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| Kiro | [Add to Kiro](https://kiro.dev/launch/mcp/add?name=buildpdfs&config=%7B%22url%22%3A%22https%3A%2F%2Fbuildpdfs.com%2Fapi%2Fmcp%22%7D), or Powers panel → Add Custom Power → Import power from a repository URL → `https://github.com/BuildPDFs-HQ/buildpdfs-plugin` |
| ChatGPT and others | [buildpdfs.com/integrations](https://buildpdfs.com/integrations) |

<details>
<summary>Other apps: add the server by hand</summary>

Add a remote MCP server with this URL. It uses Streamable HTTP and OAuth, so leave the key and header fields empty.

```
https://buildpdfs.com/api/mcp
```

</details>

### Let your assistant set it up

Paste this into your assistant:

```text
Install the BuildPDFs plugin from https://github.com/BuildPDFs-HQ/buildpdfs-plugin.
Read AGENTS.md in that repo for the install command for this app.
If this app cannot install plugins, add the remote MCP server https://buildpdfs.com/api/mcp (OAuth, no key).
```

## Sign in

The first tool call opens a browser. Sign in to BuildPDFs (email code or Google) and click **Allow**. There is no
API key to copy. If the browser does not open:

| App | What to do |
|---|---|
| Claude Code | Run `/mcp`, select `buildpdfs`, then **Authenticate** |
| Codex | Codex asks you to sign in when you install the plugin |
| Cursor | Open Cursor Settings, find `buildpdfs` in the MCP list, and click **Connect** |
| Gemini CLI | Run `/mcp auth buildpdfs` |

## What it runs, sends and fetches

This plugin has no code. It holds manifests, one skill and one context file:

- **One remote MCP server**, `https://buildpdfs.com/api/mcp` (Streamable HTTP, OAuth 2.1). Nothing runs on your
  computer.
- **Tools** (from the server): `create_document`, `edit_document`, `get_document`, `list_documents`,
  `list_templates`.
- **What goes to BuildPDFs**: the prompt, the source text and the file links that the assistant passes to a tool.
  BuildPDFs never receives your chat history.
- **Who writes the document**: BuildPDFs uses its own AI agent to write and lay out your document. That agent runs
  on OpenAI models through Vercel AI Gateway, so the prompt, the source text and the file links go to that model too.
- **What comes back**: document ids, titles, status, page counts, a PDF link (valid 1 hour) and an editor link.

Documents stay in your BuildPDFs account until you delete them. Disconnect an app at any time in BuildPDFs Settings
→ API & apps. Privacy: [buildpdfs.com/privacy](https://buildpdfs.com/privacy). Terms:
[buildpdfs.com/terms](https://buildpdfs.com/terms).

## Files

| Path | For |
|---|---|
| `plugin.json`, `mcp.json` | Agent Plugins format: ChatGPT and Codex (`extensions.com.openai`), Kiro Powers |
| `claude/` | The Claude plugin (Claude, Claude Code, Cowork, the claude.ai directory). `scripts/claude.sh` copies the skill, icon, `.mcp.json` and license into it |
| `.claude-plugin/marketplace.json` | Claude Code marketplace: installs `claude/` |
| `.cursor-plugin/plugin.json`, `.mcp.json` | Cursor |
| `.agents/plugins/marketplace.json` | Codex repo marketplace |
| `.antigravity-plugin/plugin.json`, `mcp_config.json` | Antigravity |
| `gemini-extension.json`, `GEMINI.md`, `commands/pdf.toml` | Gemini CLI |
| `skills/buildpdfs/` | When to use BuildPDFs and the create → wait → links flow; `agents/openai.yaml` is the Codex skill card |
| `assets/` | Logo and icon |
| `AGENTS.md` | Rules for agents that install or edit this plugin |
| `scripts/check.ts`, `.github/workflows/check.yml` | The check on every pull request: versions match, one server URL, no keys, ChatGPT text limits, forbidden files, `claude plugin validate` |
| `scripts/build.sh`, `.github/workflows/release.yml` | On a `vX.Y.Z` tag: build the ChatGPT ZIP and the skill file, and attach them to a GitHub Release |
| `.github/workflows/urls.yml` | A manual check that every listing URL answers |

## Releasing

`main` is the released version: the install commands read it. Make edits in a pull request. To release, raise the
version in every manifest, merge, then push a `vX.Y.Z` tag. See [RELEASING.md](RELEASING.md) for each directory.

## Support

Email support@buildpdfs.com or go to [buildpdfs.com/support](https://buildpdfs.com/support). To report a security
problem, see [SECURITY.md](SECURITY.md). To change this repo, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
