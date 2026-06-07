import fs from "fs";
import path from "path";

const PUBLIC = path.join(process.cwd(), "public");

export const LOGO_CANDIDATES = ["logo.png", "logo.jpg", "logo.jpeg", "logo.webp", "logo.svg"];
export const BUILDING_CANDIDATES = [
  "building-1.jpg",
  "building-1.png",
  "building-1.jpeg",
  "building-1.webp",
  "building.jpg",
  "building.png",
  "building-1.svg",
];

export function findPublicFile(candidates: string[]) {
  for (const file of candidates) {
    const full = path.join(PUBLIC, file);
    if (fs.existsSync(full)) return { file, full };
  }
  return null;
}

export function fileToDataUri(fullPath: string) {
  const ext = path.extname(fullPath).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".svg"
            ? "image/svg+xml"
            : "application/octet-stream";
  return `data:${mime};base64,${fs.readFileSync(fullPath).toString("base64")}`;
}
