import fs from "fs";
import path from "path";
import type { StoreData } from "./types";
import { createSeedStore } from "./defaults";
import { createSeedPoojaServices } from "./poojaDefaults";
import { sortPoojaServices } from "./pooja";
import { generateTimeSlots } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), "utf8");
  }
}

export function readStore(): StoreData {
  ensureStoreFile();
  const raw = fs.readFileSync(STORE_PATH, "utf8");
  try {
    const parsed = JSON.parse(raw) as StoreData;
    // Safe backward-compatible migration for Pooja Services & Bookings
    let dirty = false;
    if (!Array.isArray(parsed.poojaServices)) {
      parsed.poojaServices = createSeedPoojaServices();
      dirty = true;
    }
    if (!Array.isArray(parsed.poojaBookings)) {
      parsed.poojaBookings = [];
      dirty = true;
    }
    if (dirty) {
      writeStore(parsed);
    }
    return parsed;
  } catch {
    const seed = createSeedStore();
    writeStore(seed);
    return seed;
  }
}

export function writeStore(data: StoreData): void {
  ensureStoreFile();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export function updateStore<T>(fn: (store: StoreData) => T): T {
  const store = readStore();
  const result = fn(store);
  writeStore(store);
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
