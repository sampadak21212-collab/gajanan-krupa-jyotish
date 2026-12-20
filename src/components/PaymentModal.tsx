"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { formatINR } from "@/lib/utils";
import type { PaymentStatus } from "@/lib/types";

export interface PendingPaymentSession {
  paymentId: string;
  internalRef: string;
  webhookToken: string;
  amount: number;
  entityRef: string;
  title: string;
  method: "razorpay_mock" | "upi_manual" | "order_request";
  initialStatus: PaymentStatus;
}

interface PaymentModalProps {
  session: PendingPaymentSession | null;
  onClose: () => void;
  onCompleted: (status: PaymentStatus, providerRef?: string) => void;
}

export function PaymentModal({ session, onClose, onCompleted }: PaymentModalProps) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!session) return null;

  const verify = async (outcome: "success" | "failure") => {
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: session.paymentId,
          webhookToken: session.webhookToken,
          outcome,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFailed(true);
        return;
      }
      if (outcome === "failure") {
        setFailed(true);
        onCompleted("Failed", data.payment?.providerRef);
      } else {
        onCompleted("Paid", data.payment?.providerRef);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card relative w-full max-w-md rounded-2xl p-6"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute right-4 top-4 rounded-full border border-gold-300/20 p-1.5 text-ivory/70 hover:text-gold-200"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-400/15 text-gold-200">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-gold-100">
                {t.payment.title}
              </h3>
              <p className="text-xs text-ivory/65">{session.title}</p>
            </div>
          </div>

          <div className="mb-4 rounded-xl border border-gold-300/25 bg-cosmos-950/75 p-4">
            <div className="flex items-center justify-between text-xs text-ivory/65">
              <span>{t.courses.refLabel}</span>
              <span className="font-mono text-gold-200">{session.entityRef}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-gold-300/15 pt-2">
              <span className="text-sm text-ivory/80">{t.gemstones.totalPayable}</span>
              <span className="font-display text-2xl font-bold text-gold-foil">
                {formatINR(session.amount)}
              </span>
            </div>
          </div>

          <p className="mb-4 flex items-start gap-2 rounded-lg border border-gold-300/20 bg-gold-400/10 p-3 text-xs text-gold-100/90">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
            <span>{t.payment.mockNotice}</span>
          </p>

          {failed && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">{t.payment.failedTitle}</p>
                <p className="mt-0.5 text-rose-200/85">{t.payment.failedMsg}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => verify("success")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-4 py-3 text-sm font-bold text-cosmos-950 shadow-[0_0_24px_rgba(217,178,76,0.35)] transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.payment.processing}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {t.payment.simulateSuccess}
                </>
              )}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => verify("failure")}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-60"
            >
              <XCircle className="h-4 w-4" />
              {t.payment.simulateFailure}
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-ivory/50">
            {t.payment.subtitle}
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
