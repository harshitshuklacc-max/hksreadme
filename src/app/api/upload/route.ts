import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as string) || "uploads";
    if (!file) return NextResponse.json({ error: "No file selected" }, { status: 400 });

    const result = await saveUploadedFile(file, folder);
    return NextResponse.json({ url: result.url, publicId: result.id });
  } catch (e) {
    console.error("Upload error:", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
