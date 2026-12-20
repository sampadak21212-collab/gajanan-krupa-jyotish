"use client";

import React, { useState } from "react";
import { Upload, Trash2, Plus, Save, Star, Check, EyeOff, Loader2 } from "lucide-react";
import type {
  Feedback,
  GalleryItem,
  Locale,
  SiteSettings,
  YouTubeVideo,
} from "@/lib/types";
import { AnimatedLogo } from "../AnimatedLogo";

export function AdminMediaTab({
  gallery,
  youtubeVideos,
  feedback,
  onRefresh,
  notify,
}: {
  gallery: GalleryItem[];
  youtubeVideos: YouTubeVideo[];
  feedback: Feedback[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [galCategory, setGalCategory] = useState("General");
  const [galCaptionEn, setGalCaptionEn] = useState("");
  const [ytUrl, setYtUrl] = useState("");
  const [ytTitleEn, setYtTitleEn] = useState("");
  const [ytDescEn, setYtDescEn] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await up.json();
      if (!up.ok) return notify(data.error || "Upload failed");

      await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: data.type,
          url: data.url,
          category: galCategory,
          caption: {
            en: galCaptionEn || file.name,
            hi: galCaptionEn || file.name,
            mr: galCaptionEn || file.name,
          },
        }),
      });
      setGalCaptionEn("");
      notify("Media uploaded to gallery!");
      await onRefresh();
    } finally {
      setUploading(false);
    }
  };

  const addYouTube = async () => {
    if (!ytUrl.trim() || !ytTitleEn.trim()) return notify("Provide YouTube URL and title.");
    const res = await fetch("/api/admin/youtube", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: ytUrl.trim(),
        title: { en: ytTitleEn, hi: ytTitleEn, mr: ytTitleEn },
        description: { en: ytDescEn, hi: ytDescEn, mr: ytDescEn },
      }),
    });
    const d = await res.json();
    if (!res.ok) return notify(d.error || "Invalid URL");
    setYtUrl("");
    setYtTitleEn("");
    setYtDescEn("");
    notify("YouTube video added!");
    await onRefresh();
  };

  const moderateFeedback = async (id: string, status: Feedback["status"]) => {
    await fetch(`/api/admin/feedback/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    notify(`Feedback marked ${status}.`);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* Gallery Upload */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display text-lg font-bold text-gold-foil">
          Image & Video Gallery Manager
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            placeholder="Category (e.g. Office, Gemstones)"
            value={galCategory}
            onChange={(e) => setGalCategory(e.target.value)}
            className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
          />
          <input
            placeholder="Caption"
            value={galCaptionEn}
            onChange={(e) => setGalCaptionEn(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 px-3 py-2 text-xs font-bold text-cosmos-950">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload File
            <input type="file" accept="image/*,video/mp4,video/webm" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {gallery.map((g) => (
            <div key={g.id} className="overflow-hidden rounded-xl border border-gold-300/20 bg-cosmos-950">
              {g.type === "video" ? (
                <video src={g.url} className="aspect-[4/3] w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.url} alt={g.caption.en} className="aspect-[4/3] w-full object-cover" />
              )}
              <div className="flex items-center justify-between p-2.5 text-[11px]">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ivory">{g.caption.en}</p>
                  <p className="text-[10px] text-gold-200/70">{g.category}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/gallery/${g.id}`, { method: "DELETE" });
                    notify("Media removed.");
                    await onRefresh();
                  }}
                  className="text-rose-300 hover:text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* YouTube Manager */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display text-lg font-bold text-gold-foil">YouTube Video Embeds</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            placeholder="YouTube URL or Video ID"
            value={ytUrl}
            onChange={(e) => setYtUrl(e.target.value)}
            className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
          />
          <input
            placeholder="Video Title"
            value={ytTitleEn}
            onChange={(e) => setYtTitleEn(e.target.value)}
            className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
          />
          <input
            placeholder="Short description"
            value={ytDescEn}
            onChange={(e) => setYtDescEn(e.target.value)}
            className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
          />
          <button
            type="button"
            onClick={addYouTube}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gold-400 px-3 py-2 text-xs font-bold text-cosmos-950"
          >
            <Plus className="h-4 w-4" /> Add Video
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {youtubeVideos.map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-gold-300/20 bg-cosmos-950/70 px-4 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-gold-100">{v.title.en}</p>
                <p className="truncate text-[11px] text-ivory/55">{v.url}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/youtube/${v.id}`, { method: "DELETE" });
                  notify("Video removed.");
                  await onRefresh();
                }}
                className="text-rose-300 hover:text-rose-200"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback Moderation */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display text-lg font-bold text-gold-foil">
          Feedback Moderation ({feedback.filter((f) => f.status === "Pending Review").length} Pending)
        </h3>
        <div className="mt-4 space-y-3">
          {feedback.map((f) => (
            <div
              key={f.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-gold-300/20 bg-cosmos-950/65 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gold-100">{f.name}</span>
                  <span className="inline-flex items-center gap-0.5 text-gold-300 text-xs">
                    {f.rating} <Star className="h-3 w-3 fill-gold-300" />
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      f.status === "Approved"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : f.status === "Pending Review"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-ivory/10 text-ivory/55"
                    }`}
                  >
                    {f.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ivory/80">{f.message}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {f.status !== "Approved" && (
                  <button
                    type="button"
                    onClick={() => moderateFeedback(f.id, "Approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200"
                  >
                    <Check className="h-3 w-3" /> Approve
                  </button>
                )}
                {f.status !== "Hidden" && (
                  <button
                    type="button"
                    onClick={() => moderateFeedback(f.id, "Hidden")}
                    className="inline-flex items-center gap-1 rounded-lg border border-gold-300/25 px-2.5 py-1.5 text-[11px] text-ivory/75"
                  >
                    <EyeOff className="h-3 w-3" /> Hide
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/feedback/${f.id}`, { method: "DELETE" });
                    notify("Feedback deleted.");
                    await onRefresh();
                  }}
                  className="rounded-lg border border-rose-400/30 px-2.5 py-1.5 text-[11px] text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminSettingsTab({
  settings,
  onRefresh,
  notify,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const uploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) return notify(data.error || "Upload failed");
      setForm({ ...form, logoUrl: data.url, logoIsPlaceholder: false });
      notify("Logo uploaded! Click Save Settings to publish.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        notify("Website settings saved!");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleLang = (l: Locale) => {
    const current = form.languages.enabled;
    const next = current.includes(l) ? current.filter((x) => x !== l) : [...current, l];
    if (next.length === 0) return;
    setForm({ ...form, languages: { ...form.languages, enabled: next } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-gold-foil">
          Website Settings, Logo, Contact & Languages
        </h2>
        <button
          type="button"
          disabled={saving}
          onClick={saveAll}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {/* Logo & Branding */}
      <div className="glass-card flex flex-wrap items-center gap-6 rounded-2xl p-5">
        <AnimatedLogo
          logoUrl={form.logoUrl}
          isPlaceholder={form.logoIsPlaceholder}
          size="md"
        />
        <div className="flex-1 space-y-2">
          <h3 className="font-display text-base font-bold text-gold-100">
            Brand Logo (Replace Animated Placeholder)
          </h3>
          <p className="text-xs text-ivory/65">
            Upload your PNG/JPG/SVG logo or paste a URL. Clear the field to revert to the animated sacred logo placeholder.
          </p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gold-300/40 bg-gold-400/15 px-3 py-1.5 text-xs font-semibold text-gold-100">
              <Upload className="h-3.5 w-3.5" />
              {uploadingLogo ? "Uploading..." : "Upload Logo"}
              <input type="file" accept="image/*" onChange={uploadLogo} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => setForm({ ...form, logoUrl: "", logoIsPlaceholder: true })}
              className="rounded-lg border border-gold-300/25 px-3 py-1.5 text-xs text-ivory/75"
            >
              Use Animated Placeholder
            </button>
          </div>
        </div>
      </div>

      {/* Contact Details */}
      <div className="glass-card space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-gold-100">
            Contact Details (Animated on Public Site)
          </h3>
          <label className="flex items-center gap-2 text-xs text-saffron-400">
            <input
              type="checkbox"
              checked={form.contact.isPlaceholder}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: { ...form.contact, isPlaceholder: e.target.checked },
                })
              }
            />
            Show &quot;Placeholder Details&quot; badge
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">Phone</label>
            <input
              value={form.contact.phone}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })
              }
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">WhatsApp</label>
            <input
              value={form.contact.whatsapp}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, whatsapp: e.target.value } })
              }
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">Email</label>
            <input
              value={form.contact.email}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
              }
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {(["en", "hi", "mr"] as const).map((lang) => (
            <div key={lang}>
              <label className="mb-1 block text-[11px] uppercase text-gold-200/80">
                Address ({lang})
              </label>
              <input
                value={form.contact.address[lang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contact: {
                      ...form.contact,
                      address: { ...form.contact.address, [lang]: e.target.value },
                    },
                  })
                }
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">Google Maps Link</label>
            <input
              value={form.contact.mapUrl}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, mapUrl: e.target.value } })
              }
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">Hero Banner URL</label>
            <input
              value={form.heroBannerUrl}
              onChange={(e) => setForm({ ...form, heroBannerUrl: e.target.value })}
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
        </div>
      </div>

      {/* Business Name & Languages */}
      <div className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="font-display text-base font-bold text-gold-100">
          Languages & Shipping Rules
        </h3>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {(["mr", "hi", "en"] as Locale[]).map((l) => (
            <label key={l} className="flex items-center gap-2 text-ivory/85">
              <input
                type="checkbox"
                checked={form.languages.enabled.includes(l)}
                onChange={() => toggleLang(l)}
              />
              Enable {l.toUpperCase()}
            </label>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">
              Gemstone Shipping Charge (INR)
            </label>
            <input
              type="number"
              value={form.shippingCharge}
              onChange={(e) => setForm({ ...form, shippingCharge: Number(e.target.value) })}
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-gold-200/80">
              Free Shipping Above (INR)
            </label>
            <input
              type="number"
              value={form.freeShippingAbove}
              onChange={(e) => setForm({ ...form, freeShippingAbove: Number(e.target.value) })}
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
