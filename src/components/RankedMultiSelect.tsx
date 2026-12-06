"use client";

import React from "react";

export interface RankedOption<T extends string> {
  value: T;
  title: string;
  desc?: string;
}

interface RankedMultiSelectProps<T extends string> {
  label: string;
  options: RankedOption<T>[];
  selected: T[];
  onChange: (next: T[]) => void;
  maxSelections?: number;
  exclusiveValue?: T;
  otherValue?: T;
  otherText?: string;
  onOtherTextChange?: (text: string) => void;
  otherPlaceholder?: string;
  columns?: 2 | 3;
}

const RANK_BADGE_STYLES = [
  "bg-[#E50062] text-white",
  "bg-[#114DD4] text-white",
  "bg-[#0E1629] text-white",
];

const RANK_LABELS = ["اولویت ۱", "اولویت ۲", "اولویت ۳"];

export default function RankedMultiSelect<T extends string>({
  label,
  options,
  selected,
  onChange,
  maxSelections = 3,
  exclusiveValue,
  otherValue,
  otherText = "",
  onOtherTextChange,
  otherPlaceholder = "مورد دلخواه خود را بنویسید...",
  columns = 3,
}: RankedMultiSelectProps<T>) {
  const isExclusiveSelected =
    exclusiveValue !== undefined && selected.includes(exclusiveValue);
  const effectiveCount = isExclusiveSelected ? 1 : selected.length;
  const reachedCap = !isExclusiveSelected && selected.length >= maxSelections;

  const handleToggle = (value: T) => {
    // If clicking an already-selected item, remove it
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
      return;
    }

    // If clicking the exclusive option (e.g. "none"), make it the sole selection
    if (exclusiveValue !== undefined && value === exclusiveValue) {
      onChange([value]);
      return;
    }

    // Remove exclusive option if it was selected
    const withoutExclusive =
      exclusiveValue !== undefined
        ? selected.filter((v) => v !== exclusiveValue)
        : selected;

    if (withoutExclusive.length >= maxSelections) {
      return;
    }

    onChange([...withoutExclusive, value]);
  };

  const showOtherInput =
    otherValue !== undefined && selected.includes(otherValue) && onOtherTextChange;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label className="block text-sm font-bold text-[#0E1629]">{label}</label>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#757575]">
            به ترتیب اهمیت کلیک کنید (حداکثر {maxSelections} مورد)
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              reachedCap
                ? "bg-[#E50062]/10 text-[#E50062]"
                : "bg-[#E0F0FF] text-[#114DD4]"
            }`}
          >
            {isExclusiveSelected
              ? "انتخاب شد"
              : `${effectiveCount} از ${maxSelections}`}
          </span>
        </div>
      </div>

      <div
        className={`grid gap-3 ${
          columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
        }`}
      >
        {options.map((opt) => {
          const rankIndex = selected.indexOf(opt.value);
          const isSelected = rankIndex !== -1;
          const isExclusiveOpt =
            exclusiveValue !== undefined && opt.value === exclusiveValue;
          const isDisabled = !isSelected && !isExclusiveOpt && reachedCap;

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleToggle(opt.value)}
              disabled={isDisabled}
              className={`relative flex flex-col items-start rounded-2xl p-4 text-right transition-all ${
                isSelected
                  ? "bg-[#E0F0FF]/70 ring-2 ring-[#114DD4] cursor-pointer"
                  : isDisabled
                  ? "bg-[#F5F5F5]/60 opacity-50 cursor-not-allowed"
                  : "bg-[#F5F5F5] hover:bg-[#EBEBEB]/80 cursor-pointer"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <span className="text-sm font-bold text-[#0E1629]">
                  {opt.title}
                </span>

                {isSelected && (
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                      isExclusiveOpt
                        ? "bg-[#0E1629] text-white"
                        : RANK_BADGE_STYLES[rankIndex] || "bg-[#0E1629] text-white"
                    }`}
                  >
                    {isExclusiveOpt
                      ? "انتخاب شده"
                      : RANK_LABELS[rankIndex] || `اولویت ${rankIndex + 1}`}
                  </span>
                )}
              </div>

              {opt.desc && (
                <span className="mt-1 text-xs leading-5 text-[#757575]">
                  {opt.desc}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {showOtherInput && (
        <div className="mt-3 animate-fade-in">
          <input
            type="text"
            value={otherText}
            onChange={(e) => onOtherTextChange(e.target.value)}
            placeholder={otherPlaceholder}
            className="manafard-input w-full px-4 py-3 text-[14px] text-black placeholder:text-[#7A7A7A]"
          />
        </div>
      )}
    </div>
  );
}
