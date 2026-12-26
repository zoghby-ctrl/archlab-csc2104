import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
const notices = [
  "react",
  "react-dom",
  "next",
  "three",
  "lucide-react",
  "zod",
  "@fontsource-variable/inter",
].map((name) => {
  const dir = join(
    process.env.ARCHLAB_WORKSPACE || process.cwd(),
    "node_modules",
    name,
  );
  const license = name === "next" ? "license.md" : "LICENSE";
  return name + "\n\n" + readFileSync(join(dir, license), "utf8");
});
writeFileSync(
  "out/licenses.txt",
  [readFileSync("LICENSE", "utf8"), ...notices].join("\n\n"),
);
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const publicBuild = Boolean(basePath || process.env.GITHUB_ACTIONS);
if (publicBuild) {
  const allowed = new Set([
    "chip.webp",
    "icon-192.png",
    "icon-512.png",
    "logo.svg",
    "manifest.webmanifest",
    "orbit.mp3",
    "cafe.mp3",
    "chime.mp3",
    "success.mp3",
  ]);
  const extra = readdirSync("public").filter((name) => !allowed.has(name));
  if (extra.length || existsSync("out/slides")) {
    throw new Error(
      "Unexpected public assets. Check the release before publishing.",
    );
  }
}
const files = readdirSync("out", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) =>
    ("/" + f.parentPath.slice(3) + "/" + f.name)
      .replaceAll("\\", "/")
      .replace(/^\/+/, "/"),
  )
  .filter(
    (f) =>
      /\.(js|css|woff2|webp|png|svg|webmanifest|mp3)$/.test(f) &&
      !f.endsWith("/sw.js"),
  )
  .sort();
const hash = createHash("sha256");
for (const file of [...files, "/index.html"])
  hash.update(file).update(readFileSync("out" + file));
const worker = readFileSync("scripts/offline.js", "utf8");
const prefix = "archlab-" + (basePath ? basePath + ":" : "");
const version = prefix + hash.update(worker).digest("hex").slice(0, 14);
const core = ["/", ...files.filter((f) => !f.startsWith("/slides/"))].map(
    (path) => basePath + path,
  ),
  slides = files.filter((f) => f.startsWith("/slides/"));
if (slides.length !== (existsSync("public/slides") ? 321 : 0))
  throw new Error(
    "Missing lecture renders. Run python scripts/sources.py and python scripts/slides.py before building.",
  );
writeFileSync(
  "out/sw.js",
  "const version=" +
    JSON.stringify(version) +
    ",prefix=" +
    JSON.stringify(prefix) +
    ",core=" +
    JSON.stringify(core) +
    ",slides=" +
    JSON.stringify(slides) +
    ";\n" +
    worker,
);
console.log({ version, core: core.length, slides: slides.length });
