# Releasing

`main` is the released version. The install commands in the README read the default branch, so a merge to `main`
reaches people who installed from this repo. All edits go through a pull request.

## Who reads which copy

| Directory or app | What it reads | After a merge to `main` |
|---|---|---|
| Claude Code, installed with the README command | `main` of this repo | Nothing. Claude Code keeps an installed plugin on its version until `version` changes, so raise it. |
| Anthropic marketplace and the claude.ai directory | A commit that Anthropic pins, or the latest GitHub Release if Anthropic marks the plugin `releases-only` | Ask Anthropic to move the pin. Ask for `releases-only` once, so each GitHub Release is the update. |
| Cursor Marketplace | Cursor's own copy | Email marketplace-publishing@cursor.com with the repo and the commit. Ask for a re-index. |
| ChatGPT and Codex directory (OpenAI) | A ZIP that we upload by hand | Upload `buildpdfs-openai.zip` from the GitHub Release, submit it for review, then publish. A change to the MCP tools needs no new ZIP. A change to the listing text, skill or icons does. |
| Codex, installed with the README command | `main` of this repo | Nothing. |
| Gemini CLI | `main` of this repo. The extension gallery finds repos with the topic `gemini-cli-extension`. | Nothing. |
| Antigravity | `main` of this repo | Nothing. |
| Kiro (import from a repository URL) | `main` of this repo | Nothing. |
| One-click links (Claude connector, Cursor, VS Code, Kiro) | Only the server URL | Nothing. |

## Steps

1. Open a pull request. In it, raise `version` in every manifest and in the skill:
   `plugin.json`, `claude/.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.antigravity-plugin/plugin.json`,
   `gemini-extension.json` and `metadata.version` in `skills/buildpdfs/SKILL.md`.
   The marketplace files have no version.
2. Add the changes to `CHANGELOG.md` under the new version. Copy them, in plain words, to
   `extensions.com.openai.publication.release_notes` in `plugin.json`.
3. Run `sh scripts/claude.sh` (it copies the skill and the other shared files into `claude/`), then
   `bun scripts/check.ts`, `claude plugin validate . --strict` and `claude plugin validate claude --strict`.
   CI runs the checks on the pull request.
4. Merge the pull request.
5. Tag the merge commit and push the tag:

   ```bash
   git switch main && git pull
   git tag v1.2.0
   git push origin v1.2.0
   ```

6. The Release workflow checks the files again and stops if the tag is not `v` + the version. Then it makes a
   GitHub Release with `buildpdfs-openai.zip` and `buildpdfs.skill`. It uses only the built-in `GITHUB_TOKEN`.
7. Do the steps in the table for each directory that needs them.

To build the same files on your computer, run `sh scripts/build.sh`. They go to `dist/`, which git ignores.

## Versions

- Patch (1.1.1): text fixes.
- Minor (1.2.0): new manifest, new skill text, new install path.
- Major (2.0.0): a change that breaks an install, or a renamed tool. Tool names are a public contract, so avoid it.

To check that the listing URLs still answer, run the **URLs** workflow from the Actions tab, or
`bun scripts/check.ts --urls`.
