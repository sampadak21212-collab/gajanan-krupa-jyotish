import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateStoreAsync } from "@/lib/store";
import type { Feedback } from "@/lib/types";

const feedbackSchema = z.object({
  name: z.string().trim().min(2).max(100),
  rating: z.number().int().min(1).max(5),
  message: z.string().trim().min(8).max(1000),
  language: z.enum(["mr", "hi", "en"]),
  website: z.string().max(0).optional(), // honeypot spam trap
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Silent discard for bots triggering honeypot
    if (body && typeof body.website === "string" && body.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid feedback submission" }, { status: 400 });
    }

    const entry: Feedback = {
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: parsed.data.name,
      rating: parsed.data.rating,
      message: parsed.data.message,
      language: parsed.data.language,
      status: "Pending Review",
      createdAt: new Date().toISOString(),
    };

    await updateStoreAsync((store) => {
      store.feedback.unshift(entry);
    });

    return NextResponse.json({ ok: true, status: "Pending Review" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save feedback" }, { status: 500 });
  }
}
