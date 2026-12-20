import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import { extractYouTubeId } from "@/lib/utils";
import type { YouTubeVideo } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const videoId = extractYouTubeId(body.url || body.videoId || "");
  if (!videoId) {
    return NextResponse.json({ error: "Invalid YouTube URL or 11-character ID" }, { status: 400 });
  }

  const video = await updateStoreAsync((store) => {
    const v: YouTubeVideo = {
      id: `yt-${Date.now()}`,
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      title: body.title,
      description: body.description || { en: "", hi: "", mr: "" },
      order: Number(body.order) || store.youtubeVideos.length + 1,
      active: body.active !== false,
    };
    store.youtubeVideos.push(v);
    return v;
  });

  return NextResponse.json({ video }, { status: 201 });
}
