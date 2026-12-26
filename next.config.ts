import type { NextConfig } from "next";
import { existsSync } from "node:fs";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const previews = existsSync("public/slides");
if (previews && (basePath || process.env.GITHUB_ACTIONS))
  throw new Error(
    "Build the public site from a clean checkout without public/slides.",
  );

const config: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_HAS_SLIDES: String(previews) },
  devIndicators: false,
  images: { unoptimized: true },
  turbopack: { root: process.env.ARCHLAB_WORKSPACE || process.cwd() },
};
export default config;
