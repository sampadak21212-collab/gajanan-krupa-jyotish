import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getAdminSession } from "@/lib/auth";
import {
  getSupabaseAdmin,
  isSupabaseConfigured,
  SUPABASE_STORAGE_BUCKET,
} from "@/lib/supabase";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "video/mp4",
  "video/webm",
]);

const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file format. Allowed: JPG, PNG, WebP, SVG, GIF, MP4, WebM." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "File exceeds 15 MB limit." }, { status: 400 });
    }

    const ext =
      path.extname(file.name).toLowerCase() ||
      (file.type.startsWith("video/") ? ".mp4" : ".png");
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const mediaType = file.type.startsWith("video/") ? "video" : "image";

    // Upload directly to Supabase Storage when configured (required for Vercel)
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      const objectPath = `uploads/${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(objectPath, buffer, {
          contentType: file.type,
          upsert: true,
          cacheControl: "31536000",
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Storage upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: pub } = supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .getPublicUrl(objectPath);

      return NextResponse.json({
        url: pub.publicUrl,
        type: mediaType,
        name: file.name,
        storage: "supabase",
      });
    }

    // Fallback to local disk for offline dev only
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadsDir, safeName), buffer);

    return NextResponse.json({
      url: `/uploads/${safeName}`,
      type: mediaType,
      name: file.name,
      storage: "local",
    });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
