import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import type { Course } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const id = `crs-${Date.now()}`;
  const course: Course = {
    id,
    slug: body.slug || id,
    title: body.title,
    shortDescription: body.shortDescription,
    level: body.level,
    duration: body.duration,
    mode: body.mode || "online",
    syllabus: body.syllabus || { en: [], hi: [], mr: [] },
    startDate: body.startDate || new Date().toISOString().split("T")[0],
    batchDetails: body.batchDetails || { en: "", hi: "", mr: "" },
    totalSeats: Number(body.totalSeats) || 20,
    enrolledSeats: Number(body.enrolledSeats) || 0,
    fee: Number(body.fee) || 0,
    imageUrl: body.imageUrl || "/images/course-vedic.jpg",
    published: body.published !== false,
    createdAt: new Date().toISOString(),
  };
  await updateStoreAsync((store) => {
    store.courses.unshift(course);
  });
  return NextResponse.json({ course }, { status: 201 });
}
