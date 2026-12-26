// Run a production build in an isolated directory, excluding local slide renders.
import { cpSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve, join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const cwd = resolve("tmp/archlab-stage");
const env = {
  ...process.env,
  ARCHLAB_WORKSPACE: process.cwd(),
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_BASE_PATH: "",
};
if (existsSync(join(cwd, "public/slides")))
  throw new Error("Use a clean preview folder.");
for (const file of [
  "app",
  "content",
  "src",
  "package.json",
  "LICENSE",
  "tsconfig.json",
  "next.config.ts",
  "scripts/worker.mjs",
  "scripts/offline.js",
  "public/manifest.webmanifest",
  "public/logo.svg",
  "public/cafe.mp3",
  "public/orbit.mp3",
  "public/chime.mp3",
  "public/success.mp3",
  "public/icon-192.png",
  "public/icon-512.png",
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
])
  cpSync(file, join(cwd, file), { recursive: true });
for (const args of [
  [require.resolve("next/dist/bin/next"), "build"],
  ["scripts/worker.mjs"],
]) {
  const run = spawnSync(process.execPath, args, { cwd, env, stdio: "inherit" });
  if (run.error) throw run.error;
  if (run.status !== 0) process.exit(run.status ?? 1);
}
