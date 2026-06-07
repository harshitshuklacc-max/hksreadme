"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { Copy, Download, Sparkles } from "lucide-react";

type AiItem = {
  id: string;
  prompt: string;
  content: string;
  imageUrl?: string | null;
  type: string;
  createdAt: string;
};

export default function AiGeneratorAdmin() {
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState("Instagram Ad");
  const [result, setResult] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<AiItem[]>([]);

  async function loadHistory() {
    const res = await fetch("/api/ai");
    if (res.ok) setHistory(await res.json());
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function generate() {
    setLoading(true);
    setError("");
    setImageUrl(null);
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, type }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Generation failed");
      return;
    }
    setResult(data.content || "");
    setImageUrl(data.imageUrl || null);
    loadHistory();
  }

  function copy() {
    navigator.clipboard.writeText(result);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
        <Sparkles className="text-blue-500" /> AI Promotion Generator
      </h2>
      <p className="text-slate-400 mb-6">
        Generates ad copy and promotional images using free open-source AI (Pollinations). No API key needed.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label>Type</Label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-11 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-white"
            >
              {[
                "Admission Campaign",
                "Instagram Ad",
                "Facebook Ad",
                "WhatsApp Promotion",
                "Google Ad",
                "Banner Text",
                "Marketing Headline",
                "Event Promotion",
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Your Prompt *</Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={6}
              placeholder="e.g. Admissions open for JEE/NEET batch 2025, 50% off early bird..."
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <Button onClick={generate} disabled={loading || !prompt.trim()}>
            {loading ? "Generating image & text..." : "Generate Promo"}
          </Button>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <Label>Generated Content</Label>
            {result && (
              <Button size="sm" variant="ghost" onClick={copy}>
                <Copy size={16} /> Copy
              </Button>
            )}
          </div>
          <div className="whitespace-pre-wrap text-sm bg-zinc-900 border border-zinc-800 p-4 rounded-lg min-h-[120px] text-slate-300">
            {result || "Generated content will appear here..."}
          </div>

          {imageUrl && (
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <Label>Promotional Image</Label>
                <a href={imageUrl} download="promo-ad.jpg" target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline">
                    <Download size={16} /> Download
                  </Button>
                </a>
              </div>
              <div className="rounded-xl overflow-hidden border border-blue-600/30">
                <Image src={imageUrl} alt="Generated promo" width={1024} height={768} className="w-full h-auto" unoptimized />
              </div>
            </div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="mt-10">
          <h3 className="font-bold text-white mb-4">History</h3>
          <div className="space-y-4">
            {history.map((h) => (
              <div key={h.id} className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                <p className="text-xs text-slate-500">
                  {h.type} · {new Date(h.createdAt).toLocaleString()}
                </p>
                <p className="font-medium text-blue-400 mb-2">{h.prompt.slice(0, 100)}...</p>
                {h.imageUrl && (
                  <Image src={h.imageUrl} alt="Past promo" width={400} height={300} className="rounded-lg mb-2 max-h-48 w-auto object-contain" unoptimized />
                )}
                <p className="text-sm text-slate-400 whitespace-pre-wrap">{h.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
