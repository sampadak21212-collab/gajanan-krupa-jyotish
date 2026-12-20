import fs from "fs";
import path from "path";
import type { StoreData } from "./types";
import { createSeedStore } from "./defaults";
import { createSeedPoojaServices } from "./poojaDefaults";
import { sortPoojaServices } from "./pooja";
import { generateTimeSlots } from "./utils";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const APP_STATE_ROW_ID = "primary";

function ensureMigrations(parsed: StoreData): { data: StoreData; dirty: boolean } {
  let dirty = false;
  if (!Array.isArray(parsed.poojaServices)) {
    parsed.poojaServices = createSeedPoojaServices();
    dirty = true;
  }
  if (!Array.isArray(parsed.poojaBookings)) {
    parsed.poojaBookings = [];
    dirty = true;
  }
  return { data: parsed, dirty };
}

function ensureLocalStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
  }
}

function readLocalStore(): StoreData {
  ensureLocalStoreFile();
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  try {
    const parsed = JSON.parse(raw) as StoreData;
    const { data, dirty } = ensureMigrations(parsed);
    if (dirty) writeLocalStore(data);
    return data;
  } catch {
    const seed = createSeedStore();
    writeLocalStore(seed);
    return seed;
  }
}

function writeLocalStore(data: StoreData): void {
  ensureLocalStoreFile();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

/**
 * Reads the application store from Supabase Postgres when configured,
 * falling back to local `data/store.json` for offline local development.
 */
export async function readStoreAsync(): Promise<StoreData> {
  if (!isSupabaseConfigured()) {
    return readLocalStore();
  }

  const supabase = getSupabaseAdmin();
  const { data: row, error } = await supabase
    .from("app_state")
    .select("data")
    .eq("id", APP_STATE_ROW_ID)
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase read failed: ${error.message}`);
  }

  if (!row || !row.data) {
    const seed = createSeedStore();
    await writeStoreAsync(seed);
    return seed;
  }

  const { data, dirty } = ensureMigrations(row.data as StoreData);
  if (dirty) {
    await writeStoreAsync(data);
  }
  return data;
}

/**
 * Persists the entire application store to Supabase Postgres when configured,
 * or atomically to local `data/store.json` otherwise.
 */
export async function writeStoreAsync(data: StoreData): Promise<void> {
  if (!isSupabaseConfigured()) {
    writeLocalStore(data);
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("app_state").upsert(
    {
      id: APP_STATE_ROW_ID,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Supabase write failed: ${error.message}`);
  }
}

export async function updateStoreAsync<T>(
  fn: (store: StoreData) => T | Promise<T>
): Promise<T> {
  const store = await readStoreAsync();
  const result = await fn(store);
  await writeStoreAsync(store);
  return result;
}

// Legacy sync exports kept for compatibility only if local file is used
export function readStore(): StoreData {
  return readLocalStore();
}

export function writeStore(data: StoreData): void {
  writeLocalStore(data);
}

export function updateStore<T>(fn: (store: StoreData) => T): T {
  const store = readLocalStore();
  const result = fn(store);
  writeLocalStore(store);
  return result;
}

export interface SlotAvailability {
  slot: string;
  available: boolean;
  reason?: "booked" | "blocked" | "closed";
}

export function getSlotsForDate(
  store: StoreData,
  date: string
): {
  date: string;
  isClosed: boolean;
  isBlocked: boolean;
  slots: SlotAvailability[];
} {
  const { availability, appointments } = store;
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { date, isClosed: true, isBlocked: false, slots: [] };
  }

  const dayOfWeek = parsed.getDay();
  const isBlocked = availability.blockedDates.includes(date);
  const isClosed = !availability.workingDays.includes(dayOfWeek);

  if (isBlocked || isClosed) {
    return { date, isClosed, isBlocked, slots: [] };
  }

  const allSlots = generateTimeSlots(
    availability.startTime,
    availability.endTime,
    availability.slotDurationMinutes
  );

  // Any non-cancelled and non-rejected booking holds the slot to prevent double-booking
  const taken = new Set(
    appointments
      .filter(
        (a) =>
          a.date === date &&
          a.bookingStatus !== "Cancelled" &&
          a.bookingStatus !== "Rejected"
      )
      .map((a) => a.slot)
  );

  return {
    date,
    isClosed: false,
    isBlocked: false,
    slots: allSlots.map((slot) => ({
      slot,
      available: !taken.has(slot),
      reason: taken.has(slot) ? "booked" : undefined,
    })),
  };
}

export function sanitizePublicStore(store: StoreData) {
  return {
    settings: store.settings,
    services: store.services.filter((s) => s.active),
    courses: store.courses.filter((c) => c.published),
    gemstones: store.gemstones.filter((g) => g.published),
    availability: store.availability,
    feedback: store.feedback.filter((f) => f.status === "Approved"),
    youtubeVideos: [...store.youtubeVideos]
      .filter((v) => v.active)
      .sort((a, b) => a.order - b.order),
    gallery: [...store.gallery]
      .filter((g) => g.active)
      .sort((a, b) => a.order - b.order),
    poojaServices: sortPoojaServices(
      (store.poojaServices || []).filter((p) => p.isActive),
      "price_asc"
    ),
  };
}
