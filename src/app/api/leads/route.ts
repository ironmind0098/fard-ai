import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { LeadStatus, StoredLead } from "@/types/lead";
import { MonthlyProfitRange } from "@/types/assessment";

type StorageMode = "supabase" | "file";

interface SupabaseLeadRow {
  id: string;
  created_at: string;
  status: LeadStatus;
  notes: string | null;
  full_name: string;
  mobile: string;
  social_or_whatsapp: string | null;
  business_name: string;
  industry: string;
  city: string;
  years_label: string | null;
  team_label: string | null;
  monthly_profit: MonthlyProfitRange | null;
  website_label: string | null;
  website_url: string | null;
  instagram_handle: string | null;
  score: number | null;
  score_badge: string | null;
  archetype_title: string | null;
  analysis_source: "gemini" | "local_fallback" | null;
  phase1_headline: string | null;
  top_challenges: string[] | null;
  top_goals: string[] | null;
}

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "fard2026";
}

function isAuthorized(request: Request): boolean {
  const provided = request.headers.get("x-admin-password")?.trim();
  return Boolean(provided && provided === getAdminPassword());
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();
  if (url && key) {
    return { url: url.replace(/\/$/, ""), key };
  }
  return null;
}

function rowToLead(row: SupabaseLeadRow): StoredLead {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status || "new",
    notes: row.notes || "",
    fullName: row.full_name,
    mobile: row.mobile,
    socialOrWhatsapp: row.social_or_whatsapp || undefined,
    businessName: row.business_name,
    industry: row.industry,
    city: row.city,
    yearsLabel: row.years_label || "",
    teamLabel: row.team_label || "",
    monthlyProfit: row.monthly_profit || undefined,
    websiteLabel: row.website_label || "",
    websiteUrl: row.website_url || undefined,
    instagramHandle: row.instagram_handle || undefined,
    score: typeof row.score === "number" ? row.score : 0,
    scoreBadge: row.score_badge || "",
    archetypeTitle: row.archetype_title || "",
    analysisSource: row.analysis_source === "gemini" ? "gemini" : "local_fallback",
    phase1Headline: row.phase1_headline || "",
    topChallenges: Array.isArray(row.top_challenges) ? row.top_challenges : [],
    topGoals: Array.isArray(row.top_goals) ? row.top_goals : [],
  };
}

function leadToRow(lead: StoredLead): SupabaseLeadRow {
  return {
    id: lead.id,
    created_at: lead.createdAt,
    status: lead.status,
    notes: lead.notes || "",
    full_name: lead.fullName,
    mobile: lead.mobile,
    social_or_whatsapp: lead.socialOrWhatsapp || null,
    business_name: lead.businessName,
    industry: lead.industry,
    city: lead.city,
    years_label: lead.yearsLabel || null,
    team_label: lead.teamLabel || null,
    monthly_profit: lead.monthlyProfit || null,
    website_label: lead.websiteLabel || null,
    website_url: lead.websiteUrl || null,
    instagram_handle: lead.instagramHandle || null,
    score: lead.score,
    score_badge: lead.scoreBadge || null,
    archetype_title: lead.archetypeTitle || null,
    analysis_source: lead.analysisSource,
    phase1_headline: lead.phase1Headline || null,
    top_challenges: lead.topChallenges || [],
    top_goals: lead.topGoals || [],
  };
}

async function readLeadsFromFile(): Promise<StoredLead[]> {
  const candidates = [
    path.join(process.cwd(), "data", "leads.json"),
    path.join(os.tmpdir(), "fardscan-leads.json"),
  ];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as StoredLead[];
      }
    } catch {
      // try next
    }
  }
  return [];
}

async function writeLeadsToFile(leads: StoredLead[]): Promise<void> {
  const serialized = JSON.stringify(leads, null, 2);
  const localPath = path.join(process.cwd(), "data", "leads.json");
  try {
    await fs.mkdir(path.dirname(localPath), { recursive: true });
    await fs.writeFile(localPath, serialized, "utf8");
  } catch {
    const tmpPath = path.join(os.tmpdir(), "fardscan-leads.json");
    await fs.writeFile(tmpPath, serialized, "utf8");
  }
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const res = await fetch(
        `${supabase.url}/rest/v1/leads?select=*&order=created_at.desc`,
        {
          headers: {
            apikey: supabase.key,
            Authorization: `Bearer ${supabase.key}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as SupabaseLeadRow[];
        return NextResponse.json({
          leads: rows.map(rowToLead),
          storageMode: "supabase" as StorageMode,
        });
      }
      console.error("Supabase GET error:", res.status, await res.text());
    } catch (err) {
      console.error("Supabase GET failed, falling back to file:", err);
    }
  }

  const leads = await readLeadsFromFile();
  return NextResponse.json({ leads, storageMode: "file" as StorageMode });
}

export async function POST(request: Request) {
  let body: Partial<StoredLead>;
  try {
    body = (await request.json()) as Partial<StoredLead>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.fullName?.trim() || !body.mobile?.trim()) {
    return NextResponse.json(
      { error: "fullName and mobile are required" },
      { status: 400 }
    );
  }

  const newLead: StoredLead = {
    id: body.id || `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: body.createdAt || new Date().toISOString(),
    status: "new",
    notes: body.notes || "",
    fullName: body.fullName.trim(),
    mobile: body.mobile.trim(),
    socialOrWhatsapp: body.socialOrWhatsapp?.trim() || undefined,
    businessName: body.businessName?.trim() || "نامشخص",
    industry: body.industry?.trim() || "نامشخص",
    city: body.city?.trim() || "نامشخص",
    yearsLabel: body.yearsLabel || "",
    teamLabel: body.teamLabel || "",
    monthlyProfit: body.monthlyProfit,
    websiteLabel: body.websiteLabel || "",
    websiteUrl: body.websiteUrl?.trim() || undefined,
    instagramHandle: body.instagramHandle?.trim() || undefined,
    score: typeof body.score === "number" ? body.score : 0,
    scoreBadge: body.scoreBadge || "",
    archetypeTitle: body.archetypeTitle || "",
    analysisSource: body.analysisSource === "gemini" ? "gemini" : "local_fallback",
    phase1Headline: body.phase1Headline || "",
    topChallenges: Array.isArray(body.topChallenges) ? body.topChallenges : [],
    topGoals: Array.isArray(body.topGoals) ? body.topGoals : [],
  };

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const res = await fetch(`${supabase.url}/rest/v1/leads`, {
        method: "POST",
        headers: {
          apikey: supabase.key,
          Authorization: `Bearer ${supabase.key}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify(leadToRow(newLead)),
      });
      if (res.ok) {
        return NextResponse.json(
          { lead: newLead, storageMode: "supabase" as StorageMode },
          { status: 201 }
        );
      }
      console.error("Supabase POST error:", res.status, await res.text());
    } catch (err) {
      console.error("Supabase POST failed, falling back to file:", err);
    }
  }

  const leads = await readLeadsFromFile();
  const updated = [newLead, ...leads.filter((item) => item.id !== newLead.id)];
  await writeLeadsToFile(updated);

  return NextResponse.json(
    { lead: newLead, storageMode: "file" as StorageMode },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: string; status?: LeadStatus; notes?: string };
  try {
    body = (await request.json()) as {
      id?: string;
      status?: LeadStatus;
      notes?: string;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Lead id is required" }, { status: 400 });
  }

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const patchPayload: Record<string, unknown> = {};
      if (body.status) patchPayload.status = body.status;
      if (typeof body.notes === "string") patchPayload.notes = body.notes;

      const res = await fetch(
        `${supabase.url}/rest/v1/leads?id=eq.${encodeURIComponent(body.id)}`,
        {
          method: "PATCH",
          headers: {
            apikey: supabase.key,
            Authorization: `Bearer ${supabase.key}`,
            "Content-Type": "application/json",
            Prefer: "return=representation",
          },
          body: JSON.stringify(patchPayload),
        }
      );

      if (res.ok) {
        const rows = (await res.json()) as SupabaseLeadRow[];
        if (rows.length === 0) {
          return NextResponse.json({ error: "Lead not found" }, { status: 404 });
        }
        return NextResponse.json({ lead: rowToLead(rows[0]) });
      }
      console.error("Supabase PATCH error:", res.status, await res.text());
    } catch (err) {
      console.error("Supabase PATCH failed, falling back to file:", err);
    }
  }

  const leads = await readLeadsFromFile();
  let found: StoredLead | null = null;
  const updated = leads.map((item) => {
    if (item.id !== body.id) return item;
    found = {
      ...item,
      ...(body.status ? { status: body.status } : {}),
      ...(typeof body.notes === "string" ? { notes: body.notes } : {}),
    };
    return found;
  });

  if (!found) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  await writeLeadsToFile(updated);
  return NextResponse.json({ lead: found });
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Lead id is required" }, { status: 400 });
  }

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const res = await fetch(
        `${supabase.url}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            apikey: supabase.key,
            Authorization: `Bearer ${supabase.key}`,
          },
        }
      );
      if (res.ok) {
        return NextResponse.json({ ok: true, id });
      }
      console.error("Supabase DELETE error:", res.status, await res.text());
    } catch (err) {
      console.error("Supabase DELETE failed, falling back to file:", err);
    }
  }

  const leads = await readLeadsFromFile();
  const updated = leads.filter((item) => item.id !== id);
  await writeLeadsToFile(updated);

  return NextResponse.json({ ok: true, id });
}
