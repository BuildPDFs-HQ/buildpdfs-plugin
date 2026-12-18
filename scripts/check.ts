// Checks the plugin files before a merge or a release. It needs no secrets and no network.
// Run: bun scripts/check.ts          the offline checks (CI runs these on every pull request)
//      bun scripts/check.ts --urls   also checks that every listing URL answers 200 (manual workflow)
import { lstatSync } from "node:fs";

const MCP_URL = "https://buildpdfs.com/api/mcp";
const SERVER = "buildpdfs";
const SKILL = "skills/buildpdfs/SKILL.md";
const TOOLS = ["create_document", "edit_document", "get_document", "list_documents", "list_templates"];
const VERSIONED = [
  "plugin.json",
  "claude/.claude-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
  ".antigravity-plugin/plugin.json",
  "gemini-extension.json",
];
const MARKETPLACES = [".claude-plugin/marketplace.json", ".agents/plugins/marketplace.json"];

const errors: string[] = [];
const notes: string[] = [];
const fail = (msg: string) => errors.push(msg);
const len = (s: string) => [...s].length;
const text = (path: string) => Bun.file(path).text();

// Every file git would ship: tracked, plus new files that are not ignored.
const git = (...args: string[]) => Bun.spawnSync(["git", ...args]).stdout.toString();
const files = git("ls-files", "-co", "--exclude-standard").split("\n").filter(Boolean);

// 1. Every JSON file parses.
const json: Record<string, any> = {};
for (const path of files.filter((f) => f.endsWith(".json"))) {
  try {
    json[path] = JSON.parse(await text(path));
  } catch (e) {
    fail(`${path}: ${(e as Error).message}`);
  }
}
for (const path of [...VERSIONED, ...MARKETPLACES, "mcp.json", ".mcp.json", "claude/.mcp.json", "mcp_config.json"]) {
  if (!json[path]) fail(`${path}: missing or does not parse`);
}

// 2. One version in every manifest and in the skill. Marketplace files have no version.
const versions: Record<string, string> = {};
for (const path of VERSIONED) versions[path] = json[path]?.version;
const skillText = await text(SKILL);
const front = /^---\n([\s\S]*?)\n---\n/.exec(skillText);
const skillMeta: any = front ? Bun.YAML.parse(front[1]) : {};
if (!front) fail(`${SKILL}: no front matter`);
versions[`${SKILL} metadata.version`] = skillMeta?.metadata?.version;
const distinct = new Set(Object.values(versions));
if (distinct.size !== 1) fail(`versions differ: ${JSON.stringify(versions)}`);
const version = [...distinct][0];
if (!/^\d+\.\d+\.\d+$/.test(String(version))) fail(`version "${version}" is not X.Y.Z`);
for (const path of MARKETPLACES) {
  const m = json[path] ?? {};
  if ("version" in m || "version" in (m.metadata ?? {})) fail(`${path}: remove "version" (only plugin manifests have one)`);
  for (const p of m.plugins ?? []) if ("version" in p) fail(`${path}: plugin "${p.name}" has a "version"; remove it`);
}

// 3. One MCP server, at the same URL, in every MCP file. Sign-in is OAuth: no headers, keys or commands.
const mcpFiles = [
  { path: ".mcp.json", field: "url", type: "http" },
  { path: "claude/.mcp.json", field: "url", type: "http" },
  { path: "mcp.json", field: "url", type: "streamable-http" },
  { path: "gemini-extension.json", field: "httpUrl" },
  { path: "mcp_config.json", field: "serverUrl" },
];
for (const { path, field, type } of mcpFiles) {
  const servers = json[path]?.mcpServers ?? {};
  const names = Object.keys(servers);
  if (names.join() !== SERVER) fail(`${path}: servers are ${JSON.stringify(names)}, expected ["${SERVER}"]`);
  const server = servers[SERVER] ?? {};
  if (server[field] !== MCP_URL) fail(`${path}: ${SERVER}.${field} is ${JSON.stringify(server[field])}, expected ${MCP_URL}`);
  if (type && server.type !== type) fail(`${path}: ${SERVER}.type is ${JSON.stringify(server.type)}, expected "${type}"`);
  for (const key of ["url", "httpUrl", "serverUrl"]) {
    if (key !== field && key in server) fail(`${path}: ${SERVER} has "${key}"; this app reads "${field}"`);
  }
  for (const key of ["headers", "command", "args", "env"]) {
    if (key in server) fail(`${path}: ${SERVER} has "${key}" (sign-in is OAuth only)`);
  }
}
if (json["gemini-extension.json"]?.mcpServers?.[SERVER]?.oauth?.enabled !== true) {
  fail(`gemini-extension.json: ${SERVER}.oauth.enabled must be true`);
}
if (json[".antigravity-plugin/plugin.json"]?.mcpServers !== "./mcp_config.json") {
  fail('.antigravity-plugin/plugin.json: "mcpServers" must be "./mcp_config.json"');
}
if (json[".cursor-plugin/plugin.json"]?.mcpServers !== "./.mcp.json") {
  fail('.cursor-plugin/plugin.json: "mcpServers" must be "./.mcp.json"');
}

// 4. ChatGPT listing text (plugin.json extensions.com.openai): limits and no selling words.
const openai = json["plugin.json"]?.extensions?.["com.openai"] ?? {};
const ui = openai.interface ?? {};
const maxLen = (value: unknown, max: number, label: string) => {
  if (typeof value !== "string" || !value.trim()) return fail(`ChatGPT ${label}: missing`);
  if (len(value) > max) fail(`ChatGPT ${label}: ${len(value)} characters, max ${max}`);
  if (value.includes("\t")) fail(`ChatGPT ${label}: has a tab`);
};
maxLen(ui.displayName, 30, "interface.displayName");
maxLen(ui.shortDescription, 30, "interface.shortDescription");
maxLen(ui.longDescription, 4000, "interface.longDescription");
if (!Array.isArray(ui.defaultPrompt) || ui.defaultPrompt.length !== 3) fail("ChatGPT interface.defaultPrompt: expected 3 prompts");
else ui.defaultPrompt.forEach((p: unknown, i: number) => maxLen(p, 128, `interface.defaultPrompt[${i}]`));
maxLen(openai.publication?.release_notes, 4000, "publication.release_notes");
const cases = openai.review?.test_cases ?? {};
if (cases.positive?.length !== 5) fail(`ChatGPT review.test_cases.positive: ${cases.positive?.length} cases, expected 5`);
if (cases.negative?.length !== 3) fail(`ChatGPT review.test_cases.negative: ${cases.negative?.length} cases, expected 3`);
const demo = openai.review?.demo_recording_url;
if (demo !== undefined && !/^https:\/\/\S+$/.test(demo)) {
  fail('ChatGPT review.demo_recording_url: must be an https URL, or absent ("" clears the saved video)');
}
const listing = JSON.stringify({ interface: ui, notes: openai.publication?.release_notes });
const selling = listing.match(/\b(plans?|pric(e|es|ing)|upgrades?|trials?|subscri\w*|\$\d)\b/gi);
if (selling) fail(`ChatGPT text has selling words: ${selling.join(", ")}`);
for (const key of ["apps", "hooks", "test_credentials", "reviewer_instructions"]) {
  if (JSON.stringify(json["plugin.json"] ?? {}).includes(`"${key}"`)) fail(`plugin.json: key "${key}" is not allowed`);
}

// 5. The skill: Agent Skills front matter, size, no app names, every tool named.
const allowed = ["name", "description", "license", "compatibility", "metadata", "allowed-tools"];
for (const key of Object.keys(skillMeta ?? {})) if (!allowed.includes(key)) fail(`${SKILL}: front matter key "${key}" is not allowed`);
if (skillMeta?.name !== "buildpdfs") fail(`${SKILL}: name must be "buildpdfs" (the folder name)`);
if (typeof skillMeta?.description !== "string" || len(skillMeta.description) > 1024) fail(`${SKILL}: description missing or over 1024 characters`);
if (skillText.split("\n").length >= 500) fail(`${SKILL}: 500 lines or more`);
for (const path of files.filter((f) => f.startsWith("skills/"))) {
  if (/\b(Claude|ChatGPT|OpenAI|Anthropic|Codex|Cursor|Gemini|Kiro|Antigravity|Copilot)\b/.test(await text(path))) {
    fail(`${path}: names an app (skills stay app-neutral)`);
  }
}
for (const path of [SKILL, "GEMINI.md"]) {
  const body = await text(path);
  for (const tool of TOOLS) if (!body.includes(tool)) fail(`${path}: does not name the tool ${tool}`);
}

// 6. Forbidden files and content.
for (const path of files) {
  const parts = path.split("/");
  const base = parts.at(-1)!;
  if ([".DS_Store", "Thumbs.db"].includes(base) || parts.includes("__MACOSX")) fail(`${path}: system file`);
  if (parts.slice(0, -1).includes("hooks") || base === "hooks.json") fail(`${path}: hooks are not allowed`);
  if (base.endsWith(".app.json")) fail(`${path}: .app.json is not allowed`);
  if (lstatSync(path).isSymbolicLink()) fail(`${path}: symbolic link`);
}
for (const line of git("ls-files", "-s").split("\n")) {
  if (line.startsWith("160000")) fail(`${line.split("\t")[1]}: git submodule`);
}
for (const path of ["package.json", "package-lock.json", "bun.lock", "CLAUDE.md"]) {
  if (files.includes(path)) fail(`${path} at the root is not allowed (apps install a root package.json; strict validate warns on CLAUDE.md)`);
}
const claude = json["claude/.claude-plugin/plugin.json"] ?? {};
for (const key of ["hooks", "userConfig", "mcpServers"]) if (key in claude) fail(`claude/.claude-plugin/plugin.json: "${key}" is not allowed`);
const secret = /client[_-]?secret|test_credentials|reviewer_instructions|\bsk-[A-Za-z0-9_-]{16,}|\bgh[pousr]_[A-Za-z0-9]{20,}|Bearer [A-Za-z0-9._-]{16,}/i;
const textFiles = files.filter((f) => !/\.(png|jpe?g|gif|webp|ico)$/i.test(f));
for (const path of textFiles.filter((f) => !f.startsWith("scripts/"))) {
  const body = await text(path);
  if (secret.test(body)) fail(`${path}: looks like a secret or a reviewer-only field`);
  if (/REPLACE/.test(body)) fail(`${path}: has a REPLACE placeholder`);
  if (/\bREST API\b/i.test(body)) fail(`${path}: mentions the REST API`);
}

// 7. Every icon and logo path in a manifest points to a file in the repo.
const assets: [string, string][] = [
  ["plugin.json", ui.composerIcon],
  ["plugin.json", ui.logo],
  ["claude/.claude-plugin/plugin.json", typeof claude.icon === "string" ? `claude/${claude.icon.replace(/^\.\//, "")}` : claude.icon],
  [".cursor-plugin/plugin.json", json[".cursor-plugin/plugin.json"]?.logo],
  [".antigravity-plugin/plugin.json", json[".antigravity-plugin/plugin.json"]?.logo],
];
for (const [path, asset] of assets) {
  if (typeof asset !== "string" || !files.includes(asset.replace(/^\.\//, ""))) fail(`${path}: icon or logo ${JSON.stringify(asset)} is not in the repo`);
}

// 8. claude/ is the plugin folder that the claude.ai directory takes. It may hold only these files, and the
// copies must equal their sources (scripts/claude.sh makes them). The marketplace installs this folder.
const CLAUDE_COPIES: Record<string, string> = {
  "claude/skills/buildpdfs/SKILL.md": SKILL,
  "claude/.claude-plugin/icon.png": "assets/icon.png",
  "claude/.mcp.json": ".mcp.json",
  "claude/LICENSE": "LICENSE",
};
const CLAUDE_FILES = [...Object.keys(CLAUDE_COPIES), "claude/.claude-plugin/plugin.json", "claude/README.md"];
for (const path of files.filter((f) => f.startsWith("claude/"))) {
  if (!CLAUDE_FILES.includes(path)) fail(`${path}: not allowed in claude/ (the directory takes only Claude plugin files)`);
}
for (const [copy, source] of Object.entries(CLAUDE_COPIES)) {
  const [a, b] = [Bun.file(copy), Bun.file(source)];
  if (!(await a.exists()) || !Buffer.from(await a.arrayBuffer()).equals(Buffer.from(await b.arrayBuffer()))) {
    fail(`${copy}: differs from ${source}; run sh scripts/claude.sh`);
  }
}
// The directory refuses plugin text with commands or the names of settings files (its policy check matches words).
// Install steps and file names belong in the root README, not in claude/.
const CLAUDE_TEXT_BANNED = /```|\.mcp\.json|\bclaude plugin\b|\b(npm|npx|bunx?|pnpm|yarn|pip|curl|wget|brew)\b|\$[A-Z_{]|scripts\/|CLAUDE\.md|SessionStart|--[a-z]/;
for (const path of ["claude/README.md", "claude/skills/buildpdfs/SKILL.md"]) {
  const found = (await text(path)).match(CLAUDE_TEXT_BANNED);
  if (found) fail(`${path}: ${JSON.stringify(found[0])} looks like a command or a settings file name; the claude.ai directory refuses it`);
}
for (const p of json[".claude-plugin/marketplace.json"]?.plugins ?? []) {
  if (p.source !== "./claude") fail(`.claude-plugin/marketplace.json: plugin "${p.name}" source must be "./claude"`);
}

// 9. Optional: every listing URL answers 200.
if (process.argv.includes("--urls")) {
  const urls = new Set<string>([MCP_URL.replace(/\/api\/mcp$/, "")]);
  for (const key of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) urls.add(ui[key]);
  for (const path of [...VERSIONED, ...MARKETPLACES]) {
    const m = json[path] ?? {};
    for (const key of ["homepage", "documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"]) urls.add(m[key]);
    urls.add(m.author?.url);
    for (const p of m.plugins ?? []) urls.add(p.homepage);
  }
  urls.delete(undefined as unknown as string);
  for (const url of urls) {
    let status: number | string = "no answer";
    for (const method of ["HEAD", "GET"]) {
      status = await fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(20_000) })
        .then((r) => r.status)
        .catch((e) => String(e?.name ?? e));
      if (status === 200) break;
    }
    if (status === 200) notes.push(`200 ${url}`);
    else fail(`${url} answered ${status}`);
  }
}

for (const note of notes) console.log(`  ${note}`);
if (errors.length) {
  console.error(errors.map((e) => `✘ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✔ ${files.length} files ok, version ${version}${process.argv.includes("--urls") ? ", all URLs answer 200" : ""}`);
