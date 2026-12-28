"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Globe,
  Sparkles,
  Target,
  UserPlus,
  Wand2,
} from "lucide-react";
import {
  AdsExperience,
  AssessmentInput,
  DiscoveryChannel,
  MainChallenge,
  PrimaryGoal,
  SocialChannel,
} from "@/types/assessment";
import { DEMO_PLASCO_INPUT } from "@/lib/assessment-engine";
import RankedMultiSelect, { RankedOption } from "./RankedMultiSelect";

interface AssessmentWizardProps {
  initialData: AssessmentInput;
  onComplete: (data: AssessmentInput) => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 1, title: "هویت و بلوغ کسب‌وکار", icon: Building2 },
  { id: 2, title: "دارایی‌های دیجیتال فعلی", icon: Globe },
  { id: 3, title: "شناخت مشکلات و چالش‌ها", icon: AlertCircle },
  { id: 4, title: "رفتار مشتری و اهداف", icon: Target },
  { id: 5, title: "اطلاعات تکمیلی (اختیاری)", icon: UserPlus },
];

const SOCIAL_OPTIONS: RankedOption<SocialChannel>[] = [
  {
    value: "instagram",
    title: "اینستاگرام",
    desc: "معرفی محصول/خدمات، استوری و تعامل با مخاطب",
  },
  {
    value: "whatsapp_business",
    title: "واتساپ بیزنس / ایتا / روبیکا",
    desc: "ارتباط و فروش از طریق پیام‌رسان‌ها",
  },
  {
    value: "telegram",
    title: "کانال تلگرام",
    desc: "معرفی محصولات و ارتباط در تلگرام",
  },
  {
    value: "linkedin_aparat",
    title: "لینکدین / آپارات / یوتیوب",
    desc: "حضور ویدیویی یا شبکه‌های تخصصی",
  },
  {
    value: "none",
    title: "نداریم",
    desc: "در شبکه‌های اجتماعی فعالیتی نداریم",
  },
  {
    value: "other",
    title: "سایر",
    desc: "شبکه اجتماعی یا پلتفرم دیگر",
  },
];

const ADS_OPTIONS: RankedOption<AdsExperience>[] = [
  {
    value: "instagram_only",
    title: "تبلیغات اینستاگرام و اینفلوئنسر",
    desc: "تجربه تبلیغ در پیج‌ها و استوری‌ها",
  },
  {
    value: "google_and_seo",
    title: "گوگل ادز و سئو",
    desc: "تبلیغ در جستجوی گوگل یا سرمایه‌گذاری روی سئو",
  },
  {
    value: "native_ads",
    title: "تبلیغات کلیکی و همسان",
    desc: "پلتفرم‌هایی مانند یکتانت، صباویژن و...",
  },
  {
    value: "local_sms",
    title: "تبلیغات محلی، تراکت یا پیامکی",
    desc: "ارسال پیامک منطقه‌ای یا تبلیغات محیطی",
  },
  {
    value: "none",
    title: "هیچ هزینه‌ای نکرده‌ایم",
    desc: "تاکنون تبلیغات آنلاین انجام نداده‌ایم",
  },
  {
    value: "other",
    title: "سایر",
    desc: "روش تبلیغاتی دیگر",
  },
];

const CHALLENGE_OPTIONS: RankedOption<MainChallenge>[] = [
  {
    value: "low_leads",
    title: "کمبود لید جدید و دیده نشدن در بازار",
  },
  {
    value: "poor_followup",
    title: "پیگیری نشدن لیدها و از دست رفتن فروش",
  },
  {
    value: "branding",
    title: "ضعف در برندینگ، هویت بصری و تمایز از رقبا",
  },
  {
    value: "product",
    title: "چالش در معرفی، تنوع یا قیمت‌گذاری محصول / خدمات",
  },
  {
    value: "repetitive_tasks",
    title: "درگیری زیاد با کارهای تکراری و کمبود وقت",
  },
  {
    value: "team_coordination",
    title: "ناهماهنگی تیم و دشواری مدیریت کارها",
  },
  {
    value: "receivables",
    title: "چالش نقدینگی و وصول مطالبات",
  },
  {
    value: "other",
    title: "سایر",
  },
];

const DISCOVERY_OPTIONS: RankedOption<DiscoveryChannel>[] = [
  {
    value: "reputation",
    title: "اعتبار محلی و معرفی افراد قبلی",
  },
  {
    value: "passersby",
    title: "مراجعه حضوری و رهگذرها",
  },
  {
    value: "instagram",
    title: "اینستاگرام و شبکه‌های اجتماعی",
  },
  {
    value: "google",
    title: "جستجو در گوگل و نقشه",
  },
  {
    value: "other",
    title: "سایر",
  },
];

const GOAL_OPTIONS: RankedOption<PrimaryGoal>[] = [
  {
    value: "local_customers",
    title: "جذب لید بیشتر در شهر خودمان",
  },
  {
    value: "new_markets",
    title: "ورود به بازارهای جدید",
  },
  {
    value: "brand_trust",
    title: "افزایش اعتماد و برندسازی",
  },
  {
    value: "online_sales",
    title: "راه‌اندازی یا رشد فروش آنلاین",
  },
  {
    value: "other",
    title: "سایر",
  },
];

export default function AssessmentWizard({
  initialData,
  onComplete,
  onCancel,
}: AssessmentWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<AssessmentInput>(initialData);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const updateField = <K extends keyof AssessmentInput>(
    key: K,
    value: AssessmentInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleFillDemo = () => {
    setForm(DEMO_PLASCO_INPUT);
    setErrorMsg("");
  };

  const handleNext = () => {
    if (step === 1) {
      if (!form.businessName.trim() || !form.industry.trim() || !form.city.trim()) {
        setErrorMsg("لطفاً نام کسب‌وکار، حوزه فعالیت و شهر را وارد کنید.");
        return;
      }
    }
    if (step === 2) {
      if (form.socialChannels.length === 0 || form.adsExperiences.length === 0) {
        setErrorMsg("لطفاً برای هر سوال حداقل یک گزینه را انتخاب کنید.");
        return;
      }
    }
    if (step === 3) {
      if (form.mainChallenges.length === 0) {
        setErrorMsg("لطفاً حداقل یک چالش اصلی کسب‌وکار خود را انتخاب کنید.");
        return;
      }
    }
    if (step === 4) {
      if (form.discoveryChannels.length === 0 || form.primaryGoals.length === 0) {
        setErrorMsg("لطفاً برای هر سوال حداقل یک اولویت را انتخاب کنید.");
        return;
      }
    }
    if (step < 5) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      onComplete(form);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      setErrorMsg("");
    } else {
      onCancel();
    }
  };

  const showTeamTaskQuestion = form.teamSize !== "1to3";
  const showReceivablesQuestion =
    form.customerType !== "b2c" || form.mainChallenges.includes("receivables");

  const progressPercent = (step / 5) * 100;

  return (
    <main className="flex-1 bg-[#EBEBEB] py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Top Bar with subtle Demo Fill Button */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#E50062]">
              مرحله {step} از ۵
            </span>
            <h1 className="mt-0.5 text-xl font-bold text-[#0E1629] sm:text-2xl">
              {STEPS[step - 1].title}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleFillDemo}
            title="پر کردن سریع فرم با اطلاعات نمونه فروشگاه پلاسکو"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F0FF] px-3.5 py-2 text-xs font-bold text-[#114DD4] shadow-xs transition-all hover:bg-[#114DD4] hover:text-white cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>پر کردن دمو (کیس پلاسکو)</span>
          </button>
        </div>

        {/* Progress Bar & Step Indicators */}
        <div className="mb-8">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#E50062] to-[#114DD4] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isCompleted = step > s.id;
              const isCurrent = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  className={`flex items-center gap-2 rounded-xl p-2 text-right transition-all ${
                    isCurrent
                      ? "bg-white shadow-sm ring-2 ring-[#114DD4]"
                      : isCompleted
                      ? "bg-white/90 text-[#008A52] shadow-xs cursor-pointer"
                      : "bg-white/50 text-[#757575] cursor-default"
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      isCurrent
                        ? "bg-[#114DD4] text-white"
                        : isCompleted
                        ? "bg-[#00A862] text-white"
                        : "bg-[#EBEBEB] text-[#757575]"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-3.5 w-3.5" />}
                  </div>
                  <span className="hidden text-[11px] font-bold sm:block truncate">
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="animate-fade-in rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-8">
          {errorMsg && (
            <div className="mb-6 rounded-xl bg-[#E50062]/10 px-4 py-3 text-sm font-bold text-[#A00045]">
              {errorMsg}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    نام کسب‌وکار <span className="text-[#E50062]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => updateField("businessName", e.target.value)}
                    placeholder="مثلاً: فروشگاه پلاسکو، کلینیک مهر..."
                    className="manafard-input w-full px-4 py-3 text-[15px] text-black placeholder:text-[#7A7A7A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    حوزه فعالیت / صنف <span className="text-[#E50062]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.industry}
                    onChange={(e) => updateField("industry", e.target.value)}
                    placeholder="مثلاً: لوازم پلاستیکی و آشپزخانه، کلینیک زیبایی..."
                    className="manafard-input w-full px-4 py-3 text-[15px] text-black placeholder:text-[#7A7A7A]"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    شهر محل فعالیت <span className="text-[#E50062]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="مثلاً: شیراز، تهران، اصفهان..."
                    className="manafard-input w-full px-4 py-3 text-[15px] text-black placeholder:text-[#7A7A7A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    محدوده بازار هدف
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { value: "local", label: "محلی / شهری" },
                      { value: "nationwide", label: "سراسر کشور" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField("targetMarket", opt.value as AssessmentInput["targetMarket"])
                        }
                        className={`rounded-xl px-3 py-3 text-xs font-bold transition-all cursor-pointer ${
                          form.targetMarket === opt.value
                            ? "bg-[#114DD4] text-white shadow-[0_4px_12px_rgba(17,77,212,0.25)]"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#E0F0FF]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    سابقه فعالیت کسب‌وکار
                  </label>
                  <select
                    value={form.yearsInBusiness}
                    onChange={(e) =>
                      updateField(
                        "yearsInBusiness",
                        e.target.value as AssessmentInput["yearsInBusiness"]
                      )
                    }
                    className="manafard-input w-full px-4 py-3 text-[15px] text-black"
                  >
                    <option value="under1">زیر ۱ سال</option>
                    <option value="1to5">۱ تا ۵ سال</option>
                    <option value="5to15">۵ تا ۱۵ سال</option>
                    <option value="above15">بالای ۱۵ سال</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    تعداد اعضای تیم
                  </label>
                  <select
                    value={form.teamSize}
                    onChange={(e) =>
                      updateField("teamSize", e.target.value as AssessmentInput["teamSize"])
                    }
                    className="manafard-input w-full px-4 py-3 text-[15px] text-black"
                  >
                    <option value="1to3">۱ تا ۳ نفر</option>
                    <option value="4to10">۴ تا ۱۰ نفر</option>
                    <option value="above10">بالای ۱۰ نفر</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-[13px] font-bold text-[#0E1629]">
                    میانگین سود ماهانه کسب‌وکار (تومان)
                  </label>
                  <span className="text-[11px] font-medium text-[#757575]">
                    تقریبی — برای تطبیق نقشه راه با بودجه واقعی شما
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { value: "under200", label: "زیر ۲۰۰ میلیون" },
                    { value: "200to500", label: "۲۰۰ تا ۵۰۰ میلیون" },
                    { value: "500to1b", label: "۵۰۰ میلیون تا ۱ میلیارد" },
                    { value: "above1b", label: "بالای ۱ میلیارد" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField(
                          "monthlyProfit",
                          opt.value as AssessmentInput["monthlyProfit"]
                        )
                      }
                      className={`rounded-xl px-3 py-3 text-xs font-bold transition-all cursor-pointer ${
                        form.monthlyProfit === opt.value
                          ? "bg-[#114DD4] text-white shadow-[0_4px_12px_rgba(17,77,212,0.25)]"
                          : "bg-[#F5F5F5] text-[#292929] hover:bg-[#E0F0FF]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    مدل فروش فعلی
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "in_person", label: "فقط حضوری" },
                      { value: "online", label: "فقط آنلاین" },
                      { value: "hybrid", label: "ترکیبی" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField("salesModel", opt.value as AssessmentInput["salesModel"])
                        }
                        className={`rounded-xl px-2 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          form.salesModel === opt.value
                            ? "bg-[#114DD4] text-white shadow-[0_4px_12px_rgba(17,77,212,0.25)]"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#E0F0FF]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                    نوع لیدها
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "b2c", label: "مصرف‌کننده (B2C)" },
                      { value: "b2b", label: "شرکتی (B2B)" },
                      { value: "both", label: "هر دو" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField("customerType", opt.value as AssessmentInput["customerType"])
                        }
                        className={`rounded-xl px-2 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          form.customerType === opt.value
                            ? "bg-[#114DD4] text-white shadow-[0_4px_12px_rgba(17,77,212,0.25)]"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#E0F0FF]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                  ۱. وضعیت فعلی وب‌سایت شما چیست؟
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      value: "none",
                      title: "نداریم",
                      desc: "هنوز وب‌سایتی راه‌اندازی نکرده‌ایم",
                    },
                    {
                      value: "old_no_traffic",
                      title: "داریم ولی قدیمی و بدون ورودی",
                      desc: "سایت هست اما لید از آن نمی‌آید",
                    },
                    {
                      value: "active_pro",
                      title: "فعال و حرفه‌ای",
                      desc: "سایت به‌روز است و سفارش/ورودی دارد",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField("websiteStatus", opt.value as AssessmentInput["websiteStatus"])
                      }
                      className={`flex flex-col items-start rounded-2xl p-4 text-right transition-all cursor-pointer ${
                        form.websiteStatus === opt.value
                          ? "bg-[#E0F0FF]/70 ring-2 ring-[#114DD4]"
                          : "bg-[#F5F5F5] hover:bg-[#EBEBEB]/80"
                      }`}
                    >
                      <span className="text-sm font-bold text-[#0E1629]">{opt.title}</span>
                      <span className="mt-1 text-xs leading-5 text-[#757575]">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <RankedMultiSelect
                  label="۲. در کدام شبکه‌های اجتماعی فعال هستید؟"
                  options={SOCIAL_OPTIONS}
                  selected={form.socialChannels}
                  onChange={(next) => updateField("socialChannels", next)}
                  maxSelections={3}
                  exclusiveValue="none"
                  otherValue="other"
                  otherText={form.socialOther || ""}
                  onOtherTextChange={(txt) => updateField("socialOther", txt)}
                  otherPlaceholder="نام شبکه اجتماعی یا پلتفرم دیگر را بنویسید..."
                  columns={3}
                />

                {form.socialChannels.length > 0 &&
                  !form.socialChannels.includes("none") && (
                    <div className="animate-fade-in rounded-2xl bg-[#F5F5F5]/80 p-4">
                      <label className="mb-2.5 block text-xs font-bold text-[#0E1629]">
                        سطح فعالیت شما در این شبکه‌ها چگونه است؟
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          {
                            value: "active",
                            label: "فعال و منظم (تولید محتوای مستمر)",
                          },
                          {
                            value: "semi_active",
                            label: "نیمه‌فعال و پراکنده",
                          },
                        ].map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              updateField(
                                "socialActivityLevel",
                                opt.value as AssessmentInput["socialActivityLevel"]
                              )
                            }
                            className={`rounded-xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                              (form.socialActivityLevel || "semi_active") === opt.value
                                ? "bg-[#114DD4] text-white shadow-[0_4px_12px_rgba(17,77,212,0.22)]"
                                : "bg-white text-[#292929] hover:bg-[#E0F0FF]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              <RankedMultiSelect
                label="۳. تجربه قبلی در تبلیغات دیجیتال؟"
                options={ADS_OPTIONS}
                selected={form.adsExperiences}
                onChange={(next) => updateField("adsExperiences", next)}
                maxSelections={3}
                exclusiveValue="none"
                otherValue="other"
                otherText={form.adsOther || ""}
                onOtherTextChange={(txt) => updateField("adsOther", txt)}
                otherPlaceholder="نوع تبلیغات دیگری که انجام داده‌اید را بنویسید..."
                columns={3}
              />

              <div>
                <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                  ۴. آیا هوش مصنوعی (ChatGPT، Gemini و...) کسب‌وکار شما را می‌شناسد؟
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      value: "yes_recommended",
                      title: "بله، ما را می‌شناسد و معرفی می‌کند",
                      desc: "در پاسخ هوش مصنوعی نام و اطلاعات ما می‌آید",
                    },
                    {
                      value: "partial",
                      title: "کم و ناقص می‌شناسد",
                      desc: "گاهی اشاره می‌شود ولی اطلاعات کامل نیست",
                    },
                    {
                      value: "no_or_unknown",
                      title: "خیر / امتحان نکرده‌ام",
                      desc: "در پاسخ‌های هوش مصنوعی حضور نداریم",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField(
                          "aiVisibility",
                          opt.value as AssessmentInput["aiVisibility"]
                        )
                      }
                      className={`flex flex-col items-start rounded-2xl p-4 text-right transition-all cursor-pointer ${
                        form.aiVisibility === opt.value
                          ? "bg-[#E0F0FF]/70 ring-2 ring-[#114DD4]"
                          : "bg-[#F5F5F5] hover:bg-[#EBEBEB]/80"
                      }`}
                    >
                      <span className="text-sm font-bold text-[#0E1629]">{opt.title}</span>
                      <span className="mt-1 text-xs leading-5 text-[#757575]">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Problem Diagnosis */}
          {step === 3 && (
            <div className="space-y-8">
              <RankedMultiSelect
                label="۱. بزرگ‌ترین چالش فعلی کسب‌وکار شما چیست؟"
                options={CHALLENGE_OPTIONS}
                selected={form.mainChallenges}
                onChange={(next) => updateField("mainChallenges", next)}
                maxSelections={3}
                otherValue="other"
                otherText={form.challengeOther || ""}
                onOtherTextChange={(txt) => updateField("challengeOther", txt)}
                otherPlaceholder="چالش اصلی دیگری که با آن روبه‌رو هستید بنویسید..."
                columns={2}
              />

              <div>
                <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                  ۲. در جذب لید مشکل دارید یا تبدیل لید به خریدار؟
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "acquisition",
                      title: "بیشتر در جذب لید جدید",
                      desc: "ورودی و تعداد مراجعین کم است",
                    },
                    {
                      value: "conversion",
                      title: "بیشتر در تبدیل به خریدار",
                      desc: "سوال می‌پرسند ولی خرید نهایی نمی‌شود",
                    },
                    {
                      value: "both",
                      title: "در هر دو مشکل داریم",
                      desc: "هم ورودی کم است هم نرخ تبدیل پایین است",
                    },
                    {
                      value: "scaling",
                      title: "مشکل جدی نداریم",
                      desc: "تمرکز ما روی رشد بیشتر و مقیاس‌دهی است",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField(
                          "acquisitionVsConversion",
                          opt.value as AssessmentInput["acquisitionVsConversion"]
                        )
                      }
                      className={`flex flex-col items-start rounded-2xl p-4 text-right transition-all cursor-pointer ${
                        form.acquisitionVsConversion === opt.value
                          ? "bg-[#E0F0FF]/70 ring-2 ring-[#114DD4]"
                          : "bg-[#F5F5F5] hover:bg-[#EBEBEB]/80"
                      }`}
                    >
                      <span className="text-sm font-bold text-[#0E1629]">{opt.title}</span>
                      <span className="mt-1 text-xs leading-5 text-[#757575]">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                  ۳. پیگیری لیدها چگونه انجام می‌شود؟
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "manual",
                      label: "دستی و پراکنده (دفترچه، حافظه یا چت واتساپ/اینستاگرام)",
                    },
                    {
                      value: "excel",
                      label: "با فایل اکسل یا لیست ساده",
                    },
                    {
                      value: "crm",
                      label: "با نرم‌افزار CRM و سیستم منظم",
                    },
                    {
                      value: "none",
                      label: "پیگیری منظمی پس از تماس اول انجام نمی‌شود",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField(
                          "customerFollowup",
                          opt.value as AssessmentInput["customerFollowup"]
                        )
                      }
                      className={`rounded-2xl px-4 py-3.5 text-right text-xs font-bold leading-6 transition-all sm:text-sm cursor-pointer ${
                        form.customerFollowup === opt.value
                          ? "bg-[#E0F0FF]/70 text-[#114DD4] ring-2 ring-[#114DD4]"
                          : "bg-[#F5F5F5] text-[#292929] hover:bg-[#EBEBEB]/80"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {showTeamTaskQuestion && (
                <div className="animate-fade-in">
                  <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                    ۴. مدیریت وظایف کارکنان چگونه است؟
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        value: "verbal_chat",
                        label: "شفاهی یا در گروه واتساپ / تلگرام",
                      },
                      {
                        value: "checklist_excel",
                        label: "با چک‌لیست، اکسل یا گزارش روزانه",
                      },
                      {
                        value: "task_tool",
                        label: "با ابزار مدیریت کار (میزیتو، ترلو و...)",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField(
                            "teamTaskManagement",
                            opt.value as AssessmentInput["teamTaskManagement"]
                          )
                        }
                        className={`rounded-2xl px-4 py-3.5 text-right text-xs font-bold leading-6 transition-all cursor-pointer ${
                          (form.teamTaskManagement || "verbal_chat") === opt.value
                            ? "bg-[#E0F0FF]/70 text-[#114DD4] ring-2 ring-[#114DD4]"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#EBEBEB]/80"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showReceivablesQuestion && (
                <div className="animate-fade-in">
                  <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                    {showTeamTaskQuestion ? "۵." : "۴."} وصول مطالبات چقدر برای شما چالش ایجاد
                    می‌کند؟
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        value: "serious",
                        label: "چالش جدی است (نقدینگی معوق)",
                      },
                      {
                        value: "sometimes",
                        label: "گاهی تاخیر و دردسر دارد",
                      },
                      {
                        value: "none",
                        label: "چالش خاصی نداریم (عمدتاً نقدی)",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          updateField(
                            "receivablesChallenge",
                            opt.value as AssessmentInput["receivablesChallenge"]
                          )
                        }
                        className={`rounded-2xl px-4 py-3.5 text-right text-xs font-bold leading-6 transition-all cursor-pointer ${
                          (form.receivablesChallenge || "sometimes") === opt.value
                            ? "bg-[#E0F0FF]/70 text-[#114DD4] ring-2 ring-[#114DD4]"
                            : "bg-[#F5F5F5] text-[#292929] hover:bg-[#EBEBEB]/80"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Customer Behavior & Goals */}
          {step === 4 && (
            <div className="space-y-8">
              <RankedMultiSelect
                label="۱. افراد در حال حاضر چگونه شما را پیدا می‌کنند؟"
                options={DISCOVERY_OPTIONS}
                selected={form.discoveryChannels}
                onChange={(next) => updateField("discoveryChannels", next)}
                maxSelections={3}
                otherValue="other"
                otherText={form.discoveryOther || ""}
                onOtherTextChange={(txt) => updateField("discoveryOther", txt)}
                otherPlaceholder="روش دیگری که افراد شما را پیدا می‌کنند بنویسید..."
                columns={2}
              />

              <div>
                <label className="mb-3 block text-sm font-bold text-[#0E1629]">
                  ۲. آیا تا به حال لیدها سراغ وب‌سایت یا سفارش آنلاین شما را گرفته‌اند؟
                </label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { value: "yes_sometimes", label: "بله، گاهی" },
                    { value: "yes_often", label: "بله، زیاد" },
                    { value: "no", label: "خیر" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateField(
                          "websiteRequestFreq",
                          opt.value as AssessmentInput["websiteRequestFreq"]
                        )
                      }
                      className={`rounded-2xl px-4 py-3.5 text-center text-sm font-bold transition-all cursor-pointer ${
                        form.websiteRequestFreq === opt.value
                          ? "bg-[#E0F0FF]/70 text-[#114DD4] ring-2 ring-[#114DD4]"
                          : "bg-[#F5F5F5] text-[#292929] hover:bg-[#EBEBEB]/80"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <RankedMultiSelect
                label="۳. مهم‌ترین اهداف شما برای ۶ ماه آینده چیست؟"
                options={GOAL_OPTIONS}
                selected={form.primaryGoals}
                onChange={(next) => updateField("primaryGoals", next)}
                maxSelections={3}
                otherValue="other"
                otherText={form.goalOther || ""}
                onOtherTextChange={(txt) => updateField("goalOther", txt)}
                otherPlaceholder="هدف اختصاصی خود برای ۶ ماه آینده را بنویسید..."
                columns={2}
              />
            </div>
          )}

          {/* STEP 5: Optional Details */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#E0F0FF]/60 p-4 text-sm text-[#0E1629]">
                <span className="font-bold text-[#114DD4]">کاملاً اختیاری:</span> اگر آدرس
                وب‌سایت، آیدی اینستاگرام یا نام رقبای خود را وارد کنید، وب‌سایت شما نیز
                بررسی شده و تحلیل اختصاصی آن در گزارش نهایی نمایش داده می‌شود.
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                  آدرس وب‌سایت فعلی (اختیاری — برای تحلیل در گزارش نهایی)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={form.websiteUrl || ""}
                  onChange={(e) => updateField("websiteUrl", e.target.value)}
                  placeholder="https://example.com"
                  className="manafard-input w-full px-4 py-3 text-left text-[15px] text-black placeholder:text-[#7A7A7A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                  آیدی پیج اینستاگرام (اختیاری)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.instagramHandle || ""}
                  onChange={(e) => updateField("instagramHandle", e.target.value)}
                  placeholder="e.g. Plascopedar"
                  className="manafard-input w-full px-4 py-3 text-left text-[15px] text-black placeholder:text-[#7A7A7A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[13px] font-bold text-[#0E1629]">
                  نام ۱ یا ۲ رقیب شناخته‌شده در بازار شما (اختیاری)
                </label>
                <input
                  type="text"
                  value={form.competitors || ""}
                  onChange={(e) => updateField("competitors", e.target.value)}
                  placeholder="مثلاً: پلاسکو کالکشن، پلاسکو پردیس..."
                  className="manafard-input w-full px-4 py-3 text-[15px] text-black placeholder:text-[#7A7A7A]"
                />
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEBEB] pt-6">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] px-5 py-3 text-sm font-bold text-[#292929] transition-colors hover:bg-[#EBEBEB] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>{step === 1 ? "بازگشت به خانه" : "مرحله قبل"}</span>
            </button>

            <div className="flex items-center gap-3">
              {step === 5 && (
                <button
                  type="button"
                  onClick={() => onComplete(form)}
                  className="rounded-xl px-4 py-3 text-sm font-bold text-[#757575] transition-colors hover:bg-[#F5F5F5] hover:text-[#0E1629] cursor-pointer"
                >
                  عبور و دریافت گزارش
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="manafard-cta inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white active:scale-[0.98] cursor-pointer"
              >
                {step === 5 ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>مشاهده نتیجه ارزیابی</span>
                  </>
                ) : (
                  <>
                    <span>مرحله بعد</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
