// A portable, fully offline review copy. No lecture files or local progress are read.
import { buildSync } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const { outputFiles } = buildSync({
  stdin: {
    contents:
      'import {createRoot} from "react-dom/client"; import App from "./app/page";import "./app/style.css";import "./app/journey.css";import "./app/drills.css";import "./app/study.css"; createRoot(document.getElementById("root")).render(<App/>);',
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  tsconfig: "tsconfig.json",
  loader: { ".woff2": "dataurl" },
  jsx: "automatic",
  bundle: true,
  minify: true,
  write: false,
  platform: "browser",
  target: "es2022",
  outfile: "output/browser.js",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_BASE_PATH": '""',
    "process.env.NEXT_PUBLIC_HAS_SLIDES": '"false"',
    "process.env.NEXT_PUBLIC_SOUND_DATA": JSON.stringify(
      JSON.stringify(
        Object.fromEntries(
          ["cafe", "orbit", "chime", "success"].map((key) => [
            key,
            "data:audio/mpeg;base64," +
              readFileSync("public/" + key + ".mp3").toString("base64"),
          ]),
        ),
      ),
    ),
  },
});
const code = outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
const icon =
  "data:image/svg+xml;base64," +
  readFileSync("public/logo.svg").toString("base64");
const document = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>ArchLab 2.0 · Local preview</title>
<link rel="icon" href="${icon}"><style>${css}
body{--brand-logo:url(${icon})}</style></head>
<body><div id="root"></div><script>${code.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
mkdirSync("output", { recursive: true });
writeFileSync("output/ArchLab-2.0.html", document);
console.log("Created output/ArchLab-2.0.html");
