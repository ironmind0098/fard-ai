"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Database,
  Download,
  ExternalLink,
  Globe,
  Lock,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { ManafardLogo } from "@/components/ManafardBrand";
import {
  LEAD_STATUS_LABELS,
  LeadStatus,
  PROFIT_RANGE_LABELS,
  StoredLead,
} from "@/types/lead";
import {
  deleteLocalLead,
  exportLeadsToCsv,
  mergeLeads,
  readLocalLeads,
  updateLocalLead,
} from "@/lib/lead-storage";
import { MonthlyProfitRange } from "@/types/assessment";

const STATUS_BADGE_STYLES: Record<LeadStatus, string> = {
  new: "bg-[#E50062]/10 text-[#A00045] ring-[#E50062]/25",
  contacted: "bg-[#E0F0FF] text-[#114DD4] ring-[#114DD4]/20",
  negotiating: "bg-amber-50 text-amber-700 ring-amber-600/20",
  converted: "bg-[#00A862]/10 text-[#008A52] ring-[#00A862]/25",
  archived: "bg-slate-100 text-slate-600 ring-slate-300",
};

export default function AdminLeadsPage() {
  const [password, setPassword] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  const [leads, setLeads] = useState<StoredLead[]>([]);
  const [storageMode, setStorageMode] = useState<"supabase" | "file">("file");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [profitFilter, setProfitFilter] = useState<MonthlyProfitRange | "all">("all");

  const fetchLeads = async (pwd: string) => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/leads", {
        headers: { "x-admin-password": pwd },
        cache: "no-store",
      });

      if (res.status === 401) {
        setAuthError("رمز عبور اشتباه است.");
        setLoading(false);
        return false;
      }

      const data = (await res.json()) as {
        leads?: StoredLead[];
        storageMode?: "supabase" | "file";
      };

      const merged = mergeLeads(data.leads || [], readLocalLeads());
      setLeads(merged);
      setStorageMode(data.storageMode || "file");
      setIsAuthenticated(true);
      setAuthPassword(pwd);
      setLoading(false);
      return true;
    } catch {
      setAuthError("خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.");
      setLoading(false);
      return false;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError("لطفاً رمز عبور را وارد کنید.");
      return;
    }
    await fetchLeads(password.trim());
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthPassword("");
    setPassword("");
    setSelectedLeadId(null);
  };

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || null,
    [leads, selectedLeadId]
  );

  const handleSelectLead = (lead: StoredLead) => {
    setSelectedLeadId(lead.id);
    setNoteDraft(lead.notes || "");
  };

  const handleStatusChange = async (id: string, nextStatus: LeadStatus) => {
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    updateLocalLead(id, { status: nextStatus });

    try {
      await fetch("/api/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify({ id, status: nextStatus }),
      });
    } catch {
      // already updated locally
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    setSavingNote(true);
    const id = selectedLead.id;
    setLeads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes: noteDraft } : item))
    );
    updateLocalLead(id, { notes: noteDraft });

    try {
      await fetch("/api/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": authPassword,
        },
        body: JSON.stringify({ id, notes: noteDraft }),
      });
    } catch {
      // already updated locally
    }
    setSavingNote(false);
  };

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm("آیا از حذف این لید مطمئن هستید؟")) return;
    setLeads((prev) => prev.filter((item) => item.id !== id));
    deleteLocalLead(id);
    if (selectedLeadId === id) setSelectedLeadId(null);

    try {
      await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-password": authPassword },
      });
    } catch {
      // already removed locally
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (profitFilter !== "all" && l.monthlyProfit !== profitFilter) return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.mobile.toLowerCase().includes(q) ||
        l.businessName.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter, profitFilter]);

  const stats = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => l.status === "new").length;
    const highValueCount = leads.filter(
      (l) => l.monthlyProfit === "500to1b" || l.monthlyProfit === "above1b"
    ).length;
    const avgScore =
      total > 0
        ? Math.round(leads.reduce((sum, l) => sum + (l.score || 0), 0) / total)
        : 0;
    return { total, newCount, highValueCount, avgScore };
  }, [leads]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-[#EBEBEB]">
        <header className="border-b border-black/5 bg-white/95 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/">
              <ManafardLogo />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] px-4 py-2 text-xs font-bold text-[#292929] hover:bg-[#E0F0FF] hover:text-[#114DD4]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>بازگشت به سایت</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-[24px] bg-white p-7 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-9">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#114DD4] text-white">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-center text-xl font-bold text-[#0E1629]">
              پنل مدیریت لیدهای فرداسکن (FardScan)
            </h1>
            <p className="mt-2 text-center text-xs leading-6 text-[#757575]">
              برای مشاهده، فیلتر و پیگیری لیدهای ثبت‌شده، رمز عبور مدیریت را وارد کنید.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {authError && (
                <div className="rounded-xl bg-[#E50062]/10 px-4 py-2.5 text-xs font-bold text-[#A00045]">
                  {authError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0E1629]">
                  رمز عبور پنل مدیریت
                </label>
                <input
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="manafard-input w-full px-4 py-3 text-left text-sm text-black"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="manafard-cta w-full rounded-2xl px-6 py-3.5 text-sm font-bold text-white cursor-pointer disabled:opacity-60"
              >
                {loading ? "در حال بررسی..." : "ورود به پنل مدیریت"}
              </button>

              <p className="text-center text-[11px] text-[#757575]">
                رمز پیش‌فرض دمو: <code dir="ltr" className="rounded bg-[#F5F5F5] px-1.5 py-0.5 font-bold text-[#114DD4]">fard2026</code> (قابل تغییر با متغیر <code dir="ltr">ADMIN_PASSWORD</code>)
              </p>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#EBEBEB]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 shadow-[0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/">
              <ManafardLogo />
            </Link>
            <span className="hidden rounded-full bg-[#E0F0FF] px-3 py-1 text-xs font-bold text-[#114DD4] sm:inline-flex">
              پنل مدیریت لیدها
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLeads(authPassword)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] px-3.5 py-2 text-xs font-bold text-[#292929] hover:bg-[#E0F0FF] hover:text-[#114DD4] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>به‌روزرسانی</span>
            </button>

            <button
              type="button"
              onClick={() => exportLeadsToCsv(filteredLeads)}
              disabled={filteredLeads.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A862] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#008A52] disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>خروجی اکسل (CSV)</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50062]/10 px-3.5 py-2 text-xs font-bold text-[#A00045] hover:bg-[#E50062] hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Storage status banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-5 py-3 text-xs shadow-xs">
          <div className="flex items-center gap-2 text-[#525252]">
            <Database className="h-4 w-4 text-[#114DD4]" />
            <span>
              حالت ذخیره‌سازی فعلی:{" "}
              <strong className="text-[#0E1629]">
                {storageMode === "supabase"
                  ? "دیتابیس ابری دائمی (Supabase PostgreSQL)"
                  : "فایل سرور + حافظه مرورگر (برای ذخیره دائمی روی Vercel، متغیرهای SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY را تنظیم کنید)"}
              </strong>
            </span>
          </div>
          <Link href="/" className="font-bold text-[#114DD4] hover:underline">
            بازگشت به سامانه ارزیابی ←
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[24px] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-[#757575]">
              <span>کل لیدهای ثبت‌شده</span>
              <Users className="h-4 w-4 text-[#114DD4]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#0E1629]">
              {stats.total.toLocaleString("fa-IR")}
            </div>
          </div>

          <div className="rounded-[24px] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-[#757575]">
              <span>لیدهای جدید (نیازمند تماس)</span>
              <Sparkles className="h-4 w-4 text-[#E50062]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#E50062]">
              {stats.newCount.toLocaleString("fa-IR")}
            </div>
          </div>

          <div className="rounded-[24px] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-[#757575]">
              <span>کسب‌وکارهای با سود بالای ۵۰۰ م</span>
              <TrendingUp className="h-4 w-4 text-[#00A862]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#008A52]">
              {stats.highValueCount.toLocaleString("fa-IR")}
            </div>
          </div>

          <div className="rounded-[24px] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-[#757575]">
              <span>میانگین امتیاز آمادگی</span>
              <Building2 className="h-4 w-4 text-[#114DD4]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#114DD4]">
              {stats.avgScore.toLocaleString("fa-IR")}
              <span className="mr-1 text-sm font-medium text-[#757575]">/۱۰۰</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid gap-3 rounded-[24px] bg-white p-4 shadow-xs sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#757575]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس نام، موبایل، کسب‌وکار، شهر یا صنف..."
              className="manafard-input w-full py-2.5 pr-10 pl-4 text-sm text-black"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "all")}
              className="manafard-input w-full px-3.5 py-2.5 text-sm text-black"
            >
              <option value="all">همه وضعیت‌ها</option>
              {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((st) => (
                <option key={st} value={st}>
                  {LEAD_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={profitFilter}
              onChange={(e) =>
                setProfitFilter(e.target.value as MonthlyProfitRange | "all")
              }
              className="manafard-input w-full px-3.5 py-2.5 text-sm text-black"
            >
              <option value="all">همه بازه‌های سود ماهانه</option>
              {(Object.keys(PROFIT_RANGE_LABELS) as MonthlyProfitRange[]).map((pr) => (
                <option key={pr} value={pr}>
                  {PROFIT_RANGE_LABELS[pr]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Content: Table + Detail Panel */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Leads List */}
          <div className="overflow-hidden rounded-[24px] bg-white shadow-xs lg:col-span-7">
            <div className="border-b border-[#EBEBEB] px-6 py-4">
              <h2 className="text-base font-bold text-[#0E1629]">
                لیست لیدها ({filteredLeads.length.toLocaleString("fa-IR")})
              </h2>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#757575]">
                هنوز لیدی با این فیلتر ثبت نشده است. به محض اینکه کاربری فرم بازگشایی گزارش را
                تکمیل کند، اطلاعاتش به‌صورت خودکار اینجا ذخیره می‌شود.
              </div>
            ) : (
              <div className="divide-y divide-[#EBEBEB]">
                {filteredLeads.map((lead) => {
                  const isSelected = lead.id === selectedLeadId;
                  return (
                    <div
                      key={lead.id}
                      onClick={() => handleSelectLead(lead)}
                      className={`cursor-pointer p-5 transition-colors ${
                        isSelected ? "bg-[#E0F0FF]/55" : "hover:bg-[#F5F5F5]/70"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#0E1629]">
                              {lead.fullName}
                            </span>
                            <span
                              dir="ltr"
                              className="rounded-lg bg-[#F5F5F5] px-2 py-0.5 text-xs font-bold text-[#114DD4]"
                            >
                              {lead.mobile}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-[#292929]">
                            {lead.businessName} •{" "}
                            <span className="font-medium text-[#757575]">
                              {lead.industry} ({lead.city})
                            </span>
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${
                            STATUS_BADGE_STYLES[lead.status]
                          }`}
                        >
                          {LEAD_STATUS_LABELS[lead.status]}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#757575]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#F5F5F5] px-2 py-0.5 font-bold text-[#0E1629]">
                            امتیاز: {lead.score.toLocaleString("fa-IR")}/۱۰۰
                          </span>
                          {lead.monthlyProfit && (
                            <span className="rounded-lg bg-[#F5F5F5] px-2 py-0.5 font-bold text-[#008A52]">
                              سود: {PROFIT_RANGE_LABELS[lead.monthlyProfit]}
                            </span>
                          )}
                        </div>
                        <span>
                          {new Date(lead.createdAt).toLocaleString("fa-IR", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail Inspector */}
          <div className="rounded-[24px] bg-white p-6 shadow-xs lg:col-span-5">
            {!selectedLead ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-sm text-[#757575]">
                <Users className="mb-3 h-10 w-10 text-[#EBEBEB]" />
                <p>روی یکی از لیدهای لیست کلیک کنید تا جزئیات کامل، وضعیت پیگیری و یادداشت‌ها نمایش داده شود.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-[#EBEBEB] pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#0E1629]">
                      {selectedLead.fullName}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-[#114DD4]">
                      {selectedLead.businessName} — {selectedLead.industry}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLead(selectedLead.id)}
                    title="حذف لید"
                    className="rounded-xl bg-[#E50062]/10 p-2 text-[#A00045] hover:bg-[#E50062] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Direct Contact Buttons */}
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${selectedLead.mobile}`}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#114DD4] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{selectedLead.mobile}</span>
                  </a>
                  {selectedLead.websiteUrl && (
                    <a
                      href={selectedLead.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F0FF] px-3.5 py-2 text-xs font-bold text-[#114DD4]"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>وب‌سایت</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {selectedLead.instagramHandle && (
                    <span
                      dir="ltr"
                      className="inline-flex items-center rounded-xl bg-[#F5F5F5] px-3 py-2 text-xs font-bold text-[#292929]"
                    >
                      @{selectedLead.instagramHandle}
                    </span>
                  )}
                  {selectedLead.socialOrWhatsapp && (
                    <span
                      dir="ltr"
                      className="inline-flex items-center rounded-xl bg-[#00A862]/10 px-3 py-2 text-xs font-bold text-[#008A52]"
                    >
                      {selectedLead.socialOrWhatsapp}
                    </span>
                  )}
                </div>

                {/* Business Profile Grid */}
                <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-[#F5F5F5] p-4 text-xs">
                  <div>
                    <span className="text-[#757575]">شهر: </span>
                    <strong className="text-[#0E1629]">
                      <MapPin className="ml-0.5 inline h-3 w-3 text-[#114DD4]" />
                      {selectedLead.city}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#757575]">سابقه: </span>
                    <strong className="text-[#0E1629]">{selectedLead.yearsLabel}</strong>
                  </div>
                  <div>
                    <span className="text-[#757575]">تیم: </span>
                    <strong className="text-[#0E1629]">{selectedLead.teamLabel}</strong>
                  </div>
                  <div>
                    <span className="text-[#757575]">سود ماهانه: </span>
                    <strong className="text-[#008A52]">
                      {selectedLead.monthlyProfit
                        ? PROFIT_RANGE_LABELS[selectedLead.monthlyProfit]
                        : "—"}
                    </strong>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[#757575]">وضعیت وب‌سایت: </span>
                    <strong className="text-[#0E1629]">{selectedLead.websiteLabel}</strong>
                  </div>
                </div>

                {/* Phase 1 Summary */}
                <div className="rounded-2xl bg-[#E0F0FF]/45 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#114DD4]">پیشنهاد فاز ۱ فرداسکن:</span>
                    <span className="font-bold text-[#E50062]">
                      امتیاز {selectedLead.score.toLocaleString("fa-IR")}/۱۰۰
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-6 text-[#0E1629]">
                    {selectedLead.phase1Headline}
                  </p>
                </div>

                {/* Status Selector */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#0E1629]">
                    وضعیت پیگیری لید
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(selectedLead.id, st)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          selectedLead.status === st
                            ? "bg-[#114DD4] text-white shadow-xs"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#E0F0FF]"
                        }`}
                      >
                        {LEAD_STATUS_LABELS[st]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Internal Sales Notes */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#0E1629]">
                    یادداشت تیم فروش
                  </label>
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="نتیجه تماس، زمان پیگیری بعدی یا نیاز اختصاصی لید را اینجا ثبت کنید..."
                    className="manafard-input w-full px-3.5 py-2.5 text-xs leading-6 text-black"
                  />
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNote}
                    className="manafard-cta mt-2.5 rounded-xl px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
                  >
                    {savingNote ? "در حال ذخیره..." : "ذخیره یادداشت"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
