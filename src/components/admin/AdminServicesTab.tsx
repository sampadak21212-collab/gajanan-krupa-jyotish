"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Loader2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import type { ServiceType } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const ICONS = [
  { value: "sparkles", label: "Sparkles (Kundli)" },
  { value: "heart", label: "Heart (Marriage)" },
  { value: "briefcase", label: "Briefcase (Career)" },
  { value: "compass", label: "Compass (Vastu)" },
  { value: "calendar", label: "Calendar (Muhurat / Shradh)" },
  { value: "gem", label: "Gem (Gemstone Advice)" },
  { value: "flame", label: "Flame (Shanti / Pooja)" },
  { value: "search", label: "Search (Lost Things / Prashna)" },
];

interface FormState {
  id?: string;
  nameEn: string;
  nameHi: string;
  nameMr: string;
  descEn: string;
  descHi: string;
  descMr: string;
  durationMinutes: string;
  sameFee: boolean;
  onlineFee: string;
  offlineFee: string;
  existingCustomerFree: boolean;
  active: boolean;
  icon: string;
}

const EMPTY_FORM: FormState = {
  nameEn: "",
  nameHi: "",
  nameMr: "",
  descEn: "",
  descHi: "",
  descMr: "",
  durationMinutes: "30",
  sameFee: true,
  onlineFee: "501",
  offlineFee: "501",
  existingCustomerFree: false,
  active: true,
  icon: "sparkles",
};

export function AdminServicesTab({
  notify,
  onParentRefresh,
}: {
  notify: (msg: string) => void;
  onParentRefresh: () => Promise<void>;
}) {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, hidden: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceType | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/services", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setServices(json.services || []);
        setStats(json.stats || { total: 0, active: 0, hidden: 0 });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setError("");
    setFormOpen(true);
  };

  const openEdit = (s: ServiceType) => {
    setForm({
      id: s.id,
      nameEn: s.name.en,
      nameHi: s.name.hi,
      nameMr: s.name.mr,
      descEn: s.description.en,
      descHi: s.description.hi,
      descMr: s.description.mr,
      durationMinutes: String(s.durationMinutes),
      sameFee: s.onlineFee === s.offlineFee,
      onlineFee: String(s.onlineFee),
      offlineFee: String(s.offlineFee),
      existingCustomerFree: Boolean(s.existingCustomerFree),
      active: s.active,
      icon: s.icon || "sparkles",
    });
    setError("");
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.nameEn.trim().length < 2) {
      return setError("Service Name (English) is required.");
    }
    if (form.descEn.trim().length < 4) {
      return setError("Short Description (English) is required.");
    }

    const online = Number(form.onlineFee);
    const offline = form.sameFee ? online : Number(form.offlineFee);
    if (Number.isNaN(online) || online < 0 || Number.isNaN(offline) || offline < 0) {
      return setError("Enter valid numeric consultation fees.");
    }

    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/services/${form.id}` : "/api/admin/services",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: {
              en: form.nameEn.trim(),
              hi: form.nameHi.trim() || form.nameEn.trim(),
              mr: form.nameMr.trim() || form.nameEn.trim(),
            },
            description: {
              en: form.descEn.trim(),
              hi: form.descHi.trim() || form.descEn.trim(),
              mr: form.descMr.trim() || form.descEn.trim(),
            },
            durationMinutes: Number(form.durationMinutes) || 30,
            onlineFee: online,
            offlineFee: offline,
            existingCustomerFree: form.existingCustomerFree,
            active: form.active,
            icon: form.icon,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save consultation service.");
        return;
      }

      notify(isEdit ? "Consultation service updated!" : "New consultation service added!");
      setFormOpen(false);
      await fetchServices();
      await onParentRefresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s: ServiceType) => {
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !s.active }),
    });
    if (res.ok) {
      notify(s.active ? `"${s.name.en}" hidden.` : `"${s.name.en}" published.`);
      await fetchServices();
      await onParentRefresh();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/services/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        notify(`Deleted "${deleteTarget.name.en}".`);
        setDeleteTarget(null);
        await fetchServices();
        await onParentRefresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.en.toLowerCase().includes(q) ||
        s.name.mr.toLowerCase().includes(q) ||
        s.name.hi.toLowerCase().includes(q) ||
        s.description.en.toLowerCase().includes(q)
    );
  }, [services, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-gold-foil">
            <Sparkles className="h-6 w-6 text-gold-300" />
            Manage Consultation Services
          </h2>
          <p className="mt-0.5 text-xs text-ivory/65">
            Changes update the public Services cards and the Appointment Booking wizard immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Consultation Service
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Total Services</p>
          <p className="font-display mt-1 text-3xl font-bold text-gold-foil">{stats.total}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Active</p>
          <p className="font-display mt-1 text-3xl font-bold text-emerald-300">{stats.active}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-ivory/60">Hidden</p>
          <p className="font-display mt-1 text-3xl font-bold text-amber-300">{stats.hidden}</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {formOpen && (
        <form onSubmit={handleSave} className="glass-card space-y-4 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-gold-100">
              {form.id ? "Edit Consultation Service" : "Add New Consultation Service"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-gold-300/25 p-1.5 text-ivory/70 hover:text-gold-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Service Name (English) *
              </label>
              <input
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                placeholder="e.g. Prashna Kundli Reading"
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Service Name (Hindi)
              </label>
              <input
                value={form.nameHi}
                onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                placeholder="Defaults to English if blank"
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Service Name (Marathi)
              </label>
              <input
                value={form.nameMr}
                onChange={(e) => setForm({ ...form, nameMr: e.target.value })}
                placeholder="Defaults to English if blank"
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Description (English) *
              </label>
              <textarea
                rows={2}
                value={form.descEn}
                onChange={(e) => setForm({ ...form, descEn: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Description (Hindi)
              </label>
              <textarea
                rows={2}
                value={form.descHi}
                onChange={(e) => setForm({ ...form, descHi: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Description (Marathi)
              </label>
              <textarea
                rows={2}
                value={form.descMr}
                onChange={(e) => setForm({ ...form, descMr: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-2 text-xs text-ivory"
              />
            </div>
          </div>

          <div className="grid gap-3 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={5}
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">
                {form.sameFee ? "Fee (Online & Offline ₹)" : "Online Fee (₹)"}
              </label>
              <input
                type="number"
                min={0}
                value={form.onlineFee}
                onChange={(e) =>
                  setForm({
                    ...form,
                    onlineFee: e.target.value,
                    offlineFee: form.sameFee ? e.target.value : form.offlineFee,
                  })
                }
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
              />
            </div>
            {!form.sameFee && (
              <div>
                <label className="mb-1 block text-[11px] text-gold-200/80">
                  Offline Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.offlineFee}
                  onChange={(e) => setForm({ ...form, offlineFee: e.target.value })}
                  className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-[11px] text-gold-200/80">Card Icon</label>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
              >
                {ICONS.map((ic) => (
                  <option key={ic.value} value={ic.value}>
                    {ic.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-ivory/85">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.sameFee}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sameFee: e.target.checked,
                    offlineFee: e.target.checked ? form.onlineFee : form.offlineFee,
                  })
                }
              />
              Same fee for Online & Offline
            </label>
            <label className="inline-flex items-center gap-2 text-emerald-300">
              <input
                type="checkbox"
                checked={form.existingCustomerFree}
                onChange={(e) =>
                  setForm({ ...form, existingCustomerFree: e.target.checked })
                }
              />
              Free for existing customers
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active (visible on website)
            </label>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {form.id ? "Update Service" : "Save Service"}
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

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gold-300/60" />
        <input
          placeholder="Search consultation services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gold-300/25 bg-cosmos-900 py-2 pl-9 pr-3 text-xs text-ivory focus:border-gold-300 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cosmos-950/70 text-[10px] uppercase tracking-wider text-gold-200/75">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Online Fee</th>
                <th className="px-4 py-3">Offline Fee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-300/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-gold-300" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ivory/60">
                    No consultation services found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-gold-400/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gold-100">{s.name.en}</p>
                      <p className="max-w-sm truncate text-[11px] text-ivory/55">
                        {s.description.en}
                      </p>
                      {s.existingCustomerFree && (
                        <span className="mt-1 inline-flex rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Free for existing customers
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-ivory/75">
                      {s.durationMinutes} mins
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gold-200">
                      {formatINR(s.onlineFee)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gold-200">
                      {formatINR(s.offlineFee)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(s)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          s.active
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-ivory/10 text-ivory/50"
                        }`}
                      >
                        {s.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {s.active ? "Active" : "Hidden"}
                      </button>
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

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-2xl p-6 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-400" />
            <h3 className="font-display mt-3 text-lg font-bold text-gold-100">
              Delete Consultation Service?
            </h3>
            <p className="mt-2 text-xs text-ivory/75">
              Permanently delete{" "}
              <strong className="text-ivory">&quot;{deleteTarget.name.en}&quot;</strong>?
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
