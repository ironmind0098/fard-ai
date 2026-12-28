import {
  LEAD_STATUS_LABELS,
  LeadStatus,
  PROFIT_RANGE_LABELS,
  StoredLead,
} from "@/types/lead";

const STORAGE_KEY = "fardscan_leads_v1";

export function readLocalLeads(): StoredLead[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredLead[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalLead(lead: StoredLead): StoredLead[] {
  if (typeof window === "undefined") return [lead];
  const current = readLocalLeads().filter((item) => item.id !== lead.id);
  const next = [lead, ...current];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function updateLocalLead(
  id: string,
  patch: Partial<Pick<StoredLead, "status" | "notes">>
): StoredLead[] {
  if (typeof window === "undefined") return [];
  const next = readLocalLeads().map((item) =>
    item.id === id ? { ...item, ...patch } : item
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function deleteLocalLead(id: string): StoredLead[] {
  if (typeof window === "undefined") return [];
  const next = readLocalLeads().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function mergeLeads(
  serverLeads: StoredLead[],
  localLeads: StoredLead[]
): StoredLead[] {
  const map = new Map<string, StoredLead>();
  for (const l of localLeads) map.set(l.id, l);
  for (const l of serverLeads) map.set(l.id, l);
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function exportLeadsToCsv(leads: StoredLead[]) {
  const headers = [
    "تاریخ ثبت",
    "نام و نام خانوادگی",
    "شماره موبایل",
    "واتساپ / اینستاگرام",
    "نام کسب‌وکار",
    "حوزه فعالیت",
    "شهر",
    "سود ماهانه",
    "سابقه",
    "تعداد تیم",
    "وب‌سایت",
    "اینستاگرام",
    "امتیاز",
    "وضعیت پیگیری",
    "پیشنهاد فاز اول",
    "یادداشت",
  ];

  const escapeCell = (val?: string | number) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = leads.map((l) => [
    new Date(l.createdAt).toLocaleString("fa-IR"),
    l.fullName,
    l.mobile,
    l.socialOrWhatsapp || "",
    l.businessName,
    l.industry,
    l.city,
    l.monthlyProfit ? PROFIT_RANGE_LABELS[l.monthlyProfit] : "",
    l.yearsLabel,
    l.teamLabel,
    l.websiteUrl || l.websiteLabel,
    l.instagramHandle || "",
    l.score,
    LEAD_STATUS_LABELS[l.status as LeadStatus] || l.status,
    l.phase1Headline,
    l.notes || "",
  ]);

  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join(
      "\r\n"
    );

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `fardscan-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
