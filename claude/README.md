# BuildPDFs plugin for Claude

Make designed, print-ready multi-page PDFs from a prompt or your notes: ebooks, workbooks, proposals, reports,
invoices and more.

BuildPDFs uses its own AI agent to write and lay out your document. The agent runs on models from OpenAI, Google and
Anthropic through Vercel AI Gateway: Auto by default, or the model that Claude asks for when you name one. Your
prompt, and the text and file links that Claude sends, go to BuildPDFs and to that model.

- `.mcp.json`: the BuildPDFs MCP server, `https://buildpdfs.com/api/mcp`. You sign in with your BuildPDFs account
  (OAuth) the first time a tool runs.
- `skills/buildpdfs/`: when to use BuildPDFs, and the create → wait → links flow.

Install in Claude Code:

```bash
claude plugin marketplace add BuildPDFs-HQ/buildpdfs-plugin
claude plugin install buildpdfs@buildpdfs
```

Each document uses your BuildPDFs credits, the same as in the web app. Docs: <https://buildpdfs.com/integrations>.
Support: <https://buildpdfs.com/support>.

`scripts/claude.sh` copies the skill, the icon, `.mcp.json` and the license here from the repo root. Edit the
root files, then run it.
