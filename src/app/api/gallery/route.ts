import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedFile, deleteStoredFile } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  return NextResponse.json(
    await prisma.galleryItem.findMany({
      where: type ? { type } : undefined,
      orderBy: { sortOrder: "asc" },
    })
  );
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const title = (formData.get("title") as string) || file?.name || "Gallery item";
    const type = (formData.get("type") as string) || "image";
    if (!file) return NextResponse.json({ error: "No file selected" }, { status: 400 });

    const saved = await saveUploadedFile(file, "gallery");
    const item = await prisma.galleryItem.create({
      data: { title, type, url: saved.url, publicId: saved.id },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (e) {
    console.error("Gallery upload error:", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { id } = await req.json();
    const item = await prisma.galleryItem.findUnique({ where: { id } });
    if (item?.publicId) await deleteStoredFile(item.publicId);
    await prisma.galleryItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Gallery delete error:", e);
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
