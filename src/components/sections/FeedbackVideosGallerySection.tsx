"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Play,
  ExternalLink,
  X,
  CheckCircle2,
  Loader2,
  Quote,
} from "lucide-react";
import type { Feedback, GalleryItem, YouTubeVideo } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { loc } from "@/lib/utils";

interface FeedbackVideosGalleryProps {
  feedback: Feedback[];
  videos: YouTubeVideo[];
  gallery: GalleryItem[];
}

export function FeedbackVideosGallerySection({
  feedback,
  videos,
  gallery,
}: FeedbackVideosGalleryProps) {
  const { locale, t } = useLanguage();

  // Feedback form
  const [fbName, setFbName] = useState("");
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [fbBusy, setFbBusy] = useState(false);
  const [fbDone, setFbDone] = useState(false);
  const [fbErr, setFbErr] = useState("");

  // YouTube lazy embed state
  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({});

  // Gallery filter + lightbox
  const [category, setCategory] = useState("ALL");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set(gallery.map((g) => g.category).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [gallery]);

  const filteredGallery = useMemo(
    () =>
      category === "ALL"
        ? gallery
        : gallery.filter((g) => g.category === category),
    [gallery, category]
  );

  const submitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbErr("");
    if (fbName.trim().length < 2) return setFbErr(t.validation.required);
    if (fbMessage.trim().length < 8) return setFbErr(t.validation.minLength);

    setFbBusy(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fbName.trim(),
          rating: fbRating,
          message: fbMessage.trim(),
          language: locale,
          website: honeypot,
        }),
      });
      if (!res.ok) {
        setFbErr(t.validation.genericError);
        return;
      }
      setFbDone(true);
      setFbName("");
      setFbMessage("");
      setFbRating(5);
    } catch {
      setFbErr(t.validation.genericError);
    } finally {
      setFbBusy(false);
    }
  };

  return (
    <>
      {/* Feedback / Testimonials */}
      <section id="feedback" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.feedback.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.feedback.title}
            </h2>
            <p className="mt-3 text-sm text-ivory/75">{t.feedback.subtitle}</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Approved Reviews */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {feedback.length === 0 ? (
                <p className="col-span-2 text-center text-sm text-ivory/60">
                  {t.feedback.emptyState}
                </p>
              ) : (
                feedback.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                    className="glass-card flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-0.5 text-gold-300">
                          {Array.from({ length: item.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-gold-300" />
                          ))}
                        </div>
                        <Quote className="h-4 w-4 text-gold-300/40" />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-ivory/82">
                        {item.message}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-gold-300/15 pt-3">
                      <span className="font-display text-sm font-semibold text-gold-100">
                        {item.name}
                      </span>
                      <span className="rounded-full border border-gold-300/20 px-2 py-0.5 text-[10px] uppercase text-gold-200/70">
                        {item.language}
                      </span>
                    </div>
                  </motion.article>
                ))
              )}
            </div>

            {/* Submit Feedback Form */}
            <div className="lg:col-span-5">
              <div className="glass-card rounded-3xl p-6">
                <h3 className="font-display text-xl font-bold text-gold-100">
                  {t.feedback.writeReview}
                </h3>
                <p className="mt-1 text-xs text-ivory/65">{t.feedback.moderationNote}</p>

                {fbDone ? (
                  <div className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                    <p className="mt-2 text-sm text-emerald-100">{t.feedback.successMsg}</p>
                    <button
                      type="button"
                      onClick={() => setFbDone(false)}
                      className="mt-4 text-xs font-semibold text-gold-200 underline"
                    >
                      {t.feedback.writeReview}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitFeedback} className="mt-5 space-y-4">
                    {/* Honeypot field hidden from real users */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                    />
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.feedback.nameLabel} *
                      </label>
                      <input
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.feedback.ratingLabel}
                      </label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setFbRating(r)}
                            className="rounded-lg border border-gold-300/25 bg-cosmos-950/70 p-2 transition hover:border-gold-200"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                r <= fbRating
                                  ? "fill-gold-300 text-gold-300"
                                  : "text-ivory/30"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.feedback.messageLabel} *
                      </label>
                      <textarea
                        rows={3}
                        placeholder={t.feedback.messagePlaceholder}
                        value={fbMessage}
                        onChange={(e) => setFbMessage(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    {fbErr && (
                      <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                        {fbErr}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={fbBusy}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-2.5 text-sm font-bold text-cosmos-950 hover:brightness-110 disabled:opacity-60"
                    >
                      {fbBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                      {t.feedback.submitBtn}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* YouTube Videos Section */}
      <section id="videos" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.videos.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.videos.title}
            </h2>
            <p className="mt-3 text-sm text-ivory/75">{t.videos.subtitle}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => {
              const isPlaying = Boolean(playingIds[v.id]);
              return (
                <article
                  key={v.id}
                  className="glass-card glass-card-hover overflow-hidden rounded-3xl"
                >
                  <div className="relative aspect-video bg-cosmos-950">
                    {isPlaying ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${v.videoId}?autoplay=1`}
                        title={loc(v.title, locale)}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setPlayingIds((p) => ({ ...p, [v.id]: true }))
                        }
                        aria-label={t.videos.playVideo}
                        className="group relative flex h-full w-full items-center justify-center overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`}
                          alt={loc(v.title, locale)}
                          loading="lazy"
                          className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-95"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-cosmos-950/75 via-transparent to-transparent" />
                        <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-gold-200/80 bg-cosmos-950/80 text-gold-200 shadow-[0_0_25px_rgba(236,208,120,0.45)] transition group-hover:scale-110">
                          <Play className="ml-0.5 h-6 w-6 fill-gold-200" />
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-gold-100">
                      {loc(v.title, locale)}
                    </h3>
                    <p className="mt-1.5 text-xs text-ivory/70">
                      {loc(v.description, locale)}
                    </p>
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 hover:text-gold-100"
                    >
                      {t.videos.watchOnYoutube}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.gallery.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.gallery.title}
            </h2>
            <p className="mt-3 text-sm text-ivory/75">{t.gallery.subtitle}</p>
          </div>

          {/* Filter Pills */}
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? "border-gold-200 bg-gold-400/20 text-gold-100"
                    : "border-gold-300/20 bg-cosmos-900/60 text-ivory/70 hover:border-gold-300/45"
                }`}
              >
                {cat === "ALL" ? t.gallery.allCategories : cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGallery.map((item) => (
              <motion.button
                key={item.id}
                layout
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold-300/25 bg-cosmos-950 text-left"
              >
                {item.type === "video" ? (
                  <video
                    src={item.url}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={loc(item.caption, locale)}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-cosmos-950/85 via-transparent to-transparent opacity-90" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                    {item.category}
                  </span>
                  <p className="mt-0.5 text-sm font-medium text-ivory">
                    {loc(item.caption, locale)}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl overflow-hidden rounded-2xl border border-gold-300/35 bg-cosmos-950"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={t.gallery.close}
                className="absolute right-3 top-3 z-10 rounded-full border border-gold-300/40 bg-cosmos-950/80 p-2 text-gold-100"
              >
                <X className="h-4 w-4" />
              </button>
              {lightboxItem.type === "video" ? (
                <video
                  src={lightboxItem.url}
                  controls
                  autoPlay
                  className="max-h-[75vh] w-full"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={lightboxItem.url}
                  alt={loc(lightboxItem.caption, locale)}
                  className="max-h-[75vh] w-full object-contain"
                />
              )}
              <div className="p-4 text-center">
                <p className="font-display text-base text-gold-100">
                  {loc(lightboxItem.caption, locale)}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
