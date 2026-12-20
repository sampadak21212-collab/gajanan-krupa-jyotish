import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// Load .env.local cleanly without adding extra dependencies
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "media";

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

async function run() {
  const storePath = path.join(process.cwd(), "data", "store.json");
  if (!fs.existsSync(storePath)) {
    console.error("No data/store.json found to migrate.");
    process.exit(1);
  }
  const store = JSON.parse(fs.readFileSync(storePath, "utf8"));

  // Upload any local /uploads/* files into Supabase Storage and rewrite URLs
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const urlMap = new Map();
  if (fs.existsSync(uploadsDir)) {
    for (const file of fs.readdirSync(uploadsDir)) {
      const full = path.join(uploadsDir, file);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const objectPath = `uploads/${file}`;
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(objectPath, fs.readFileSync(full), {
          contentType: MIME[ext] || "application/octet-stream",
          upsert: true,
        });
      if (error) {
        console.error(`Failed uploading ${file}:`, error.message);
        continue;
      }
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);
      urlMap.set(`/uploads/${file}`, data.publicUrl);
      console.log(`Uploaded /uploads/${file} -> Supabase Storage`);
    }
  }

  // Rewrite matching /uploads/* URLs inside the serialized store JSON
  let raw = JSON.stringify(store);
  for (const [localUrl, publicUrl] of urlMap.entries()) {
    raw = raw.split(localUrl).join(publicUrl);
  }
  const migrated = JSON.parse(raw);

  // Upsert into public.app_state
  const { error: dbErr } = await supabase.from("app_state").upsert(
    {
      id: "primary",
      data: migrated,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (dbErr) {
    console.error("Database upsert failed:", dbErr.message);
    console.error(
      "\nMake sure you ran supabase/schema.sql inside Supabase Dashboard -> SQL Editor first!"
    );
    process.exit(1);
  }

  console.log("SUCCESS: Migrated store.json into Supabase public.app_state!");
  console.log("Counts:", {
    services: migrated.services?.length || 0,
    poojaServices: migrated.poojaServices?.length || 0,
    poojaBookings: migrated.poojaBookings?.length || 0,
    courses: migrated.courses?.length || 0,
    gallery: migrated.gallery?.length || 0,
    youtubeVideos: migrated.youtubeVideos?.length || 0,
    feedback: migrated.feedback?.length || 0,
    appointments: migrated.appointments?.length || 0,
  });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
