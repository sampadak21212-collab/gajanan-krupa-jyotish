"use client";

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Save,
  X,
  Check,
} from "lucide-react";
import type {
  Course,
  CourseEnrolment,
  GemstoneOrder,
  GemstoneProduct,
  GemstoneVariant,
  LocalizedText,
  OrderStatus,
  PaymentStatus,
  EnrolmentStatus,
} from "@/lib/types";
import { formatINR } from "@/lib/utils";

const EMPTY_LOC: LocalizedText = { en: "", hi: "", mr: "" };

export function AdminCoursesTab({
  courses,
  enrolments,
  onRefresh,
  notify,
}: {
  courses: Course[];
  enrolments: CourseEnrolment[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Course> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () =>
    setEditing({
      title: { ...EMPTY_LOC },
      shortDescription: { ...EMPTY_LOC },
      level: { en: "Beginner", hi: "प्रारंभिक", mr: "प्राथमिक" },
      duration: { en: "8 Weeks", hi: "8 सप्ताह", mr: "८ आठवडे" },
      mode: "online",
      syllabus: { en: ["Module 1"], hi: ["अध्याय 1"], mr: ["घटक १"] },
      startDate: new Date().toISOString().split("T")[0],
      batchDetails: { ...EMPTY_LOC },
      totalSeats: 20,
      enrolledSeats: 0,
      fee: 7500,
      imageUrl: "/images/course-vedic.jpg",
      published: true,
    });

  const saveCourse = async () => {
    if (!editing?.title?.en) return notify("Course title (English) is required.");
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch(
        isNew ? "/api/admin/courses" : `/api/admin/courses/${editing.id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editing),
        }
      );
      if (res.ok) {
        notify(isNew ? "Course created!" : "Course updated!");
        setEditing(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (c: Course) => {
    await fetch(`/api/admin/courses/${c.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !c.published }),
    });
    notify(c.published ? "Course hidden." : "Course published.");
    await onRefresh();
  };

  const deleteCourse = async (id: string) => {
    if (!confirm("Delete this course?")) return;
    await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    notify("Course deleted.");
    await onRefresh();
  };

  const updateEnrolment = async (
    id: string,
    patch: { enrolmentStatus?: EnrolmentStatus; paymentStatus?: PaymentStatus }
  ) => {
    await fetch(`/api/admin/enrolments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    notify("Enrolment updated.");
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-gold-foil">
          Courses & Student Enrolments
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-4 py-2 text-xs font-bold text-cosmos-950"
        >
          <Plus className="h-4 w-4" /> Add Course
        </button>
      </div>

      {/* Course Editor */}
      {editing && (
        <div className="glass-card space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-gold-100">
              {editing.id ? "Edit Course" : "New Course"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-ivory/60 hover:text-gold-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["en", "hi", "mr"] as const).map((lang) => (
              <div key={lang}>
                <label className="mb-1 block text-[11px] uppercase text-gold-200/80">
                  Title ({lang})
                </label>
                <input
                  value={editing.title?.[lang] || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: { ...(editing.title || EMPTY_LOC), [lang]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
                />
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["en", "hi", "mr"] as const).map((lang) => (
              <div key={lang}>
                <label className="mb-1 block text-[11px] uppercase text-gold-200/80">
                  Description ({lang})
                </label>
                <textarea
                  rows={2}
                  value={editing.shortDescription?.[lang] || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      shortDescription: {
                        ...(editing.shortDescription || EMPTY_LOC),
                        [lang]: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
                />
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Fee (INR)</label>
              <input
                type="number"
                value={editing.fee || 0}
                onChange={(e) => setEditing({ ...editing, fee: Number(e.target.value) })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Mode</label>
              <select
                value={editing.mode || "online"}
                onChange={(e) =>
                  setEditing({ ...editing, mode: e.target.value as Course["mode"] })
                }
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              >
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Start Date</label>
              <input
                type="date"
                value={editing.startDate || ""}
                onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Total Seats</label>
              <input
                type="number"
                value={editing.totalSeats || 20}
                onChange={(e) => setEditing({ ...editing, totalSeats: Number(e.target.value) })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Image URL</label>
              <input
                value={editing.imageUrl || ""}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={saveCourse}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-2 text-xs font-bold text-cosmos-950"
          >
            <Save className="h-3.5 w-3.5" /> Save Course
          </button>
        </div>
      )}

      {/* Course Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div key={c.id} className="glass-card rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-gold-100">{c.title.en}</h3>
                <p className="text-[11px] text-ivory/60">
                  {c.mode.toUpperCase()} • {c.enrolledSeats}/{c.totalSeats} seats • {formatINR(c.fee)}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  c.published
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-ivory/10 text-ivory/50"
                }`}
              >
                {c.published ? "Live" : "Hidden"}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditing(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-gold-300/30 px-2.5 py-1 text-[11px] text-gold-200"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => togglePublish(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-gold-300/30 px-2.5 py-1 text-[11px] text-ivory/80"
              >
                {c.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {c.published ? "Hide" : "Publish"}
              </button>
              <button
                type="button"
                onClick={() => deleteCourse(c.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 px-2.5 py-1 text-[11px] text-rose-300"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Enrolments Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="border-b border-gold-300/20 px-5 py-3">
          <h3 className="font-display text-base font-bold text-gold-100">
            Student Enrolments ({enrolments.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cosmos-950/70 text-[10px] uppercase tracking-wider text-gold-200/75">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-300/10">
              {enrolments.map((enr) => (
                <tr key={enr.id} className="hover:bg-gold-400/5">
                  <td className="px-4 py-3 font-mono text-gold-200">{enr.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ivory">{enr.studentName}</p>
                    <p className="text-[11px] text-ivory/60">{enr.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-ivory/80">{enr.courseTitle}</td>
                  <td className="px-4 py-3 font-semibold text-gold-200">{formatINR(enr.amount)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={enr.paymentStatus}
                      onChange={(e) =>
                        updateEnrolment(enr.id, {
                          paymentStatus: e.target.value as PaymentStatus,
                        })
                      }
                      className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                      <option value="Payment Verification Required">Verification Required</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={enr.enrolmentStatus}
                      onChange={(e) =>
                        updateEnrolment(enr.id, {
                          enrolmentStatus: e.target.value as EnrolmentStatus,
                        })
                      }
                      className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminGemstonesTab({
  gemstones,
  orders,
  onRefresh,
  notify,
}: {
  gemstones: GemstoneProduct[];
  orders: GemstoneOrder[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<GemstoneProduct> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () =>
    setEditing({
      name: { ...EMPTY_LOC },
      planet: { ...EMPTY_LOC },
      description: { ...EMPTY_LOC },
      origin: { ...EMPTY_LOC },
      quality: { ...EMPTY_LOC },
      certification: { en: "Lab Certificate Available", hi: "लैब प्रमाणपत्र उपलब्ध", mr: "लॅब प्रमाणपत्र उपलब्ध" },
      orderInstructions: { ...EMPTY_LOC },
      images: ["/images/gem-ruby.jpg"],
      variants: [
        { id: `v-${Date.now()}-1`, weight: 3.25, unit: "ratti", price: 12000, stockQty: 3 },
        { id: `v-${Date.now()}-2`, weight: 5.25, unit: "ratti", price: 21000, stockQty: 2 },
      ],
      stockStatus: "in_stock",
      published: true,
    });

  const addVariant = () => {
    if (!editing) return;
    const next: GemstoneVariant = {
      id: `v-${Date.now()}`,
      weight: 4,
      unit: "ratti",
      price: 15000,
      stockQty: 2,
    };
    setEditing({ ...editing, variants: [...(editing.variants || []), next] });
  };

  const updateVariant = (idx: number, patch: Partial<GemstoneVariant>) => {
    if (!editing?.variants) return;
    const list = [...editing.variants];
    list[idx] = { ...list[idx], ...patch };
    setEditing({ ...editing, variants: list });
  };

  const saveGem = async () => {
    if (!editing?.name?.en) return notify("Gemstone name (English) is required.");
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch(
        isNew ? "/api/admin/gemstones" : `/api/admin/gemstones/${editing.id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editing),
        }
      );
      if (res.ok) {
        notify(isNew ? "Gemstone added!" : "Gemstone updated!");
        setEditing(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteGem = async (id: string) => {
    if (!confirm("Delete this gemstone?")) return;
    await fetch(`/api/admin/gemstones/${id}`, { method: "DELETE" });
    notify("Gemstone deleted.");
    await onRefresh();
  };

  const updateOrder = async (
    id: string,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    notify("Order updated.");
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-gold-foil">
          Gemstone Catalogue & Orders
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-4 py-2 text-xs font-bold text-cosmos-950"
        >
          <Plus className="h-4 w-4" /> Add Gemstone
        </button>
      </div>

      {editing && (
        <div className="glass-card space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-gold-100">
              {editing.id ? "Edit Gemstone" : "New Gemstone"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-ivory/60 hover:text-gold-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["en", "hi", "mr"] as const).map((lang) => (
              <div key={lang}>
                <label className="mb-1 block text-[11px] uppercase text-gold-200/80">
                  Name ({lang})
                </label>
                <input
                  value={editing.name?.[lang] || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: { ...(editing.name || EMPTY_LOC), [lang]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
                />
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Image URL</label>
              <input
                value={editing.images?.[0] || ""}
                onChange={(e) => setEditing({ ...editing, images: [e.target.value] })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Stock Status</label>
              <select
                value={editing.stockStatus || "in_stock"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    stockStatus: e.target.value as GemstoneProduct["stockStatus"],
                  })
                }
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              >
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-xs text-ivory/85">
                <input
                  type="checkbox"
                  checked={editing.published !== false}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                />
                Published on website
              </label>
            </div>
          </div>

          {/* Weight Variants */}
          <div className="space-y-2 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gold-200">
                Weight Variants & Explicit Prices
              </span>
              <button
                type="button"
                onClick={addVariant}
                className="rounded-lg border border-gold-300/35 px-2.5 py-1 text-[11px] text-gold-200"
              >
                + Add Variant
              </button>
            </div>
            {(editing.variants || []).map((v, i) => (
              <div key={v.id} className="grid grid-cols-5 gap-2">
                <input
                  type="number"
                  step="0.25"
                  value={v.weight}
                  onChange={(e) => updateVariant(i, { weight: Number(e.target.value) })}
                  placeholder="Weight"
                  className="rounded-lg border border-gold-300/25 bg-cosmos-900 px-2 py-1.5 text-xs text-ivory"
                />
                <select
                  value={v.unit}
                  onChange={(e) =>
                    updateVariant(i, { unit: e.target.value as GemstoneVariant["unit"] })
                  }
                  className="rounded-lg border border-gold-300/25 bg-cosmos-900 px-2 py-1.5 text-xs text-ivory"
                >
                  <option value="ratti">ratti</option>
                  <option value="carat">carat</option>
                  <option value="gram">gram</option>
                </select>
                <input
                  type="number"
                  value={v.price}
                  onChange={(e) => updateVariant(i, { price: Number(e.target.value) })}
                  placeholder="Price INR"
                  className="rounded-lg border border-gold-300/25 bg-cosmos-900 px-2 py-1.5 text-xs text-ivory"
                />
                <input
                  type="number"
                  value={v.stockQty}
                  onChange={(e) => updateVariant(i, { stockQty: Number(e.target.value) })}
                  placeholder="Qty"
                  className="rounded-lg border border-gold-300/25 bg-cosmos-900 px-2 py-1.5 text-xs text-ivory"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      variants: (editing.variants || []).filter((_, idx) => idx !== i),
                    })
                  }
                  className="rounded-lg border border-rose-400/30 text-xs text-rose-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={saveGem}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-2 text-xs font-bold text-cosmos-950"
          >
            <Check className="h-3.5 w-3.5" /> Save Gemstone
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gemstones.map((g) => (
          <div key={g.id} className="glass-card flex gap-3 rounded-2xl p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={g.images[0] || "/images/gem-ruby.jpg"}
              alt={g.name.en}
              className="h-16 w-16 shrink-0 rounded-xl border border-gold-300/25 object-cover"
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-sm font-bold text-gold-100">
                {g.name.en}
              </h3>
              <p className="text-[11px] text-ivory/60">
                {g.variants.length} variants • {g.stockStatus.replace("_", " ")}
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(g)}
                  className="rounded-lg border border-gold-300/30 px-2.5 py-1 text-[11px] text-gold-200"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteGem(g.id)}
                  className="rounded-lg border border-rose-400/30 px-2.5 py-1 text-[11px] text-rose-300"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Customer Orders */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="border-b border-gold-300/20 px-5 py-3">
          <h3 className="font-display text-base font-bold text-gold-100">
            Gemstone Orders ({orders.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cosmos-950/70 text-[10px] uppercase tracking-wider text-gold-200/75">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Product / Variant</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Fulfilment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-300/10">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gold-400/5">
                  <td className="px-4 py-3 font-mono text-gold-200">{o.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ivory">{o.customerName}</p>
                    <p className="text-[11px] text-ivory/60">
                      {o.city} ({o.pincode}) • {o.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-ivory/80">
                    {o.productName} • {o.variantLabel} × {o.quantity}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gold-200">{formatINR(o.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) =>
                        updateOrder(o.id, { paymentStatus: e.target.value as PaymentStatus })
                      }
                      className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                      <option value="Payment Verification Required">Verification Required</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        updateOrder(o.id, { orderStatus: e.target.value as OrderStatus })
                      }
                      className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                    >
                      <option value="Order Requested">Order Requested</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
