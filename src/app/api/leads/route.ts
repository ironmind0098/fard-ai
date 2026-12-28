import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { LeadStatus, StoredLead } from "@/types/lead";

const REDIS_KEY = "fardscan:leads:v1";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "fard2026";
}

function isAuthorized(request: Request): boolean {
  const provided = request.headers.get("x-admin-password")?.trim();
  return Boolean(provided && provided === getAdminPassword());
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (url && token) return { url: url.replace(/\/$/, ""), token };
  return null;
}

async function readLeadsFromStore(): Promise<{
  leads: StoredLead[];
  storageMode: "redis" | "file";
}> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (data.result) {
          const parsed = JSON.parse(data.result);
          if (Array.isArray(parsed)) {
            return { leads: parsed as StoredLead[], storageMode: "redis" };
          }
        }
        return { leads: [], storageMode: "redis" };
      }
    } catch (err) {
      console.error("Redis read failed, falling back to file:", err);
    }
  }

  // Try workspace data/leads.json first, then OS temp dir
  const candidates = [
    path.join(process.cwd(), "data", "leads.json"),
    path.join(os.tmpdir(), "fardscan-leads.json"),
  ];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return { leads: parsed as StoredLead[], storageMode: "file" };
      }
    } catch {
      // try next
    }
  }

  return { leads: [], storageMode: "file" };
}

async function writeLeadsToStore(leads: StoredLead[]): Promise<"redis" | "file"> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/set/${encodeURIComponent(REDIS_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(leads),
      });
      if (res.ok) return "redis";
    } catch (err) {
      console.error("Redis write failed, falling back to file:", err);
    }
  }

  const serialized = JSON.stringify(leads, null, 2);
  const localPath = path.join(process.cwd(), "data", "leads.json");
  try {
    await fs.mkdir(path.dirname(localPath), { recursive: true });
    await fs.writeFile(localPath, serialized, "utf8");
    return "file";
  } catch {
    const tmpPath = path.join(os.tmpdir(), "fardscan-leads.json");
    await fs.writeFile(tmpPath, serialized, "utf8");
    return "file";
  }
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { leads, storageMode } = await readLeadsFromStore();
  return NextResponse.json({ leads, storageMode });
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

  const { leads } = await readLeadsFromStore();
  const updated = [newLead, ...leads.filter((item) => item.id !== newLead.id)];
  const storageMode = await writeLeadsToStore(updated);

  return NextResponse.json({ lead: newLead, storageMode }, { status: 201 });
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

  const { leads } = await readLeadsFromStore();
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

  await writeLeadsToStore(updated);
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

  const { leads } = await readLeadsFromStore();
  const updated = leads.filter((item) => item.id !== id);
  await writeLeadsToStore(updated);

  return NextResponse.json({ ok: true, id });
}
