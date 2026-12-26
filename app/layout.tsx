import type { Metadata, Viewport } from "next";
import "./style.css";
import "./journey.css";
import "./drills.css";
import "./study.css";
import type { CSSProperties, ReactNode } from "react";
import { basePath } from "@/src/config";
export const metadata: Metadata = {
  title: "ArchLab · CSC2104",
  description:
    "Study Computer Architecture at ECU with lecture notes, interactive exercises and mock exams.",
  manifest: basePath + "/manifest.webmanifest",
  icons: { icon: basePath + "/logo.svg", apple: basePath + "/icon-192.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f8fc",
};
export default function Layout({ children }: { children: ReactNode }) {
  const assets = {
    "--brand-logo": "url(" + basePath + "/logo.svg)",
  } as CSSProperties;
  return (
    <html lang="en">
      <body style={assets}>{children}</body>
    </html>
  );
}
