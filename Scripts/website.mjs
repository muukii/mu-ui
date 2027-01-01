// node Scripts/website.mjs <folder>: puts the public site together. `Website` holds only the page's own files;
// the web parts and the skill come from the plugin, and the Swift code from where Xcode compiles it.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = process.argv[2];
if (!out) throw new Error("Say where the site should go.");
const plugin = join(root, "plugins/mu-design-system"), skill = join(plugin, "skills/mu-design-system"), assets = join(skill, "assets");
const walk = (folder, at = "") => readdirSync(join(folder, at), { withFileTypes: true }).flatMap((each) => (each.isDirectory() ? walk(folder, join(at, each.name)) : [join(at, each.name)]));

mkdirSync(out, { recursive: true });
cpSync(join(assets, "web"), out, { recursive: true, filter: (file) => !/(?:^|\/)(?:snippets|example\.html)$/.test(file) });
cpSync(join(root, "Website"), out, { recursive: true });

// The code samples the page names, such as entries/button/ActionButton.swift.txt.
const swift = new Map(["Sources/MuUI", "Examples"].flatMap((folder) => walk(join(root, folder)).map((file) => [basename(file), join(root, folder, file)])));
const homes = { swift: (name) => swift.get(`${name}.swift`), kt: (name) => join(assets, "android", `${name}.kt`), web: (name) => join(assets, "web/snippets", `${name}.html`) };
for (const page of walk(join(root, "Website")).filter((file) => file.endsWith(".js"))) {
  for (const [, file, name, kind] of readFileSync(join(root, "Website", page), "utf8").matchAll(/"((?:entries|grid)\/(?:[^"]+\/)?([^"/]+)\.(swift|kt|web)\.txt)"/g)) {
    const home = homes[kind](name);
    if (!home || !existsSync(home)) throw new Error(`${page} names ${file}, which is nowhere`);
    cpSync(home, join(out, file));
  }
}

// The skill, to read on the site and to give to an AI.
cpSync(skill, join(out, "skill"), { recursive: true });
writeFileSync(join(out, "skill.json"), JSON.stringify(walk(skill).map((path) => ({ path, from: `skill/${path}` }))));
for (const file of ["llms.txt", "llms-web.txt"]) cpSync(join(plugin, file), join(out, file));

// Everything the page loads has to be there.
const html = readFileSync(join(out, "index.html"), "utf8");
const lost = [...html.matchAll(/(?:src|href)="([^":]+)"/g)].map(([, file]) => file).filter((file) => !existsSync(join(out, file)));
if (lost.length) throw new Error(`Missing: ${lost.join(", ")}`);
console.log(`${walk(out).length} files in ${out}`);
