import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import prisma from "@/lib/db";
import { saveBuffer } from "@/lib/storage";
import fs from "fs";
import path from "path";
import { findPublicFile, LOGO_CANDIDATES, BUILDING_CANDIDATES, fileToDataUri } from "@/lib/media-files";

export const runtime = "nodejs";

async function uploadPublicFile(candidates: string[], folder: string) {
  const found = findPublicFile(candidates);
  if (!found) return null;

  const dataUri = fileToDataUri(found.full);
  const match = dataUri.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;

  const mimeType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  const saved = await saveBuffer(buffer, found.file, mimeType, folder);
  return saved.url;
}

export async function POST() {
  try {
    await requireAdmin();

    const urls: { logoUrl: string | null; heroImageUrl: string | null; buildingImages: string[] } = {
      logoUrl: null,
      heroImageUrl: null,
      buildingImages: [],
    };

    urls.logoUrl = await uploadPublicFile(LOGO_CANDIDATES, "branding");
    urls.heroImageUrl = await uploadPublicFile(BUILDING_CANDIDATES, "buildings");
    if (urls.heroImageUrl) urls.buildingImages.push(urls.heroImageUrl);

    for (let i = 2; i <= 4; i++) {
      const url = await uploadPublicFile(
        [`building-${i}.jpg`, `building-${i}.png`, `building-${i}.jpeg`, `building-${i}.webp`, `building-${i}.svg`],
        "buildings"
      );
      if (url) urls.buildingImages.push(url);
    }

    if (!urls.logoUrl && !urls.heroImageUrl) {
      return NextResponse.json(
        { error: "No images found in public/ folder. Use Upload buttons above instead." },
        { status: 400 }
      );
    }

    await prisma.websiteSettings.upsert({
      where: { id: "default" },
      update: {
        logoUrl: urls.logoUrl ?? undefined,
        heroImageUrl: urls.heroImageUrl ?? undefined,
        buildingImages: urls.buildingImages,
      },
      create: {
        id: "default",
        logoUrl: urls.logoUrl,
        heroImageUrl: urls.heroImageUrl,
        buildingImages: urls.buildingImages,
      },
    });

    return NextResponse.json({ success: true, urls });
  } catch (e) {
    console.error("Media sync error:", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Sync failed" }, { status: 400 });
  }
}
