"use client";

import React from "react";
import { TrafficLightItem, TrafficLightLevel } from "@/types/assessment";

interface AnalysisDonutChartProps {
  trafficLights: TrafficLightItem[];
  score: number;
}

function getStatusBadge(level: TrafficLightLevel, statusText: string) {
  if (level === "green") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#00A862]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#008A52] ring-1 ring-inset ring-[#00A862]/25">
        <span aria-hidden="true">🟢</span>
        <span>{statusText}</span>
      </span>
    );
  }
  if (level === "yellow") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
        <span aria-hidden="true">🟡</span>
        <span>{statusText}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E50062]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#A00045] ring-1 ring-inset ring-[#E50062]/25">
      <span aria-hidden="true">🔴</span>
      <span>{statusText}</span>
    </span>
  );
}

function getAccentBarColor(level: TrafficLightLevel) {
  if (level === "green") return "bg-[#00A862]";
  if (level === "yellow") return "bg-amber-500";
  return "bg-[#E50062]";
}

export default function AnalysisDonutChart({
  trafficLights,
  score,
}: AnalysisDonutChartProps) {
  const total = trafficLights.length || 1;
  const greenCount = trafficLights.filter((t) => t.level === "green").length;
  const yellowCount = trafficLights.filter((t) => t.level === "yellow").length;
  const redCount = trafficLights.filter((t) => t.level === "red").length;

  const segments = [
    {
      key: "green",
      label: "بسیار قوی",
      count: greenCount,
      percent: Math.round((greenCount / total) * 100),
      color: "#00A862",
      bgTint: "bg-[#00A862]/10",
      textClass: "text-[#008A52]",
    },
    {
      key: "yellow",
      label: "متوسط",
      count: yellowCount,
      percent: Math.round((yellowCount / total) * 100),
      color: "#F59E0B",
      bgTint: "bg-amber-50",
      textClass: "text-amber-700",
    },
    {
      key: "red",
      label: "نیاز به اقدام",
      count: redCount,
      percent: Math.round((redCount / total) * 100),
      color: "#E50062",
      bgTint: "bg-[#E50062]/10",
      textClass: "text-[#A00045]",
    },
  ];

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const arcs = segments.reduce<
    Array<{
      key: string;
      color: string;
      dashArray: string;
      dashOffset: number;
      fraction: number;
    }>
  >((acc, seg) => {
    const prevTotal = acc.reduce((sum, item) => sum + item.fraction, 0);
    const fraction = seg.count / total;
    const segLen = fraction * circumference;
    const gap = seg.count > 0 && segments.filter((s) => s.count > 0).length > 1 ? 4 : 0;
    const visibleLen = Math.max(0, segLen - gap);
    acc.push({
      key: seg.key,
      color: seg.color,
      dashArray: `${visibleLen} ${circumference - visibleLen}`,
      dashOffset: -prevTotal * circumference,
      fraction,
    });
    return acc;
  }, []);

  return (
    <div className="overflow-hidden rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.05)] sm:p-8">
      {/* Unified Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#EBEBEB] pb-5">
        <div>
          <h2 className="text-lg font-bold text-[#0E1629] sm:text-xl">
            تحلیل تصویری و وضعیت زیرساخت دیجیتال در یک نگاه
          </h2>
          <p className="mt-1 text-xs text-[#757575] sm:text-sm">
            نمای کلی و جزئیات چراغ‌راهنمایی {total.toLocaleString("fa-IR")} شاخص کلیدی کسب‌وکار شما در مقایسه با استاندارد بازار
          </p>
        </div>
        <span className="rounded-full bg-[#E0F0FF] px-3.5 py-1.5 text-xs font-bold text-[#114DD4]">
          برآورد کلی: {score.toLocaleString("fa-IR")} از ۱۰۰
        </span>
      </div>

      {/* Unified Grid: Donut Summary + 6 Traffic-Light Pillars */}
      <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Donut Chart + Compact Summary Chips */}
        <div className="flex flex-col items-center justify-center lg:col-span-4 lg:border-l lg:border-[#EBEBEB] lg:pl-6">
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 156 156">
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="transparent"
                stroke="#F0F0F0"
                strokeWidth="18"
              />
              {arcs.map((arc) =>
                arc.fraction > 0 ? (
                  <circle
                    key={arc.key}
                    cx="78"
                    cy="78"
                    r={radius}
                    fill="transparent"
                    stroke={arc.color}
                    strokeWidth="18"
                    strokeDasharray={arc.dashArray}
                    strokeDashoffset={arc.dashOffset}
                    strokeLinecap="butt"
                    className="transition-all duration-700 ease-out"
                  />
                ) : null
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-[#0E1629]">
                {total.toLocaleString("fa-IR")}
              </span>
              <span className="text-[11px] font-bold text-[#757575]">شاخص کلیدی</span>
            </div>
          </div>

          {/* 3 Compact Summary Stat Cards */}
          <div className="mt-5 grid w-full grid-cols-3 gap-2">
            {segments.map((seg) => (
              <div
                key={seg.key}
                className={`flex flex-col items-center rounded-2xl p-2.5 text-center ${seg.bgTint}`}
              >
                <span className={`text-base font-extrabold ${seg.textClass}`}>
                  {seg.percent.toLocaleString("fa-IR")}٪
                </span>
                <span className="mt-0.5 text-[10px] font-bold text-[#292929]">
                  {seg.label}
                </span>
                <span className="text-[10px] text-[#757575]">
                  ({seg.count.toLocaleString("fa-IR")} مورد)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 6 Traffic-Light Pillars Integrated */}
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
          {trafficLights.map((item) => (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl bg-[#F5F5F5] p-4 pr-5 transition-colors hover:bg-[#F0F2F7]"
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 right-0 h-full w-1.5 ${getAccentBarColor(item.level)}`}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0E1629]">
                  {item.label}
                </span>
                {getStatusBadge(item.level, item.statusText)}
              </div>
              <p className="mt-2 text-xs leading-5 text-[#525252]">
                {item.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
