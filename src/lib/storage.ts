import prisma from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel request body limit ~4.5MB

export function fileServeUrl(id: string) {
  return `/api/files/${id}`;
}

export function extractFileId(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/\/api\/files\/([^/?#]+)/);
  return match ? match[1] : null;
}

export async function saveBuffer(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  folder: string
) {
  if (buffer.length > MAX_BYTES) {
    throw new Error(`File too large. Maximum size is ${MAX_BYTES / 1024 / 1024}MB.`);
  }

  const stored = await prisma.storedFile.create({
    data: {
      filename,
      mimeType,
      size: buffer.length,
      data: buffer,
      folder,
    },
  });

  return { id: stored.id, url: fileServeUrl(stored.id) };
}

export async function saveUploadedFile(file: File, folder: string) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  return saveBuffer(buffer, file.name || "upload", file.type || "application/octet-stream", folder);
}

export async function getStoredFile(id: string) {
  return prisma.storedFile.findUnique({ where: { id } });
}

export async function deleteStoredFile(id: string) {
  try {
    await prisma.storedFile.delete({ where: { id } });
  } catch {
    /* already deleted */
  }
}

export async function deleteStoredFileByUrl(url: string | null | undefined) {
  const id = extractFileId(url);
  if (id) await deleteStoredFile(id);
}
