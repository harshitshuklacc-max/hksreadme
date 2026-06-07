"use client";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

type Item = { id: string; title: string; type: string; url: string };

export default function GalleryAdmin() {
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setItems(await (await fetch("/api/gallery")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function uploadFiles(files: FileList, type: string) {
    setUploading(true);
    setError("");
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", file.name);
      fd.append("type", type);
      const res = await fetch("/api/gallery", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || `Failed to upload ${file.name}`);
        break;
      }
    }
    setUploading(false);
    load();
  }

  async function del(id: string) {
    if (!confirm("Delete?")) return;
    await fetch("/api/gallery", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Gallery Management</h2>
      <p className="text-sm text-slate-400 mb-4">
        Photos and videos stored in your database. Max 4MB per file on free hosting.
      </p>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {["image", "video"].map((type) => (
          <div
            key={type}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files, type);
            }}
            className={`border-2 border-dashed rounded-xl p-8 text-center ${
              dragging ? "border-blue-500 bg-blue-950/30" : "border-zinc-700"
            }`}
          >
            <Upload className="mx-auto text-blue-500 mb-3" size={32} />
            <p className="font-semibold text-white mb-2">Upload {type}s</p>
            <p className="text-sm text-slate-400 mb-4">Drag & drop or click to upload</p>
            <label className="cursor-pointer">
              <input
                type="file"
                accept={type === "video" ? "video/*" : "image/*"}
                multiple
                className="hidden"
                onChange={(e) => e.target.files && uploadFiles(e.target.files, type)}
              />
              <span className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500">
                {uploading ? "Uploading..." : `Choose ${type}s`}
              </span>
            </label>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="relative group rounded-xl overflow-hidden border border-zinc-800">
            {item.type === "video" ? (
              <video src={item.url} className="w-full aspect-square object-cover" controls />
            ) : (
              <Image src={item.url} alt={item.title || "Gallery"} width={300} height={300} className="w-full aspect-square object-cover" unoptimized />
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button size="sm" variant="outline" onClick={() => del(item.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
