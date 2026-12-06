"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ManafardDivider, ManafardLogo } from "@/components/ManafardBrand";

function ConsultationContent() {
  const searchParams = useSearchParams();
  const businessName = searchParams.get("business") || "";
  const city = searchParams.get("city") || "";
  const score = searchParams.get("score") || "";

  const paymentUrl =
    process.env.NEXT_PUBLIC_CONSULTATION_PAYMENT_URL?.trim() || "";
  const [showGatewayNotice, setShowGatewayNotice] = useState(false);

  const handlePaymentClick = () => {
    if (paymentUrl) {
      window.open(paymentUrl, "_blank", "noopener,noreferrer");
    } else {
      setShowGatewayNotice(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EBEBEB]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 shadow-[0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="transition-opacity hover:opacity-85">
            <ManafardLogo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] px-4 py-2 text-xs font-bold text-[#292929] transition-colors hover:bg-[#E0F0FF] hover:text-[#114DD4]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به سامانه fardAi</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-10">
          {/* Top Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F0FF] px-3.5 py-1.5 text-xs font-bold text-[#114DD4]">
              <Sparkles className="h-3.5 w-3.5 text-[#E50062]" />
              <span>جلسه اختصاصی با مدیر سئو و استراتژیست ارشد مانافرد</span>
            </span>

            {businessName && (
              <span className="rounded-full bg-[#F5F5F5] px-3 py-1 text-xs font-bold text-[#292929]">
                پرونده: {businessName}
                {city ? ` (${city})` : ""}
                {score ? ` • امتیاز ${score}/۱۰۰` : ""}
              </span>
            )}
          </div>

          <h1 className="mt-5 text-2xl font-bold leading-snug text-[#0E1629] sm:text-3xl">
            مشاوره تخصصی رشد دیجیتال و هوشمندسازی کسب‌وکار
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#525252] sm:text-base">
            در این جلسه ۱ ساعته و کاملاً اختصاصی، گزارش{" "}
            <strong className="font-bold text-[#0E1629]">fardAi</strong> کسب‌وکار شما به
            صورت عمیق توسط مدیر سئو بررسی می‌شود و برنامه اجرایی دقیق ۶ ماهه، اولویت‌های
            سرمایه‌گذاری و مسیر هوشمندسازی متناسب با تیم و بودجه شما تدوین می‌گردد.
          </p>

          {/* Key Session Info Cards */}
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F5F5F5] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#757575]">
                <CalendarClock className="h-4 w-4 text-[#114DD4]" />
                <span>مدت زمان جلسه</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-[#0E1629]">
                ۱ ساعت کامل
              </div>
              <p className="mt-0.5 text-[11px] text-[#757575]">
                آنلاین (گوگل میت) یا حضوری با هماهنگی
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F5F5] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#757575]">
                <UserCheck className="h-4 w-4 text-[#114DD4]" />
                <span>برگزارکننده جلسه</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-[#0E1629]">
                مدیر سئو مانافرد
              </div>
              <p className="mt-0.5 text-[11px] text-[#757575]">
                بررسی زنده رقبا، گوگل و قیف فروش
              </p>
            </div>

            <div className="rounded-2xl bg-[#0E1629] p-4 text-white">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-100/80">
                <CreditCard className="h-4 w-4 text-[#E50062]" />
                <span>تعرفه مشاوره تخصصی</span>
              </div>
              <div className="mt-1.5 text-xl font-extrabold text-white">
                ۵,۰۰۰,۰۰۰ تومان
              </div>
              <p className="mt-0.5 text-[11px] text-blue-100/80">
                پرداخت امن از طریق درگاه معرفی‌شده مدیر سئو
              </p>
            </div>
          </div>

          <ManafardDivider label="خروجی‌ها و شرایط جلسه مشاوره" />

          {/* Deliverables & Terms */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-[#F5F5F5] p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0E1629]">
                <FileCheck2 className="h-5 w-5 text-[#00A862]" />
                <span>در این ۱ ساعت چه دریافت می‌کنید؟</span>
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs leading-6 text-[#292929] sm:text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00A862]" />
                  <span>آنالیز زنده کلمات کلیدی پولساز و رقبای برتر حوزه شما در گوگل</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00A862]" />
                  <span>برآورد شفاف بودجه، زمان‌بندی و اولویت‌بندی فاز اول تا سوم</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00A862]" />
                  <span>پیشنهاد ابزارهای واقعی هوشمندسازی و خودکارسازی متناسب با تیم شما</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00A862]" />
                  <span>پاسخ کامل به تمام سوالات فنی، تبلیغاتی و سئویی شما</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#F5F5F5] p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0E1629]">
                <ShieldCheck className="h-5 w-5 text-[#114DD4]" />
                <span>شرایط و نحوه رزرو جلسه</span>
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs leading-6 text-[#292929] sm:text-sm">
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#114DD4]" />
                  <span>بلافاصله پس از تکمیل پرداخت، هماهنگی زمان دقیق جلسه توسط مدیر سئو انجام می‌شود.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#114DD4]" />
                  <span>امکان تغییر زمان جلسه تا ۲۴ ساعت پیش از شروع، بدون هزینه وجود دارد.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#114DD4]" />
                  <span>در صورت شروع همکاری اجرایی با آژانس مانافرد، مبلغ مشاوره به‌عنوان اعتبار در قرارداد لحاظ می‌شود.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Payment CTA Box */}
          <div className="mt-8 rounded-2xl border border-[#114DD4]/15 bg-[#E0F0FF]/50 p-6 text-center">
            <p className="text-sm font-bold text-[#0E1629] sm:text-base">
              برای نهایی کردن رزرو جلسه ۱ ساعته، از طریق درگاه پرداخت اقدام کنید
            </p>
            <p className="mt-1 text-xs text-[#525252]">
              لینک درگاه پرداخت مستقیم توسط مدیر سئو مانافرد متصل و تایید شده است.
            </p>

            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handlePaymentClick}
                className="manafard-cta inline-flex w-full items-center justify-center gap-2 rounded-2xl px-8 py-4 text-sm font-bold text-white active:scale-[0.98] sm:w-auto sm:text-base cursor-pointer"
              >
                <CreditCard className="h-5 w-5" />
                <span>پرداخت ۵,۰۰۰,۰۰۰ تومان و اتصال به درگاه</span>
              </button>
            </div>

            {showGatewayNotice && !paymentUrl && (
              <div className="mt-4 rounded-xl bg-white p-4 text-xs leading-6 text-[#0E1629] shadow-xs">
                <strong className="text-[#E50062]">اطلاعیه اتصال درگاه:</strong> لینک درگاه
                پرداخت از طریق متغیر محیطی{" "}
                <code dir="ltr" className="rounded bg-[#F5F5F5] px-1.5 py-0.5 text-[#114DD4]">
                  NEXT_PUBLIC_CONSULTATION_PAYMENT_URL
                </code>{" "}
                توسط مدیر سئو متصل می‌شود. پس از قرار دادن لینک درگاه در تنظیمات سرور (Vercel /
                .env.local)، این دکمه مستقیماً کاربر را به صفحه پرداخت هدایت می‌کند.
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="manafard-footer-bg mt-8 rounded-t-[32px] py-8 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <ManafardLogo inverted />
          <p className="text-blue-100/90">
            شهر هوشمند فرد — مشاوره تخصصی رشد دیجیتال با مدیریت سئو مانافرد
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#EBEBEB] text-sm font-bold text-[#0E1629]">
          در حال بارگذاری صفحه مشاوره تخصصی...
        </div>
      }
    >
      <ConsultationContent />
    </Suspense>
  );
}
