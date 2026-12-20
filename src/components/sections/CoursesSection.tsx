"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Users,
  CalendarDays,
  BookOpen,
  X,
  CheckCircle2,
  Loader2,
  Laptop,
  Building2,
} from "lucide-react";
import type { Course, Locale, PaymentStatus } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { PaymentModal, type PendingPaymentSession } from "../PaymentModal";
import { formatDateShort, formatINR, loc, locList } from "@/lib/utils";
import { LOCALE_LABELS } from "@/lib/i18n";

interface CoursesSectionProps {
  courses: Course[];
  onDataChange: () => void;
}

export function CoursesSection({ courses, onDataChange }: CoursesSectionProps) {
  const { locale, t } = useLanguage();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [enrolCourse, setEnrolCourse] = useState<Course | null>(null);

  // Form state
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Locale>(locale);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay_mock" | "upi_manual">(
    "razorpay_mock"
  );
  const [upiRef, setUpiRef] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [paymentSession, setPaymentSession] = useState<PendingPaymentSession | null>(null);
  const [successRef, setSuccessRef] = useState<{
    reference: string;
    status: PaymentStatus;
    courseTitle: string;
  } | null>(null);

  const openEnrol = (c: Course) => {
    setSelectedCourse(null);
    setEnrolCourse(c);
    setPreferredLanguage(locale);
    setError("");
    setSuccessRef(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrolCourse) return;
    setError("");
    if (studentName.trim().length < 2) {
      setError(t.validation.required);
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError(t.validation.invalidPhone);
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t.validation.invalidEmail);
      return;
    }
    if (paymentMethod === "upi_manual" && upiRef.trim().length < 6) {
      setError(t.validation.upiRefRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/courses/enrol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: enrolCourse.id,
          studentName: studentName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredLanguage,
          notes: notes.trim(),
          paymentMethod,
          upiRef: upiRef.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.validation.genericError);
        return;
      }

      if (paymentMethod === "razorpay_mock") {
        setPaymentSession({
          paymentId: data.payment.id,
          internalRef: data.payment.internalRef,
          webhookToken: data.payment.webhookToken,
          amount: data.payment.amount,
          entityRef: data.enrolment.reference,
          title: loc(enrolCourse.title, locale),
          method: "razorpay_mock",
          initialStatus: "Pending",
        });
      } else {
        setSuccessRef({
          reference: data.enrolment.reference,
          status: data.payment.status,
          courseTitle: loc(enrolCourse.title, locale),
        });
        setStudentName("");
        setPhone("");
        setEmail("");
        setNotes("");
        setUpiRef("");
        onDataChange();
      }
    } catch {
      setError(t.validation.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const modeLabel = (mode: Course["mode"]) =>
    mode === "online"
      ? t.courses.modeOnline
      : mode === "offline"
      ? t.courses.modeOffline
      : t.courses.modeHybrid;

  return (
    <section id="courses" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
            {t.courses.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
            {t.courses.title}
          </h2>
          <p className="mt-3 text-sm text-ivory/75">{t.courses.subtitle}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, idx) => {
            const seatsLeft = Math.max(0, course.totalSeats - course.enrolledSeats);
            const isFull = seatsLeft === 0;
            return (
              <motion.article
                key={course.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.06, duration: 0.5 }}
                className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={course.imageUrl}
                    alt={loc(course.title, locale)}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cosmos-950 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold-300/45 bg-cosmos-950/80 px-2.5 py-0.5 text-[10px] font-semibold text-gold-200 backdrop-blur">
                      {course.mode === "online" ? (
                        <Laptop className="h-3 w-3" />
                      ) : (
                        <Building2 className="h-3 w-3" />
                      )}
                      {modeLabel(course.mode)}
                    </span>
                    <span className="rounded-full border border-ivory/25 bg-cosmos-950/75 px-2.5 py-0.5 text-[10px] font-medium text-ivory/90 backdrop-blur">
                      {loc(course.level, locale)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug text-gold-100">
                      {loc(course.title, locale)}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                      {loc(course.shortDescription, locale)}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-ivory/75">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-gold-300" />
                        <span>{loc(course.duration, locale)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-3.5 w-3.5 text-gold-300" />
                        <span>
                          {t.courses.batchStarts}: {formatDateShort(course.startDate, locale)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-gold-300" />
                        <span className={isFull ? "text-rose-300" : "text-emerald-300"}>
                          {isFull ? t.courses.full : `${seatsLeft} ${t.courses.seatsLeft}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gold-300/15 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-ivory/60">{t.courses.feeLabel}</span>
                      <span className="font-display text-xl font-bold text-gold-foil">
                        {formatINR(course.fee)}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(course)}
                        className="rounded-xl border border-gold-300/30 bg-cosmos-950/60 px-3 py-2 text-xs font-semibold text-gold-100 transition hover:border-gold-200/70"
                      >
                        {t.courses.viewDetails}
                      </button>
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => openEnrol(course)}
                        className="rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-3 py-2 text-xs font-bold text-cosmos-950 transition hover:brightness-110 disabled:opacity-45"
                      >
                        {isFull ? t.courses.full : t.courses.enrolNow}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Course Details Modal */}
      <AnimatePresence>
        {selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCourse(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label={t.common.close}
                className="absolute right-4 top-4 rounded-full border border-gold-300/25 p-1.5 text-ivory/75 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                {modeLabel(selectedCourse.mode)} • {loc(selectedCourse.level, locale)}
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold text-gold-foil">
                {loc(selectedCourse.title, locale)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80">
                {loc(selectedCourse.shortDescription, locale)}
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl border border-gold-300/20 bg-cosmos-950/60 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-ivory/55">{t.courses.duration}: </span>
                  <span className="font-medium text-ivory">{loc(selectedCourse.duration, locale)}</span>
                </div>
                <div>
                  <span className="text-ivory/55">{t.courses.batchStarts}: </span>
                  <span className="font-medium text-ivory">
                    {formatDateShort(selectedCourse.startDate, locale)}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-ivory/55">Schedule: </span>
                  <span className="font-medium text-gold-200">
                    {loc(selectedCourse.batchDetails, locale)}
                  </span>
                </div>
              </div>

              <h4 className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-200">
                <BookOpen className="h-4 w-4 text-gold-300" />
                {t.courses.syllabus}
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-ivory/82">
                {locList(selectedCourse.syllabus, locale).map((topic, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-gold-300/20 pt-5">
                <div>
                  <p className="text-xs text-ivory/60">{t.courses.feeLabel}</p>
                  <p className="font-display text-2xl font-bold text-gold-foil">
                    {formatINR(selectedCourse.fee)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEnrol(selectedCourse)}
                  className="rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-6 py-3 text-sm font-bold text-cosmos-950 shadow-[0_0_24px_rgba(217,178,76,0.35)] hover:brightness-110"
                >
                  {t.courses.enrolNow}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enrolment Modal */}
      <AnimatePresence>
        {enrolCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
            >
              <button
                type="button"
                onClick={() => setEnrolCourse(null)}
                aria-label={t.common.close}
                className="absolute right-4 top-4 rounded-full border border-gold-300/25 p-1.5 text-ivory/75 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>

              {successRef ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
                  <h3 className="font-display mt-4 text-2xl font-bold text-gold-100">
                    {t.courses.enrolSuccessTitle}
                  </h3>
                  <p className="mt-2 text-sm text-ivory/75">{t.courses.enrolSuccessMsg}</p>
                  <div className="mt-5 rounded-xl border border-gold-300/25 bg-cosmos-950/75 p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ivory/60">{t.courses.refLabel}</span>
                      <span className="font-mono font-semibold text-gold-200">
                        {successRef.reference}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between">
                      <span className="text-ivory/60">Status</span>
                      <span className="font-semibold text-emerald-300">
                        {t.payment.statuses[successRef.status]}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnrolCourse(null)}
                    className="mt-6 rounded-full bg-gold-400 px-6 py-2.5 text-sm font-bold text-cosmos-950"
                  >
                    {t.common.close}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-gold-foil">
                      {t.courses.modalTitle}
                    </h3>
                    <p className="mt-1 text-xs text-ivory/70">
                      {loc(enrolCourse.title, locale)} —{" "}
                      <strong className="text-gold-200">{formatINR(enrolCourse.fee)}</strong>
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-ivory/80">{t.courses.studentName} *</label>
                    <input
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">{t.courses.phone} *</label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">{t.courses.emailOptional}</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-ivory/80">{t.courses.preferredLang}</label>
                    <select
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value as Locale)}
                      className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                    >
                      {(["mr", "hi", "en"] as Locale[]).map((l) => (
                        <option key={l} value={l}>
                          {LOCALE_LABELS[l]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-ivory/80">{t.courses.notesOptional}</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-2 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-ivory/90">
                      <input
                        type="radio"
                        checked={paymentMethod === "razorpay_mock"}
                        onChange={() => setPaymentMethod("razorpay_mock")}
                      />
                      {t.payment.methodCard}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-ivory/90">
                      <input
                        type="radio"
                        checked={paymentMethod === "upi_manual"}
                        onChange={() => setPaymentMethod("upi_manual")}
                      />
                      {t.payment.methodUpiManual}
                    </label>
                    {paymentMethod === "upi_manual" && (
                      <div className="mt-2 space-y-2 border-t border-gold-300/15 pt-2">
                        <p className="text-[11px] text-gold-200/80">{t.payment.upiInstruction}</p>
                        <input
                          placeholder={t.payment.upiRefPlaceholder}
                          value={upiRef}
                          onChange={(e) => setUpiRef(e.target.value)}
                          className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory focus:border-gold-300 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-3 text-sm font-bold text-cosmos-950 hover:brightness-110 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {t.courses.proceedPayment} ({formatINR(enrolCourse.fee)})
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PaymentModal
        session={paymentSession}
        onClose={() => setPaymentSession(null)}
        onCompleted={(status) => {
          if (paymentSession && enrolCourse) {
            if (status === "Paid") {
              setSuccessRef({
                reference: paymentSession.entityRef,
                status,
                courseTitle: loc(enrolCourse.title, locale),
              });
              setPaymentSession(null);
              setStudentName("");
              setPhone("");
              setEmail("");
              setNotes("");
              onDataChange();
            }
          }
        }}
      />
    </section>
  );
}
