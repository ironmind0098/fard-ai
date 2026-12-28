import { NextResponse } from "next/server";
import {
  AssessmentInput,
  AssessmentReport,
  WebsiteAnalysis,
} from "@/types/assessment";
import { generateAssessmentReport } from "@/lib/assessment-engine";

interface WebsiteProbeResult {
  url: string;
  reachable: boolean;
  statusCode?: number;
  responseTimeMs?: number;
  https: boolean;
  title?: string;
  metaDescription?: string;
  hasViewport?: boolean;
  h1Text?: string;
  hasCanonical?: boolean;
  error?: string;
}

function normalizePublicUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      !host.includes(".")
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function inspectWebsite(rawUrl: string): Promise<WebsiteProbeResult | null> {
  const normalized = normalizePublicUrl(rawUrl);
  if (!normalized) return null;

  const isHttps = normalized.startsWith("https://");
  const startedAt = Date.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(normalized, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; fardAi-SiteAuditor/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timeoutId);
    const responseTimeMs = Date.now() - startedAt;
    const html = (await res.text()).slice(0, 80000);

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDescMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);

    const cleanText = (s?: string) =>
      s ? s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160) : undefined;

    return {
      url: res.url || normalized,
      reachable: res.ok,
      statusCode: res.status,
      responseTimeMs,
      https: (res.url || normalized).startsWith("https://"),
      title: cleanText(titleMatch?.[1]),
      metaDescription: cleanText(metaDescMatch?.[1]),
      hasViewport,
      h1Text: cleanText(h1Match?.[1]),
      hasCanonical,
    };
  } catch {
    return {
      url: normalized,
      reachable: false,
      https: isHttps,
      error: "عدم پاسخ‌دهی در بازه زمانی استاندارد یا محدودیت دسترسی سرور سایت",
    };
  }
}

function buildFallbackWebsiteAnalysis(
  probe: WebsiteProbeResult,
  businessName: string,
  city: string
): WebsiteAnalysis {
  if (!probe.reachable) {
    return {
      url: probe.url,
      reachable: false,
      summary: `در بررسی اولیه، وب‌سایت ${probe.url} در دسترس نبود یا پاسخ‌دهی کندی داشت؛ این موضوع مستقیماً باعث از دست رفتن لیدهای ورودی از گوگل می‌شود.`,
      strengths: ["داشتن دامنه اختصاصی برای برند"],
      issues: [
        "عدم دسترسی پایدار یا زمان پاسخ‌دهی بالا هنگام باز شدن سایت",
        "ریسک افت رتبه در گوگل و خروج سریع بازدیدکنندگان موبایل",
      ],
      quickWins: [
        "بررسی وضعیت هاست، گواهی SSL (HTTPS) و خطاهای سرور با تیم فنی",
        "فعال‌سازی CDN (مانند ابرآروان) برای پایداری و سرعت بارگذاری",
      ],
    };
  }

  const strengths: string[] = [];
  const issues: string[] = [];
  const quickWins: string[] = [];

  if (probe.https) strengths.push("فعال بودن گواهی امنیتی SSL (HTTPS) برای اعتماد لیدها");
  else issues.push("نبود HTTPS فعال که باعث نمایش هشدار ناامن در مرورگر می‌شود");

  if (probe.hasViewport) strengths.push("تنظیم بودن تگ Viewport برای سازگاری اولیه با موبایل");
  else issues.push("نبود تگ Viewport؛ نمایش سایت روی موبایل نیازمند بهینه‌سازی است");

  if (probe.title) strengths.push(`وجود عنوان صفحه (Title): «${probe.title}»`);
  else issues.push("نبود تگ عنوان (Title) استاندارد در صفحه اصلی");

  if (!probe.metaDescription) {
    issues.push("نبود توضیحات متا (Meta Description) برای افزایش نرخ کلیک در نتایج گوگل");
    quickWins.push(`نوشتن Meta Description جذاب با ذکر خدمات ${businessName} در ${city}`);
  }
  if (!probe.h1Text) {
    issues.push("نبود تیتر اصلی H1 شفاف در صفحه اول برای معرفی ارزش پیشنهادی");
    quickWins.push("افزودن تیتر H1 واضح شامل حوزه فعالیت و شهر هدف در ابتدای صفحه");
  }
  if (!probe.hasCanonical) {
    issues.push("تعریف نشدن تگ Canonical برای جلوگیری از محتوای تکراری در سئو");
  }
  if (probe.responseTimeMs && probe.responseTimeMs > 2000) {
    issues.push(`زمان پاسخ‌دهی سرور (${probe.responseTimeMs}ms) نسبتاً کند است`);
    quickWins.push("بهینه‌سازی سرعت سرور و فشرده‌سازی تصاویر صفحه اصلی");
  }
  if (quickWins.length === 0) {
    quickWins.push("تقویت دکمه‌های دعوت به اقدام (CTA) و فرم دریافت لید در بالای صفحه اول");
  }

  return {
    url: probe.url,
    reachable: true,
    summary: `وب‌سایت ${probe.url} در دسترس است (زمان پاسخ ${probe.responseTimeMs ?? 0} میلی‌ثانیه). با اصلاح موارد سئوی داخلی و مسیر تبدیل لید، می‌تواند ورودی هدفمند بیشتری جذب کند.`,
    strengths:
      strengths.length > 0 ? strengths : ["در دسترس بودن صفحه اصلی سایت"],
    issues:
      issues.length > 0
        ? issues
        : ["نیاز به بررسی دقیق‌تر سرعت موبایل و نرخ تبدیل بازدیدکننده به لید"],
    quickWins,
  };
}

function mapInputLabels(input: AssessmentInput) {
  const yearsMap: Record<AssessmentInput["yearsInBusiness"], string> = {
    under1: "زیر ۱ سال",
    "1to5": "۱ تا ۵ سال",
    "5to15": "۵ تا ۱۵ سال",
    above15: "بالای ۱۵ سال",
  };
  const teamMap: Record<AssessmentInput["teamSize"], string> = {
    "1to3": "۱ تا ۳ نفر",
    "4to10": "۴ تا ۱۰ نفر",
    above10: "بالای ۱۰ نفر",
  };
  const profitMap: Record<AssessmentInput["monthlyProfit"], string> = {
    under200: "زیر ۲۰۰ میلیون تومان",
    "200to500": "۲۰۰ تا ۵۰۰ میلیون تومان",
    "500to1b": "۵۰۰ میلیون تا ۱ میلیارد تومان",
    above1b: "بالای ۱ میلیارد تومان",
  };
  const salesMap: Record<AssessmentInput["salesModel"], string> = {
    in_person: "فقط حضوری",
    online: "فقط آنلاین",
    hybrid: "ترکیبی (حضوری و آنلاین)",
  };
  const customerMap: Record<AssessmentInput["customerType"], string> = {
    b2c: "مصرف‌کننده نهایی (B2C)",
    b2b: "شرکتی و سازمانی (B2B)",
    both: "هر دو (B2C و B2B)",
  };
  const websiteMap: Record<AssessmentInput["websiteStatus"], string> = {
    none: "نداریم",
    old_no_traffic: "داریم ولی قدیمی و بدون ورودی",
    active_pro: "فعال و حرفه‌ای",
  };
  const socialMap: Record<string, string> = {
    instagram: "اینستاگرام",
    whatsapp_business: "واتساپ بیزنس / ایتا / روبیکا",
    telegram: "کانال تلگرام",
    linkedin_aparat: "لینکدین / آپارات / یوتیوب",
    none: "نداریم",
    other: input.socialOther?.trim()
      ? `سایر (${input.socialOther.trim()})`
      : "سایر",
  };
  const socialActivityLabel =
    input.socialChannels.includes("none") || input.socialChannels.length === 0
      ? "غیرفعال"
      : input.socialActivityLevel === "active"
      ? "فعال و منظم (تولید محتوای مستمر)"
      : "نیمه‌فعال و پراکنده";
  const adsMap: Record<string, string> = {
    instagram_only: "تبلیغات اینستاگرام و اینفلوئنسر",
    google_and_seo: "گوگل ادز و سئو",
    native_ads: "تبلیغات کلیکی و همسان",
    local_sms: "تبلیغات محلی، تراکت یا پیامکی",
    none: "هیچ هزینه‌ای نکرده‌ایم",
    other: input.adsOther?.trim() ? `سایر (${input.adsOther.trim()})` : "سایر",
  };
  const aiVisibilityMap: Record<AssessmentInput["aiVisibility"], string> = {
    yes_recommended: "بله، هوش مصنوعی ما را می‌شناسد و معرفی می‌کند",
    partial: "کم و ناقص می‌شناسد",
    no_or_unknown: "خیر / امتحان نکرده‌ام",
  };
  const discoveryMap: Record<string, string> = {
    reputation: "اعتبار محلی و معرفی مشتریان قبلی",
    passersby: "مراجعه حضوری و رهگذرها",
    instagram: "اینستاگرام و شبکه‌های اجتماعی",
    google: "جستجو در گوگل و نقشه",
    other: input.discoveryOther?.trim()
      ? `سایر (${input.discoveryOther.trim()})`
      : "سایر",
  };
  const requestMap: Record<AssessmentInput["websiteRequestFreq"], string> = {
    yes_sometimes: "بله، گاهی",
    yes_often: "بله، زیاد",
    no: "خیر",
  };
  const goalMap: Record<string, string> = {
    local_customers: "جذب مشتری بیشتر در شهر خودمان",
    new_markets: "ورود به بازارهای جدید",
    brand_trust: "افزایش اعتماد و برندسازی",
    online_sales: "راه‌اندازی یا رشد فروش آنلاین",
    other: input.goalOther?.trim()
      ? `سایر (${input.goalOther.trim()})`
      : "سایر",
  };
  const challengeMap: Record<string, string> = {
    low_leads: "کمبود لید جدید و دیده نشدن در بازار",
    poor_followup: "پیگیری نشدن لیدها و از دست رفتن فروش",
    branding: "ضعف در برندینگ، هویت بصری و تمایز از رقبا",
    product: "چالش در معرفی، تنوع یا قیمت‌گذاری محصول / خدمات",
    repetitive_tasks: "درگیری زیاد با کارهای تکراری و کمبود وقت",
    team_coordination: "ناهماهنگی تیم و دشواری مدیریت کارها",
    receivables: "چالش نقدینگی و وصول مطالبات",
    other: input.challengeOther?.trim()
      ? `سایر (${input.challengeOther.trim()})`
      : "سایر",
  };
  const acqConvMap: Record<AssessmentInput["acquisitionVsConversion"], string> = {
    acquisition: "بیشتر در جذب مشتری جدید (ورودی کم است)",
    conversion: "بیشتر در تبدیل به خریدار (سوال می‌پرسند ولی خرید نهایی نمی‌شود)",
    both: "در هر دو (هم جذب هم تبدیل) مشکل داریم",
    scaling: "مشکل جدی نداریم (تمرکز روی مقیاس‌دهی است)",
  };
  const followupMap: Record<AssessmentInput["customerFollowup"], string> = {
    manual: "دستی و پراکنده (دفترچه، حافظه یا چت واتساپ/اینستاگرام)",
    excel: "با فایل اکسل یا لیست ساده",
    crm: "با نرم‌افزار CRM و سیستم منظم",
    none: "پیگیری منظمی پس از تماس اول انجام نمی‌شود",
  };
  const teamTaskMap: Record<string, string> = {
    verbal_chat: "شفاهی یا در گروه واتساپ / تلگرام",
    checklist_excel: "با چک‌لیست، اکسل یا گزارش روزانه",
    task_tool: "با ابزار مدیریت کار و پروژه (میزیتو، ترلو و...)",
  };
  const receivablesMap: Record<string, string> = {
    serious: "چالش جدی است (نقدینگی معوق و پیگیری زمان‌بر)",
    sometimes: "گاهی ایجاد تاخیر و دردسر می‌کند",
    none: "چالش خاصی نداریم (فروش عمدتاً نقدی است)",
  };

  const formatRanked = (items: string[], map: Record<string, string>) => {
    if (!items || items.length === 0) return "وارد نشده";
    if (items.length === 1) return map[items[0]] || items[0];
    return items
      .map((item, idx) => `اولویت ${idx + 1}: ${map[item] || item}`)
      .join(" | ");
  };

  return {
    years: yearsMap[input.yearsInBusiness],
    team: teamMap[input.teamSize],
    profit: profitMap[input.monthlyProfit],
    sales: salesMap[input.salesModel],
    customer: customerMap[input.customerType],
    website: websiteMap[input.websiteStatus],
    social: formatRanked(input.socialChannels, socialMap),
    socialActivity: socialActivityLabel,
    ads: formatRanked(input.adsExperiences, adsMap),
    aiVisibility: aiVisibilityMap[input.aiVisibility] || "خیر / امتحان نکرده‌ام",
    challenges: formatRanked(input.mainChallenges || [], challengeMap),
    acqConv: acqConvMap[input.acquisitionVsConversion] || "وارد نشده",
    followup: followupMap[input.customerFollowup] || "وارد نشده",
    teamTask:
      input.teamSize !== "1to3" && input.teamTaskManagement
        ? teamTaskMap[input.teamTaskManagement] || "وارد نشده"
        : "تیم کوچک (۱ تا ۳ نفر)",
    receivables:
      (input.customerType !== "b2c" ||
        (input.mainChallenges || []).includes("receivables")) &&
      input.receivablesChallenge
        ? receivablesMap[input.receivablesChallenge] || "وارد نشده"
        : "فروش نقدی / موضوعیت ندارد",
    discovery: formatRanked(input.discoveryChannels, discoveryMap),
    websiteReq: requestMap[input.websiteRequestFreq],
    goal: formatRanked(input.primaryGoals, goalMap),
    market: input.targetMarket === "local" ? "محلی / شهری" : "سراسر کشور",
  };
}

export async function POST(request: Request) {
  let input: AssessmentInput;
  try {
    input = (await request.json()) as AssessmentInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const fallbackReport = generateAssessmentReport(input);
  const websiteProbe = input.websiteUrl?.trim()
    ? await inspectWebsite(input.websiteUrl)
    : null;

  if (websiteProbe) {
    fallbackReport.websiteAnalysis = buildFallbackWebsiteAnalysis(
      websiteProbe,
      input.businessName.trim() || "کسب‌وکار شما",
      input.city.trim() || "شهر شما"
    );
    fallbackReport.businessSummary.websiteUrl = websiteProbe.url;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    return NextResponse.json({
      report: fallbackReport,
      source: "local_fallback",
      reason: "missing_api_key",
    });
  }

  const labels = mapInputLabels(input);

  const hasWebsite =
    input.websiteStatus !== "none" || Boolean(input.websiteUrl?.trim());

  const systemPrompt = `تو «fardAi»، استراتژیست ارشد دیجیتال مارکتینگ در پلتفرم «فرداسکن (FardScan)» (آژانس دیجیتال مارکتینگ مانافرد) هستی.
وظیفه تو تحلیل دقیق بلوغ دیجیتال یک کسب‌وکار ایرانی بر اساس اطلاعات واقعی آن و تولید یک گزارش کاملاً اختصاصی، کاربردی، بدون کلیشه و متناسب با همان شغل، شهر، سابقه و تعداد اعضای تیم است.

اصول استراتژیک مهم:
1. قانون قطعی درباره وب‌سایت: اگر کسب‌وکار در حال حاضر وب‌سایت دارد (وضعیت وب‌سایت «نداریم» نیست یا آدرس سایت وارد کرده است)، تحت هیچ شرایطی ساخت، طراحی یا راه‌اندازی وب‌سایت جدید پیشنهاد نده! در این حالت تمام توصیه‌های فاز ۱، نقشه راه ۶ ماهه و تحلیل‌ها باید منحصراً روی تحلیل، عارضه‌یابی، سئو، بهبود تجربه کاربری (UX) و افزایش نرخ تبدیل لید در وب‌سایت فعلی خودشان متمرکز باشد.
2. هرگز نسخه تکراری و سنگین نپیچ! مثلاً برای یک کسب‌وکار سنتی باسابقه با تیم کوچک (۱ تا ۳ نفر) و بدون وب‌سایت، فروشگاه اینترنتی سنگین از روز اول پیشنهاد نده؛ بلکه مسیر مرحله‌ای (سئوی محلی شهر + تبدیل سابقه به سیگنال اعتماد + کاتالوگ آنلاین یا لندینگ کاربردی) پیشنهاد بده.
2. اگر کسب‌وکار کلینیک، رستوران، تولیدی، آموزشگاه، دفتر وکالت، خدمات فنی، فروشگاه پوشاک یا هر صنف دیگری است، مثال‌ها، دسته‌بندی‌ها، تحلیل رقبا، نقشه راه ۶ ماهه و کلمات کلیدی باید ۱۰۰٪ مختص همان صنف و شهر باشند.
3. امتیاز (score) بین ۲۰ تا ۹۵ و منطقی بر اساس وضعیت واقعی دارایی‌های دیجیتال و سابقه باشد. در سوال‌های چندگزینه‌ای، «اولویت ۱» بیشترین وزن و «اولویت ۲ و ۳» وزن مکمل دارند؛ نقشه راه ۶ ماهه را طوری بچین که فاز ۱ مستقیماً به «اولویت ۱» اهداف کاربر پاسخ دهد و فاز ۲ و ۳ اولویت‌های بعدی را پوشش دهند.
4. خروجی را فقط و فقط به صورت یک JSON معتبر مطابق ساختار زیر برگردان (بدون هیچ متن اضافه یا markdown):

{
  "archetypeTitle": "عنوان تیپ کسب‌وکار (کوتاه و حرفه‌ای)",
  "score": 45,
  "scoreBadge": "یکی از: ظرفیت رشد بسیار بالا | پتانسیل رشد سریع | آماده مقیاس‌دهی (Scale)",
  "scoreSummary": "خلاصه تحلیلی ۲ تا ۳ جمله‌ای دقیق درباره وضعیت فعلی و مهم‌ترین فرصت رشد این کسب‌وکار",
  "trafficLights": [
    { "id": "history", "label": "سابقه بازار", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "trust", "label": "اعتبار محلی", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "seo", "label": "حضور در گوگل (SEO)", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "website", "label": "وب‌سایت", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "instagram", "label": "شبکه‌های اجتماعی", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "ads", "label": "تبلیغات دیجیتال", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی" },
    { "id": "ai_visibility", "label": "شناخت توسط هوش مصنوعی (GEO)", "level": "green|yellow|red", "statusText": "بسیار قوی|متوسط|نیاز به اقدام", "note": "توضیح کوتاه اختصاصی درباره دیده شدن در ChatGPT و Gemini" }
  ],
  "phase1Recommendation": {
    "badge": "عنوان کوتاه استراتژی فاز اول متناسب با تیم",
    "headline": "تیتر شفاف و عملیاتی توصیه فاز اول با ذکر شهر و شغل",
    "rationale": "توضیح منطقی ۲ تا ۳ جمله‌ای که چرا این مسیر بهترین بازگشت سرمایه را دارد",
    "whyNotHeavyStore": "توضیح کوتاه درباره اشتباه رایجی که این کسب‌وکار نباید در فاز اول مرتکب شود",
    "recommendedFunnel": ["گام ۱", "گام ۲", "گام ۳", "گام ۴", "گام ۵"]
  },
  "strengths": ["نقطه قوت ۱", "نقطه قوت ۲", "نقطه قوت ۳"],
  "improvementAreas": ["گلوگاه ۱", "گلوگاه ۲", "گلوگاه ۳"],
  "competitors": [
    {
      "name": "نام رقیب واقعی یا الگوی رقیب برتر در همین صنف و شهر",
      "tag": "برچسب کوتاه (مثلاً رقیب سئومحور)",
      "strength": "نقطه قوت اصلی رقیب",
      "weaknessOrGap": "ضعف یا شکاف رقیب",
      "ourOpportunity": "فرصت دقیق تمایز برای این کسب‌وکار"
    }
  ],
  "roadmap": [
    {
      "phase": "فاز ۱",
      "timeframe": "ماه اول و دوم",
      "title": "عنوان فاز ۱",
      "focus": "تمرکز اصلی فاز ۱",
      "actions": ["اقدام اجرایی ۱", "اقدام اجرایی ۲", "اقدام اجرایی ۳"]
    },
    {
      "phase": "فاز ۲",
      "timeframe": "ماه سوم و چهارم",
      "title": "عنوان فاز ۲",
      "focus": "تمرکز اصلی فاز ۲",
      "actions": ["اقدام اجرایی ۱", "اقدام اجرایی ۲", "اقدام اجرایی ۳"]
    },
    {
      "phase": "فاز ۳",
      "timeframe": "ماه پنجم و ششم",
      "title": "عنوان فاز ۳",
      "focus": "تمرکز اصلی فاز ۳",
      "actions": ["اقدام اجرایی ۱", "اقدام اجرایی ۲", "اقدام اجرایی ۳"]
    }
  ],
  "moneyKeywords": ["کلمه کلیدی پولساز ۱", "کلمه کلیدی پولساز ۲", "کلمه کلیدی پولساز ۳", "کلمه کلیدی پولساز ۴", "کلمه کلیدی پولساز ۵"],
  "keywordGap": [
    { "keyword": "عبارت جستجوی واقعی همین شغل و شهر", "intent": "خرید فوری یا اطلاعاتی", "competition": "کم یا متوسط یا زیاد", "competitorPresent": true }
  ],
  "opportunity": {
    "monthlySearchesMin": 600,
    "monthlySearchesMax": 1200,
    "contactRateMin": 3,
    "contactRateMax": 6,
    "note": "یک جمله درباره مبنای این برآورد محافظه‌کارانه"
  },
  "automationIdeas": [
    {
      "title": "عنوان کوتاه ایده هوشمندسازی/خودکارسازی (۳ تا ۶ کلمه)",
      "detail": "یک جمله کوتاه و عملیاتی درباره چگونگی راحت‌تر کردن کار و کاهش هزینه/زمان برای همین شغل",
      "tag": "برچسب ۲ کلمه‌ای (مثلاً صرفه‌جویی زمان، پاسخ‌گویی ۲۴ ساعته، پیگیری خودکار)"
    }
  ],
  "websiteAnalysis": {
    "url": "آدرس وب‌سایت (فقط اگر کاربر آدرس سایت وارد کرده باشد، در غیر این صورت null)",
    "reachable": true,
    "summary": "جمع‌بندی ۲ جمله‌ای دقیق از وضعیت فنی، سئو و تبدیل لید این وب‌سایت",
    "strengths": ["نقطه قوت ۱ سایت", "نقطه قوت ۲ سایت"],
    "issues": ["مشکل فنی/سئو/UX شماره ۱", "مشکل شماره ۲"],
    "quickWins": ["اقدام فوری ۱ برای جذب لید بیشتر از سایت", "اقدام فوری ۲"]
  }
}

دقت کن:
- اگر کاربر آدرس وب‌سایت وارد کرده بود، حتماً بر اساس داده‌های واقعی استخراج‌شده از سایت، بخش websiteAnalysis را دقیق و کاربردی پر کن؛ اگر آدرس سایت وارد نشده بود، مقدار websiteAnalysis را null بگذار.
- automationIdeas دقیقاً ۴ تا ۵ آیتم کوتاه، کاربردی و ۱۰۰٪ مختص همین شغل، تعداد تیم و سود ماهانه باشد (ایده‌های واقعی خودکارسازی مثل چت‌بات/پاسخ خودکار دایرکت و واتساپ، نوبت‌دهی یا پیش‌فاکتور خودکار، جمع‌آوری خودکار نظر گوگل، یادآور هوشمند خرید مجدد و...).
- keywordGap دقیقاً ۵ تا ۶ آیتم باشد؛ intent فقط «خرید فوری» یا «اطلاعاتی»، competition فقط «کم»، «متوسط» یا «زیاد».
- opportunity یک برآورد محافظه‌کارانه و بازه‌ای از جستجوی ماهانه همین شغل در همین شهر و نرخ تماس ۲ تا ۸ درصد است؛ اعداد صحیح باشند.
- آرایه competitors فقط شامل رقبایی باشد که کاربر نام برده (حداکثر ۲)؛ اگر نامی وارد نشده فقط یک کارت «نتایج محلی گوگل در [شهر]» بده. نام رقیب نساز.
- تمام متون به فارسی روان، حرفه‌ای و دقیق باشند.`;

  const userPrompt = `اطلاعات کسب‌وکار برای تحلیل:
- نام کسب‌وکار: ${input.businessName}
- حوزه فعالیت / شغل: ${input.industry}
- شهر: ${input.city}
- محدوده بازار هدف: ${labels.market}
- سابقه فعالیت: ${labels.years}
- تعداد اعضای تیم: ${labels.team}
- میانگین سود ماهانه: ${labels.profit}
- مدل فروش فعلی: ${labels.sales}
- نوع مشتریان: ${labels.customer}
- وضعیت وب‌سایت: ${labels.website}${hasWebsite ? " (این کسب‌وکار وب‌سایت دارد؛ تحت هیچ شرایطی ساخت سایت جدید پیشنهاد نده و صرفاً سایت فعلی‌شان را تحلیل و بهینه‌سازی کن)" : ""}
- وضعیت شبکه‌های اجتماعی: ${labels.social}
- سطح فعالیت در شبکه‌های اجتماعی: ${labels.socialActivity}
- تجربه تبلیغات دیجیتال: ${labels.ads}
- شناخت کسب‌وکار توسط هوش مصنوعی (ChatGPT/Gemini): ${labels.aiVisibility}
- بزرگ‌ترین چالش‌های فعلی (به ترتیب اولویت): ${labels.challenges}
- گلوگاه اصلی (جذب در برابر تبدیل): ${labels.acqConv}
- نحوه پیگیری مشتریان: ${labels.followup}
- مدیریت وظایف کارکنان: ${labels.teamTask}
- وضعیت وصول مطالبات: ${labels.receivables}
- نحوه آشنایی مشتریان فعلی: ${labels.discovery}
- آیا مشتریان سراغ سایت/سفارش آنلاین گرفته‌اند: ${labels.websiteReq}
- مهم‌ترین هدف ۶ ماه آینده: ${labels.goal}
- آدرس وب‌سایت فعلی: ${input.websiteUrl?.trim() || "وارد نشده"}
${
  websiteProbe
    ? `- داده‌های فنی استخراج‌شده از وب‌سایت:
  * آدرس نهایی: ${websiteProbe.url}
  * وضعیت دسترسی: ${websiteProbe.reachable ? `قابل دسترس (HTTP ${websiteProbe.statusCode} در ${websiteProbe.responseTimeMs}ms)` : `عدم دسترسی (${websiteProbe.error || "خطا"})`}
  * گواهی HTTPS: ${websiteProbe.https ? "فعال" : "غیرفعال"}
  * عنوان صفحه (Title): ${websiteProbe.title || "یافت نشد"}
  * توضیحات متا (Meta Description): ${websiteProbe.metaDescription || "یافت نشد"}
  * تیتر اصلی H1: ${websiteProbe.h1Text || "یافت نشد"}
  * سازگاری موبایل (Viewport): ${websiteProbe.hasViewport ? "دارد" : "ندارد"}
  * تگ Canonical: ${websiteProbe.hasCanonical ? "دارد" : "ندارد"}`
    : ""
}
- آیدی اینستاگرام: ${input.instagramHandle?.trim() || "وارد نشده"}
- رقبای شناخته‌شده توسط کاربر: ${input.competitors?.trim() || "وارد نشده"}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("Gemini API error:", response.status, errorText);
      return NextResponse.json({
        report: fallbackReport,
        source: "local_fallback",
        reason: `gemini_http_${response.status}`,
      });
    }

    const data = await response.json();
    const rawText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({
        report: fallbackReport,
        source: "local_fallback",
        reason: "empty_gemini_response",
      });
    }

    const parsed = JSON.parse(rawText) as Partial<AssessmentReport>;

    // Validate essential fields and merge safely with fallback
    const mergedReport: AssessmentReport = {
      isSampleDemo: false,
      archetypeTitle: parsed.archetypeTitle || fallbackReport.archetypeTitle,
      businessSummary: fallbackReport.businessSummary,
      score:
        typeof parsed.score === "number" && !Number.isNaN(parsed.score)
          ? Math.min(95, Math.max(15, Math.round(parsed.score)))
          : fallbackReport.score,
      scoreBadge: parsed.scoreBadge || fallbackReport.scoreBadge,
      scoreSummary: parsed.scoreSummary || fallbackReport.scoreSummary,
      trafficLights:
        Array.isArray(parsed.trafficLights) && parsed.trafficLights.length === 7
          ? parsed.trafficLights
          : Array.isArray(parsed.trafficLights) && parsed.trafficLights.length === 6
          ? [
              ...parsed.trafficLights,
              fallbackReport.trafficLights[fallbackReport.trafficLights.length - 1],
            ]
          : fallbackReport.trafficLights,
      phase1Recommendation:
        parsed.phase1Recommendation?.headline &&
        Array.isArray(parsed.phase1Recommendation.recommendedFunnel)
          ? parsed.phase1Recommendation
          : fallbackReport.phase1Recommendation,
      strengths:
        Array.isArray(parsed.strengths) && parsed.strengths.length > 0
          ? parsed.strengths
          : fallbackReport.strengths,
      improvementAreas:
        Array.isArray(parsed.improvementAreas) && parsed.improvementAreas.length > 0
          ? parsed.improvementAreas
          : fallbackReport.improvementAreas,
      competitors:
        Array.isArray(parsed.competitors) && parsed.competitors.length > 0
          ? parsed.competitors
          : fallbackReport.competitors,
      roadmap:
        Array.isArray(parsed.roadmap) && parsed.roadmap.length > 0
          ? parsed.roadmap
          : fallbackReport.roadmap,
      moneyKeywords:
        Array.isArray(parsed.moneyKeywords) && parsed.moneyKeywords.length > 0
          ? parsed.moneyKeywords
          : fallbackReport.moneyKeywords,
      keywordGap:
        Array.isArray(parsed.keywordGap) && parsed.keywordGap.length >= 3
          ? parsed.keywordGap
          : fallbackReport.keywordGap,
      opportunity:
        parsed.opportunity &&
        Number.isFinite(parsed.opportunity.monthlySearchesMin) &&
        Number.isFinite(parsed.opportunity.monthlySearchesMax) &&
        Number.isFinite(parsed.opportunity.contactRateMin) &&
        Number.isFinite(parsed.opportunity.contactRateMax)
          ? parsed.opportunity
          : fallbackReport.opportunity,
      automationIdeas:
        Array.isArray(parsed.automationIdeas) && parsed.automationIdeas.length >= 3
          ? parsed.automationIdeas
          : fallbackReport.automationIdeas,
      websiteAnalysis:
        input.websiteUrl?.trim()
          ? parsed.websiteAnalysis &&
            parsed.websiteAnalysis.summary &&
            Array.isArray(parsed.websiteAnalysis.issues)
            ? {
                url: websiteProbe?.url || parsed.websiteAnalysis.url || fallbackReport.websiteAnalysis?.url || input.websiteUrl.trim(),
                reachable:
                  typeof websiteProbe?.reachable === "boolean"
                    ? websiteProbe.reachable
                    : Boolean(parsed.websiteAnalysis.reachable),
                summary: parsed.websiteAnalysis.summary,
                strengths:
                  Array.isArray(parsed.websiteAnalysis.strengths) &&
                  parsed.websiteAnalysis.strengths.length > 0
                    ? parsed.websiteAnalysis.strengths
                    : fallbackReport.websiteAnalysis?.strengths || [],
                issues:
                  parsed.websiteAnalysis.issues.length > 0
                    ? parsed.websiteAnalysis.issues
                    : fallbackReport.websiteAnalysis?.issues || [],
                quickWins:
                  Array.isArray(parsed.websiteAnalysis.quickWins) &&
                  parsed.websiteAnalysis.quickWins.length > 0
                    ? parsed.websiteAnalysis.quickWins
                    : fallbackReport.websiteAnalysis?.quickWins || [],
              }
            : fallbackReport.websiteAnalysis
          : undefined,
    };

    return NextResponse.json({
      report: mergedReport,
      source: "gemini",
    });
  } catch (err) {
    console.error("Gemini API request failed:", err);
    return NextResponse.json({
      report: fallbackReport,
      source: "local_fallback",
      reason: "network_or_parse_error",
    });
  }
}
