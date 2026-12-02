// Checks the manifests: they parse, the versions agree, and the ChatGPT text has no selling words.
// Run: bun scripts/check.ts
const read = async (path: string) => JSON.parse(await Bun.file(path).text());
const errors: string[] = [];

const versioned = [
  "plugin.json",
  ".claude-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
  "gemini-extension.json",
];
const versions = new Map<string, string>();
for (const path of versioned) versions.set(path, (await read(path)).version);
const market = await read(".claude-plugin/marketplace.json");
versions.set(".claude-plugin/marketplace.json", market.plugins[0].version);
if (new Set(versions.values()).size !== 1) errors.push(`versions differ: ${JSON.stringify(Object.fromEntries(versions))}`);

for (const path of ["mcp.json", ".mcp.json", ".agents/plugins/marketplace.json"]) await read(path);
for (const path of ["mcp.json", ".mcp.json"]) {
  for (const [name, server] of Object.entries((await read(path)).mcpServers) as [string, { headers?: object }][]) {
    if (server.headers) errors.push(`${path}: ${name} has headers (OAuth only)`);
  }
}

const openai = JSON.stringify((await read("plugin.json")).extensions["com.openai"].interface);
const selling = openai.match(/\b(plans?|pric(e|es|ing)|upgrade|trial|subscri\w*|\$\d)\b/gi);
if (selling) errors.push(`ChatGPT text has selling words: ${selling.join(", ")}`);

const skill = await Bun.file("skills/buildpdfs/SKILL.md").text();
if (/\b(Claude|ChatGPT|Codex|Cursor|Gemini|Kiro)\b/.test(skill)) errors.push("skills/buildpdfs/SKILL.md names an app");

if (errors.length) {
  console.error(errors.map((e) => `✘ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✔ manifests ok, version ${[...versions.values()][0]}`);
