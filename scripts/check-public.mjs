import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const root = process.argv[2] ?? ".";
const textExt = new Set([".html", ".css", ".js", ".mjs", ".ts", ".svg", ".md", ".yml", ".json"]);
const skipDirs = new Set(["node_modules", "dist", ".git"]);

const banned = [
  ["grok", "bot://"].join(""),
  ["docs.google.com/", "spreadsheets"].join(""),
  ["cursor.com/", "canvas"].join(""),
  ["google", "tagmanager"].join(""),
  ["google-", "analytics"].join(""),
  ["g", "tag("].join(""),
  ["plaus", "ible.io"].join(""),
  ["post", "hog"].join(""),
  ["Less admin. ", "More library."].join(""),
];

const required = [
  "Applied Agentic AI at SUTD Library",
  "The library's work, reimagined.",
  "Built for the work behind the library.",
  "Team Roster Manager",
  "Your Say on Our Databases",
  "SUTD Human Library",
  "Scopus Profile Builder",
  "Library Room Booking",
  "E-resources Radar",
  "PROPOSAL",
  "Internal tool",
  "Designed with AI.",
];

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const name of readdirSync(dir)) {
    if (root === "." && skipDirs.has(name)) continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else if (textExt.has(extname(name))) files.push(path);
  }
  return files;
}

const files = walk(root);
let failed = false;
const corpus = files.map((file) => readFileSync(file, "utf8")).join("\n");

for (const needle of banned) {
  if (corpus.includes(needle)) {
    console.error(`Forbidden string found under ${root}: ${needle}`);
    failed = true;
  }
}

for (const needle of required) {
  if (!corpus.includes(needle)) {
    console.error(`Missing required copy under ${root}: ${needle}`);
    failed = true;
  }
}

const links = corpus.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/g) ?? [];
const uniqueLinks = [...new Set(links)];
if (uniqueLinks.length !== 2) {
  console.error(`Expected 2 public Apps Script links under ${root}, found ${uniqueLinks.length}`);
  failed = true;
}

if (!corpus.includes("https://sutdlibrarybot.github.io/sutdhumanlibrary/")) {
  console.error(`Missing SUTD Human Library link under ${root}`);
  failed = true;
}

const pagesBase = "/sutd-library-sandbox/";

if (root === ".") {
  const viteConfig = readFileSync("vite.config.ts", "utf8");
  if (!viteConfig.includes(`base: "${pagesBase}"`)) {
    console.error(`vite.config.ts must set base to ${pagesBase}`);
    failed = true;
  }
  const videoExt = ".mp" + "4";
  if (corpus.includes(videoExt)) {
    console.error("Video files should not be referenced");
    failed = true;
  }
}

if (root === "dist") {
  const index = readFileSync("dist/index.html", "utf8");
  if (!index.includes(`${pagesBase}assets/`)) {
    console.error("dist/index.html is missing the GitHub Pages asset prefix");
    failed = true;
  }
  if (!corpus.includes(pagesBase) || !corpus.includes("Designed with AI.")) {
    console.error("built script is missing the Pages base or the explainer");
    failed = true;
  }
  if (corpus.includes(".mp" + "4")) {
    console.error("built site still references a video");
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`public check ok (${root}, ${files.length} text files)`);
