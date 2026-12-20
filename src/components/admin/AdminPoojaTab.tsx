"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Upload,
  Save,
  X,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
  MessageCircle,
  Flame,
} from "lucide-react";
import type {
  PoojaBooking,
  PoojaBookingStatus,
  PoojaPriceType,
  PoojaService,
} from "@/lib/types";
import { formatPoojaPrice } from "@/lib/pooja";
import { formatDateShort, sanitizeWhatsApp } from "@/lib/utils";

const CATEGORIES = [
  "Daily & Auspicious",
  "Home & Vastu",
  "Shanti & Dosha",
  "Shraddha & Pitru",
  "Sanskar & Vivah",
  "Havan & Yag",
  "General",
];

interface FormState {
  id?: string;
  name: string;
  description: string;
  priceType: PoojaPriceType;
  price: string;
  minPrice: string;
  maxPrice: string;
  category: string;
  image: string;
  gallery: string[];
  isActive: boolean;
  displayOrder: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  priceType: "fixed",
  price: "",
  minPrice: "",
  maxPrice: "",
  category: "Daily & Auspicious",
  image: "/images/pooja-katha.svg",
  gallery: [],
  isActive: true,
  displayOrder: "0",
};

export function AdminPoojaTab({ notify }: { notify: (msg: string) => void }) {
  const [services, setServices] = useState<PoojaService[]>([]);
  const [bookings, setBookings] = useState<PoojaBooking[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    bookings: 0,
    newBookings: 0,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<PoojaService | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/pooja-services", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setServices(json.services || []);
        setBookings(json.bookings || []);
        setStats(json.stats || { total: 0, active: 0, inactive: 0, bookings: 0, newBookings: 0 });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setLocalPreview(null);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (s: PoojaService) => {
    setForm({
      id: s.id,
      name: s.name,
      description: s.description,
      priceType: s.priceType,
      price: String(s.price ?? ""),
      minPrice: s.minPrice != null ? String(s.minPrice) : "",
      maxPrice: s.maxPrice != null ? String(s.maxPrice) : "",
      category: s.category,
      image: s.image,
      gallery: s.gallery || [],
      isActive: s.isActive,
      displayOrder: String(s.displayOrder ?? 0),
    });
    setLocalPreview(null);
    setFormError("");
    setFormOpen(true);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || "Image upload failed.");
      return null;
    }
    return data.url as string;
  };

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Show instant preview before upload finishes
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploadingMain(true);
    setFormError("");
    try {
      const url = await uploadFile(file);
      if (url) {
        setForm((prev) => ({ ...prev, image: url }));
        notify("Service image uploaded!");
      }
    } finally {
      setUploadingMain(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGallery(true);
    setFormError("");
    try {
      const url = await uploadFile(file);
      if (url) {
        setForm((prev) => ({ ...prev, gallery: [...prev.gallery, url] }));
        notify("Additional image added!");
      }
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (form.name.trim().length < 2) return setFormError("Pooja name is required.");
    if (form.description.trim().length < 4) return setFormError("Short description is required.");

    if (form.priceType === "range") {
      const min = Number(form.minPrice);
      const max = Number(form.maxPrice);
      if (!form.minPrice || !form.maxPrice || Number.isNaN(min) || Number.isNaN(max)) {
        return setFormError("Enter both minimum and maximum prices for a price range.");
      }
      if (max < min) {
        return setFormError("Maximum price must be greater than or equal to minimum price.");
      }
    } else {
      const p = Number(form.price);
      if (!form.price || Number.isNaN(p) || p < 0) {
        return setFormError("Enter a valid numeric price.");
      }
    }

    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/pooja-services/${form.id}` : "/api/admin/pooja-services",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            priceType: form.priceType,
            price: form.priceType === "range" ? Number(form.minPrice) : Number(form.price),
            minPrice: form.priceType === "range" ? Number(form.minPrice) : null,
            maxPrice: form.priceType === "range" ? Number(form.maxPrice) : null,
            category: form.category.trim() || "General",
            image: form.image.trim() || "/images/pooja-katha.svg",
            gallery: form.gallery,
            isActive: form.isActive,
            displayOrder: Number(form.displayOrder) || 0,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Could not save service.");
        return;
      }
      notify(isEdit ? "Pooja service updated!" : "New Pooja service added!");
      setFormOpen(false);
      setLocalPreview(null);
      await fetchData();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s: PoojaService) => {
    const res = await fetch(`/api/admin/pooja-services/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !s.isActive }),
    });
    if (res.ok) {
      notify(s.isActive ? `"${s.name}" deactivated.` : `"${s.name}" activated.`);
      await fetchData();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pooja-services/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        notify(`Deleted "${deleteTarget.name}".`);
        setDeleteTarget(null);
        await fetchData();
      }
    } finally {
      setDeleting(false);
    }
  };

  const updateBookingStatus = async (id: string, status: PoojaBookingStatus) => {
    const res = await fetch(`/api/admin/pooja-bookings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Booking marked ${status}.`);
      await fetchData();
    }
  };

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (statusFilter === "ACTIVE" && !s.isActive) return false;
      if (statusFilter === "INACTIVE" && s.isActive) return false;
      if (categoryFilter !== "ALL" && s.category !== categoryFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.category.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [services, search, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-gold-foil">
            <Flame className="h-6 w-6 text-gold-300" />
            Manage Pooja Services
          </h2>
          <p className="mt-0.5 text-xs text-ivory/65">
            Services are automatically sorted from lowest to highest price on the public page.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950 shadow-sm hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add New Pooja
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Total Services</p>
          <p className="font-display mt-1 text-3xl font-bold text-gold-foil">{stats.total}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Active Services</p>
          <p className="font-display mt-1 text-3xl font-bold text-emerald-300">{stats.active}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Inactive Services</p>
          <p className="font-display mt-1 text-3xl font-bold text-amber-300">{stats.inactive}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Pooja Enquiries</p>
          <p className="font-display mt-1 text-3xl font-bold text-sky-300">
            {stats.bookings}
            {stats.newBookings > 0 && (
              <span className="ml-2 text-xs font-sans text-saffron-400">
                ({stats.newBookings} new)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Add / Edit Form Panel */}
      {formOpen && (
        <form onSubmit={handleSave} className="glass-card space-y-4 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-gold-100">
              {form.id ? "Edit Pooja Service" : "Add New Pooja Service"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-gold-300/25 p-1.5 text-ivory/70 hover:text-gold-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-gold-200/80">Pooja Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Satyanarayan Pooja"
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory focus:border-gold-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gold-200/80">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory focus:border-gold-300 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-gold-200/80">Description *</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short traditional description shown on the service card..."
              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory focus:border-gold-300 focus:outline-none"
            />
          </div>

          {/* Pricing Config */}
          <div className="grid gap-3 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Price Type</label>
              <select
                value={form.priceType}
                onChange={(e) =>
                  setForm({ ...form, priceType: e.target.value as PoojaPriceType })
                }
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
              >
                <option value="fixed">Fixed Price (₹)</option>
                <option value="range">Price Range (Min – Max)</option>
              </select>
            </div>

            {form.priceType === "fixed" ? (
              <div>
                <label className="mb-1 block text-[11px] text-gold-200/80">Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-[11px] text-gold-200/80">Min Price (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    value={form.minPrice}
                    onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
                    className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-gold-200/80">Max Price (₹) *</label>
                  <input
                    type="number"
                    min={0}
                    value={form.maxPrice}
                    onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                    className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
              />
            </div>
          </div>

          {/* Primary Image + Preview Before Upload */}
          <div className="grid gap-4 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-4 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <div className="overflow-hidden rounded-xl border border-gold-300/35 bg-cosmos-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={localPreview || form.image || "/images/pooja-katha.svg"}
                  alt="Preview"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <p className="mt-1 text-center text-[10px] text-ivory/55">
                {localPreview ? "Preview (Upload Ready)" : "Current Image"}
              </p>
            </div>
            <div className="space-y-3 sm:col-span-9">
              <div>
                <label className="mb-1 block text-[11px] text-gold-200/80">
                  Service Image URL or Upload
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.image}
                    onChange={(e) => {
                      setLocalPreview(null);
                      setForm({ ...form, image: e.target.value });
                    }}
                    className="min-w-[200px] flex-1 rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gold-300/40 bg-gold-400/15 px-3 py-2 text-xs font-semibold text-gold-100 hover:bg-gold-400/25">
                    {uploadingMain ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMainImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-gold-200/80">
                    Additional Gallery Images (Optional)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-gold-300 hover:text-gold-100">
                    {uploadingGallery ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Plus className="h-3 w-3" />
                    )}
                    Add Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.gallery.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.gallery.map((gUrl, idx) => (
                      <div
                        key={idx}
                        className="relative h-12 w-16 overflow-hidden rounded-lg border border-gold-300/30"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={gUrl} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              gallery: form.gallery.filter((_, i) => i !== idx),
                            })
                          }
                          className="absolute right-0.5 top-0.5 rounded-full bg-black/80 p-0.5 text-rose-300"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-ivory/90">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active (visible on public Pooja Services page)
              </label>
            </div>
          </div>

          {formError && (
            <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving || uploadingMain || uploadingGallery}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {form.id ? "Update Service" : "Save Pooja Service"}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-gold-300/25 px-4 py-2.5 text-xs text-ivory/75"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gold-300/60" />
          <input
            placeholder="Search pooja name, category, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-gold-300/25 bg-cosmos-900 py-2 pl-9 pr-3 text-xs text-ivory focus:border-gold-300 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")}
          className="rounded-xl border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Inactive Only</option>
        </select>
      </div>

      {/* Admin Service Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cosmos-950/70 text-[10px] uppercase tracking-wider text-gold-200/75">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Service Name</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-300/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ivory/60">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-gold-300" />
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ivory/60">
                    No Pooja services match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredServices.map((s) => (
                  <tr key={s.id} className="hover:bg-gold-400/5">
                    <td className="px-4 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.image || "/images/pooja-katha.svg"}
                        alt={s.name}
                        className="h-10 w-14 rounded-lg border border-gold-300/25 object-cover"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gold-100">{s.name}</p>
                      <p className="max-w-xs truncate text-[11px] text-ivory/55">
                        {s.description}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gold-200">
                      {formatPoojaPrice(s)}
                      {s.priceType === "range" && (
                        <span className="ml-1 text-[10px] text-saffron-400">(range)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ivory/75">{s.category}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(s)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          s.isActive
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-ivory/10 text-ivory/50"
                        }`}
                      >
                        {s.isActive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {s.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-ivory/60">
                      {formatDateShort(s.updatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gold-300/30 px-2.5 py-1 text-[11px] text-gold-200 hover:bg-gold-400/15"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pooja Booking Enquiries Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="border-b border-gold-300/20 px-5 py-3">
          <h3 className="font-display text-base font-bold text-gold-100">
            Pooja Booking Enquiries ({bookings.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cosmos-950/70 text-[10px] uppercase tracking-wider text-gold-200/75">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Selected Pooja</th>
                <th className="px-4 py-3">Date & Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-300/10">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ivory/55">
                    No Pooja booking enquiries submitted yet.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gold-400/5">
                    <td className="px-4 py-3 font-mono text-gold-200">{b.reference}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ivory">{b.customerName}</p>
                      <p className="text-[11px] text-ivory/60">{b.phone}</p>
                      {b.email && <p className="text-[10px] text-ivory/45">{b.email}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gold-100">{b.poojaName}</p>
                      <p className="text-[11px] text-gold-200/75">{b.poojaPriceLabel}</p>
                      {b.requirements && (
                        <p className="mt-0.5 max-w-xs truncate text-[10px] text-ivory/55">
                          Note: {b.requirements}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-ivory">{formatDateShort(b.preferredDate)}</p>
                      <p className="text-[11px] text-ivory/60">{b.location}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          updateBookingStatus(b.id, e.target.value as PoojaBookingStatus)
                        }
                        className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`https://wa.me/${sanitizeWhatsApp(b.phone)}?text=${encodeURIComponent(
                            `Namaste ${b.customerName}, regarding your Pooja booking enquiry ${b.reference} for ${b.poojaName}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
                        >
                          <MessageCircle className="h-3 w-3" /> WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/pooja-bookings/${b.id}`, {
                              method: "DELETE",
                            });
                            notify("Enquiry removed.");
                            await fetchData();
                          }}
                          className="rounded-lg border border-rose-400/30 px-2 py-1 text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-2xl p-6 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" />
            <h3 className="font-display mt-3 text-lg font-bold text-gold-100">
              Delete Pooja Service?
            </h3>
            <p className="mt-2 text-xs text-ivory/75">
              Are you sure you want to permanently delete{" "}
              <strong className="text-ivory">&quot;{deleteTarget.name}&quot;</strong>? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-gold-300/30 px-4 py-2 text-xs text-ivory/80"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
