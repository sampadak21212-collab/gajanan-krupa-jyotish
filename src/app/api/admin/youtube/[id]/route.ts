import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import { extractYouTubeId } from "@/lib/utils";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();

  const video = await updateStoreAsync((store) => {
    const idx = store.youtubeVideos.findIndex((v) => v.id === id);
    if (idx === -1) return null;
    const nextUrl = body.url || store.youtubeVideos[idx].url;
    const videoId = extractYouTubeId(nextUrl) || store.youtubeVideos[idx].videoId;
    store.youtubeVideos[idx] = {
      ...store.youtubeVideos[idx],
      ...body,
      id,
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
    };
    return store.youtubeVideos[idx];
  });

  if (!video) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ video });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.youtubeVideos = store.youtubeVideos.filter((v) => v.id !== id);
  });
  return NextResponse.json({ ok: true });
}
