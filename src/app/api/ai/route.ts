import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { generatePromoImage, generatePromoText, shouldGenerateImage } from "@/lib/ai-image";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(await prisma.aiContent.findMany({ orderBy: { createdAt: "desc" } }));
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { prompt, type } = await req.json();
    if (!prompt) return NextResponse.json({ error: "Prompt required" }, { status: 400 });

    let content = "";
    let imageUrl: string | null = null;

    if (process.env.OPENAI_API_KEY) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a marketing copywriter for Education Hub Chhattisgarh coaching institute. Follow the user's prompt exactly.",
            },
            { role: "user", content: prompt },
          ],
        }),
      });
      const data = await res.json();
      content = data.choices?.[0]?.message?.content || "";
    } else {
      content = generatePromoText(prompt, type || "Promotion");
    }

    if (shouldGenerateImage(type || "")) {
      try {
        imageUrl = await generatePromoImage(prompt, type || "Promotion");
      } catch (imgErr) {
        console.error("AI image generation failed:", imgErr);
        content += "\n\n⚠️ Image could not be generated right now. Try again in a moment.";
      }
    }

    const saved = await prisma.aiContent.create({
      data: { prompt, content, type, imageUrl },
    });
    return NextResponse.json(saved);
  } catch (e) {
    console.error("AI generation error:", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Generation failed" }, { status: 400 });
  }
}
