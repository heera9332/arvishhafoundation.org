"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  Ear,
  FileSpreadsheet,
  Hammer,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { ScrollReveal } from "@/components/animation/ScrollReveal";
import { homeData } from "@/data/page-home";
import { cn } from "@/lib/utils";
import type { ProcessBlock } from "@/payload-types";

export interface ProcessSectionProps {
  data?: ProcessBlock | typeof homeData.approach;
}

interface ProcessStep {
  id?: string | null;
  step: string;
  title: string;
  description: string;
  phaseTag?: string | null;
  phase?: string | null;
  iconName?: string | null;
}

const STEP_ICON_MAP = {
  Ear,
  FileSpreadsheet,
  Hammer,
  BarChart3,
  Compass,
} as const;

const FALLBACK_ICONS = [Ear, FileSpreadsheet, Hammer, BarChart3, Compass];

const AUTO_ADVANCE_MS = 6000;

function getStepIcon(step: ProcessStep, idx: number) {
  if (step.iconName && step.iconName in STEP_ICON_MAP) {
    return STEP_ICON_MAP[step.iconName as keyof typeof STEP_ICON_MAP];
  }
  return FALLBACK_ICONS[idx % FALLBACK_ICONS.length];
}

export function ProcessSection({ data }: ProcessSectionProps) {
  const d = data as Partial<ProcessBlock> & { description?: string | null };
  const eyebrow = d?.eyebrow || homeData.approach.eyebrow;
  const heading = d?.heading || homeData.approach.heading;
  const subheading =
    d?.subheading || d?.description || homeData.approach.subheading;
  const steps: ProcessStep[] =
    d?.steps && d.steps.length > 0
      ? (d.steps as ProcessStep[])
      : (homeData.approach.steps as ProcessStep[]);

  const total = steps.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = total > 0 ? activeIndex % total : 0;

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      setActiveIndex(((index % total) + total) % total);
    },
    [total]
  );

  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [total, isPaused, safeIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section className="py-20 sm:py-28 bg-[#faf9f5] border-t border-slate-200/60 overflow-hidden">
      <Container>
        <ScrollReveal variant="fade-up" duration={650}>
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
            <SectionLabel>{eyebrow}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {heading}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              {subheading}
            </p>
          </div>
        </ScrollReveal>

        {total > 0 && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={heading}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="max-w-5xl mx-auto focus:outline-none"
          >
            {/* Stepper Timeline Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
              {steps.map((step, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={step.id || idx}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer",
                      isActive
                        ? "bg-[#03452c] text-white border-[#03452c] shadow-md scale-[1.02]"
                        : "bg-white text-slate-600 border-slate-200/90 hover:border-emerald-700/40 hover:text-slate-900"
                    )}
                  >
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-md text-[11px] font-extrabold transition-colors",
                        isActive
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-100 text-slate-700"
                      )}
                    >
                      {step.step}
                    </span>
                    <span>{step.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Carousel Track Viewport */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)]"
            >
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
              >
                {steps.map((step, idx) => {
                  const Icon = getStepIcon(step, idx);
                  const phase =
                    step.phaseTag || step.phase || `Phase ${step.step}`;
                  const nextStep = steps[(idx + 1) % total];

                  return (
                    <div
                      key={step.id || idx}
                      aria-hidden={idx !== safeIndex}
                      className="w-full shrink-0 grid grid-cols-1 lg:grid-cols-12"
                    >
                      {/* Left Dark Green Visual Panel */}
                      <div className="lg:col-span-5 bg-gradient-to-br from-[#023420] via-[#03452c] to-[#012215] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden min-h-[260px] lg:min-h-[360px]">
                        {/* Subtle ambient rings */}
                        <div
                          aria-hidden="true"
                          className="absolute -top-16 -right-16 w-48 h-48 rounded-full border border-amber-400/15 pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full border border-emerald-400/15 pointer-events-none"
                        />

                        {/* Top Badge & Watermark Number */}
                        <div className="relative z-10 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            <span>{phase}</span>
                          </span>

                          <span className="text-xs font-bold uppercase tracking-widest text-emerald-200/75">
                            {idx + 1} / {total}
                          </span>
                        </div>

                        {/* Center Icon + Big Step Number */}
                        <div className="relative z-10 my-8 flex items-center gap-5">
                          <div className="h-16 w-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shrink-0">
                            <Icon className="h-8 w-8" />
                          </div>
                          <div>
                            <span className="block text-[11px] font-bold uppercase tracking-widest text-emerald-200/75">
                              Approach Step
                            </span>
                            <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white leading-none">
                              {step.step}
                            </span>
                          </div>
                        </div>

                        {/* Bottom Progress Bar */}
                        <div className="relative z-10 space-y-2">
                          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-amber-400 transition-all duration-500"
                              style={{
                                width: `${((idx + 1) / total) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Content Panel */}
                      <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
                        <div>
                          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#03452c] mb-3">
                            <span>Step {step.step}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-amber-600">{phase}</span>
                          </div>

                          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug mb-4">
                            {step.title}
                          </h3>

                          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                            {step.description}
                          </p>
                        </div>

                        {/* Slide Footer Controls */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                          {total > 1 ? (
                            <button
                              type="button"
                              onClick={goNext}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900 hover:text-[#03452c] group cursor-pointer"
                            >
                              <span className="text-slate-400 font-medium">
                                Up next:
                              </span>
                              <span className="font-bold">
                                {nextStep.step} — {nextStep.title}
                              </span>
                              <ArrowRight className="h-4 w-4 text-amber-600 transition-transform duration-200 group-hover:translate-x-1" />
                            </button>
                          ) : (
                            <span />
                          )}

                          {total > 1 && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={goPrev}
                                aria-label="Previous step"
                                className="h-10 w-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-emerald-700/40 text-slate-700 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                              >
                                <ChevronLeft className="h-5 w-5" />
                              </button>
                              <button
                                type="button"
                                onClick={goNext}
                                aria-label="Next step"
                                className="h-10 w-10 rounded-full bg-[#03452c] hover:bg-[#023320] text-white flex items-center justify-center shadow-sm transition-all cursor-pointer active:scale-95"
                              >
                                <ChevronRight className="h-5 w-5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Dot Indicators */}
            {total > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                {steps.map((step, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={step.id || idx}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Go to step ${step.step}: ${step.title}`}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "h-2.5 rounded-full transition-all duration-300 cursor-pointer",
                        isActive
                          ? "w-8 bg-[#03452c]"
                          : "w-2.5 bg-slate-300 hover:bg-emerald-700/50"
                      )}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
