// Distinct asset URLs keep previously cached, incompatible script versions out of new pages.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const index = read("index.html");
const version = read("sw.js").match(/tischzeit-v(\d+)/)[1];
const base = "tischzeit-" + version;
if (!index.includes(base + ".js") || !index.includes(base + ".css"))
  throw Error("Update asset names in index.html");
writeFileSync(
  base + ".js",
  [
    "passkey-client.js",
    "icons.js",
    "family.js",
    "recipes.js",
    "season.js",
    "plus.js",
    "app.js",
    "sync.js",
  ]
    .map(read)
    .join("\n;\n"),
);
copyFileSync("plus.css", base + ".css");
for (const [file, title] of [
  ["tag", "Tagesansicht"],
  ["monat", "Monatsansicht"],
  ["anmelden", "GitHub-Anmeldung"],
]) {
  writeFileSync(
    file + ".html",
    index.replace("Tischzeit · Familienküche", "Tischzeit · " + title),
  );
}
