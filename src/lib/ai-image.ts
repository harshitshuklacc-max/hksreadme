import { saveBuffer } from "@/lib/storage";

const IMAGE_TYPES = new Set([
  "Instagram Ad",
  "Facebook Ad",
  "Banner Text",
  "Admission Campaign",
  "Event Promotion",
]);

export function shouldGenerateImage(type: string) {
  return IMAGE_TYPES.has(type);
}

export async function generatePromoImage(prompt: string, type: string) {
  const fullPrompt = [
    "Professional promotional advertisement poster",
    "Education Hub Chhattisgarh coaching institute",
    type,
    prompt,
    "modern design, blue and black theme, educational, high quality, clean layout",
  ].join(", ");

  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=1024&height=768&nologo=true&enhance=true`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(90000),
    headers: { "User-Agent": "EducationHubCG/1.0" },
  });

  if (!res.ok) throw new Error("Free AI image service unavailable. Try again in a moment.");

  const buffer = Buffer.from(await res.arrayBuffer());
  const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
  const ext = mimeType.includes("png") ? "png" : "jpg";

  const saved = await saveBuffer(buffer, `promo-${Date.now()}.${ext}`, mimeType, "ai-generated");
  return saved.url;
}

export function generatePromoText(prompt: string, type: string) {
  return `🎓 Education Hub Chhattisgarh
Your Gateway to Academic Success

📢 ${type}

${prompt}

✅ Expert faculty | Proven results | Small batches
📞 Call: 9098888246
📸 Instagram: @education_hub_korba_bsp_janjgi
📍 Bilaspur • Korba • Janjgir`;
}
