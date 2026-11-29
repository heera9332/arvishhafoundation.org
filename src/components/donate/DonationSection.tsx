"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Heart,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/animation/ScrollReveal";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/constants";
import { donateData } from "@/data/page-donate";
import { cn } from "@/lib/utils";
import type { DonateTiersBlock } from "@/payload-types";

export interface DonationSectionProps {
  data?: Partial<DonateTiersBlock> | Record<string, unknown>;
}

interface TierItem {
  id?: string | null;
  amount: string;
  title: string;
  description: string;
}

type Frequency = "one-time" | "monthly";

const QUICK_CUSTOM_AMOUNTS = ["500", "1000", "2500", "5000", "10000"];

/**
 * Extracts the INR numeric amount from a tier label such as "$25 / ₹2,000".
 */
function parseInrAmount(label: string): string {
  const rupeeMatch = label.match(/₹\s*([\d,]+)/);
  if (rupeeMatch?.[1]) {
    return rupeeMatch[1].replace(/,/g, "");
  }
  const fallbackMatch = label.match(/([\d,]+)/);
  return fallbackMatch?.[1] ? fallbackMatch[1].replace(/,/g, "") : "";
}

function formatInr(raw: string): string {
  const num = Number(raw);
  if (!raw || Number.isNaN(num) || num <= 0) return "";
  return `₹${num.toLocaleString("en-IN")}`;
}

export function DonationSection({ data }: DonationSectionProps) {
  const block = (data || {}) as Partial<DonateTiersBlock>;

  const eyebrow = block.eyebrow || donateData.hero.eyebrow;
  const heading = block.heading || donateData.hero.heading;
  const description = block.description || donateData.hero.description;

  const tiers: TierItem[] = useMemo(
    () =>
      block.tiers && block.tiers.length > 0
        ? block.tiers
        : donateData.impactOptions,
    [block.tiers]
  );

  const transparencyPoints =
    block.transparencyPoints && block.transparencyPoints.length > 0
      ? block.transparencyPoints.map((p) => p.point)
      : donateData.transparencyPoints;

  const [frequency, setFrequency] = useState<Frequency>("one-time");
  const [selectedTierIdx, setSelectedTierIdx] = useState<number | null>(0);
  const [customAmount, setCustomAmount] = useState<string>(() =>
    tiers[0] ? parseInrAmount(tiers[0].amount) : "2000"
  );

  const activeTier =
    selectedTierIdx !== null ? tiers[selectedTierIdx] ?? null : null;

  const numericAmount = Number(customAmount);
  const hasValidAmount = !Number.isNaN(numericAmount) && numericAmount > 0;
  const formattedAmount = hasValidAmount ? formatInr(customAmount) : "";

  const contactDonateHref = useMemo(() => {
    const params = new URLSearchParams({
      intent: "donate",
      frequency,
    });
    if (hasValidAmount) {
      params.set("amount", String(numericAmount));
    }
    if (activeTier?.title) {
      params.set("tier", activeTier.title);
    }
    return `/contact?${params.toString()}#contact-form`;
  }, [frequency, hasValidAmount, numericAmount, activeTier]);

  const handleSelectTier = (idx: number) => {
    setSelectedTierIdx(idx);
    const parsed = parseInrAmount(tiers[idx].amount);
    if (parsed) {
      setCustomAmount(parsed);
    }
  };

  const handleCustomAmountChange = (value: string) => {
    const digitsOnly = value.replace(/[^\d]/g, "");
    setCustomAmount(digitsOnly);
    const matchedIdx = tiers.findIndex(
      (tier) => parseInrAmount(tier.amount) === digitsOnly
    );
    setSelectedTierIdx(matchedIdx >= 0 ? matchedIdx : null);
  };

  return (
    <section
      id="donate-section"
      className="py-20 sm:py-28 bg-[#faf9f5] relative overflow-hidden scroll-mt-24"
    >
      {/* Subtle warm radial accents */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-900/[0.03] blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-400/[0.08] blur-3xl pointer-events-none"
      />

      <Container size="wide" className="relative z-10 max-w-[1320px]">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={650}>
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <SectionLabel>{eyebrow}</SectionLabel>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {heading}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              {description}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {[
                { icon: ShieldCheck, text: "100% Grassroots Allocation" },
                { icon: Heart, text: "Verified Direct Contribution" },
                { icon: Sparkles, text: "Official Donor Receipts" },
              ].map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs"
                >
                  <Icon className="h-3.5 w-3.5 text-[#03452c]" />
                  <span>{text}</span>
                </span>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Main 2-Column Interactive Donation Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Choose Impact & Amount */}
          <ScrollReveal variant="fade-right" duration={700} className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-9 lg:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.04)] space-y-8">
              {/* Top Bar: Step Label & Frequency Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">
                    Step 1 • Choose Impact
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                    Select Your Contribution
                  </h3>
                </div>

                {/* Frequency Segmented Control */}
                <div
                  role="group"
                  aria-label="Donation frequency"
                  className="inline-flex p-1 rounded-full bg-slate-100 border border-slate-200/70 self-start sm:self-auto"
                >
                  {(
                    [
                      { id: "one-time", label: "One-Time" },
                      { id: "monthly", label: "Monthly" },
                    ] as const
                  ).map((opt) => {
                    const active = frequency === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFrequency(opt.id)}
                        className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer",
                          active
                            ? "bg-[#03452c] text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Impact Tiers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tiers.map((tier, idx) => {
                  const isSelected = selectedTierIdx === idx;
                  const key =
                    "id" in tier && typeof tier.id === "string" ? tier.id : idx;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectTier(idx)}
                      aria-pressed={isSelected}
                      className={cn(
                        "text-left rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between relative group cursor-pointer",
                        isSelected
                          ? "bg-emerald-50/60 border-[#03452c] ring-2 ring-[#03452c]/15 shadow-md"
                          : "bg-slate-50/50 border-slate-200/80 hover:border-emerald-700/40 hover:bg-white hover:shadow-sm"
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={cn(
                              "inline-flex items-center text-xs font-extrabold px-3 py-1 rounded-full border transition-colors",
                              isSelected
                                ? "bg-[#03452c] text-amber-300 border-[#03452c]"
                                : "bg-white text-[#03452c] border-emerald-200/90"
                            )}
                          >
                            {tier.amount}
                          </span>
                          <span
                            className={cn(
                              "h-5 w-5 rounded-full flex items-center justify-center border transition-all",
                              isSelected
                                ? "bg-[#03452c] border-[#03452c] text-white scale-100"
                                : "border-slate-300 bg-white text-transparent group-hover:border-emerald-600/50"
                            )}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-slate-900 leading-snug mb-1.5">
                          {tier.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {tier.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Amount Selector */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="custom-donation-amount"
                    className="text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Or Enter Custom Amount (INR)
                  </label>
                  {frequency === "monthly" && (
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Recurring Monthly Pledge
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-500 pointer-events-none">
                      ₹
                    </span>
                    <input
                      id="custom-donation-amount"
                      type="text"
                      inputMode="numeric"
                      value={customAmount}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      placeholder="2000"
                      className="w-full h-12 pl-9 pr-4 rounded-2xl border border-slate-200 bg-slate-50/70 text-slate-900 font-bold text-base focus:outline-none focus:bg-white focus:border-[#03452c] focus:ring-2 focus:ring-[#03452c]/15 transition-all"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_CUSTOM_AMOUNTS.map((amt) => {
                      const active = customAmount === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handleCustomAmountChange(amt)}
                          className={cn(
                            "px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                            active
                              ? "bg-[#03452c] text-white border-[#03452c]"
                              : "bg-white text-slate-700 border-slate-200 hover:border-emerald-700/40"
                          )}
                        >
                          ₹{Number(amt).toLocaleString("en-IN")}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Live Impact Summary Callout */}
              <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-amber-50/70 border border-emerald-200/70 p-4 sm:p-5 flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[#03452c] text-amber-300 flex items-center justify-center shrink-0">
                  <Heart className="h-5 w-5 fill-amber-300/20" />
                </div>
                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <p className="font-bold text-slate-900 mb-0.5">
                    {formattedAmount
                      ? `Your ${formattedAmount} ${
                          frequency === "monthly" ? "monthly " : ""
                        }contribution creates direct change`
                      : "Every rupee directly strengthens grassroots work"}
                  </p>
                  <p className="text-slate-600">
                    {activeTier
                      ? activeTier.description
                      : "Your support funds after-school learning hubs, preventive rural healthcare camps, and women-led micro-enterprises."}
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Contribution Summary & Redirect to Contact Form */}
          <ScrollReveal
            variant="fade-left"
            duration={700}
            delay={120}
            className="lg:col-span-5"
          >
            <div
              id="bank-transfer"
              className="bg-gradient-to-br from-[#023420] via-[#03452c] to-[#012215] text-white rounded-3xl p-6 sm:p-8 lg:p-9 shadow-2xl border border-emerald-800/80 relative overflow-hidden scroll-mt-28 space-y-6"
            >
              {/* Decorative ambient circles */}
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-20 w-56 h-56 rounded-full border border-amber-400/15 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full border border-emerald-400/15 pointer-events-none"
              />

              <div className="relative z-10 space-y-6">
                {/* Header & Selected Amount Pill */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                      Step 2 • Complete Gift
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-1 leading-tight">
                      Proceed to Donate
                    </h3>
                  </div>
                  {formattedAmount && (
                    <div className="text-right shrink-0 px-3.5 py-2 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                      <span className="block text-[10px] uppercase tracking-wider text-emerald-200/80">
                        {frequency === "monthly" ? "Monthly" : "One-Time"}
                      </span>
                      <span className="text-base sm:text-lg font-extrabold text-amber-300">
                        {formattedAmount}
                      </span>
                    </div>
                  )}
                </div>

                {/* Selected Contribution Summary Box */}
                <div className="rounded-2xl bg-emerald-950/70 border border-emerald-800/80 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-emerald-800/70 pb-2.5">
                    <span className="text-emerald-200/75">Contribution Type</span>
                    <span className="font-bold text-white capitalize">
                      {frequency === "monthly" ? "Monthly Support" : "One-Time Gift"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs border-b border-emerald-800/70 pb-2.5">
                    <span className="text-emerald-200/75">Selected Amount</span>
                    <span className="font-extrabold text-amber-300 text-sm">
                      {formattedAmount || "Custom"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 text-xs">
                    <span className="text-emerald-200/75 shrink-0">Impact Area</span>
                    <span className="font-semibold text-white text-right">
                      {activeTier?.title || "General Foundation Corpus"}
                    </span>
                  </div>
                </div>

                {/* Explanation + Primary CTA redirecting to /contact with prefilled details */}
                <div className="space-y-4">
                  <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                    Online UPI &amp; gateway checkout is currently being finalized.
                    Continue to our contact form with your selected contribution
                    details pre-filled, and our team will share verified payment
                    instructions and issue your official receipt.
                  </p>

                  <Button
                    asChild
                    className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold rounded-full py-4 h-auto text-sm sm:text-base shadow-lg hover:shadow-amber-400/25 transition-all duration-200 active:scale-[0.98]"
                  >
                    <Link
                      href={contactDonateHref}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <span>
                        {formattedAmount
                          ? `Proceed to Donate ${formattedAmount}`
                          : "Proceed to Donate"}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={`tel:${CONTACT_PHONE.replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs py-2.5 px-3 transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 text-amber-300" />
                      <span>{CONTACT_PHONE}</span>
                    </a>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs py-2.5 px-3 transition-colors truncate"
                    >
                      <Mail className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      <span className="truncate">Email Team</span>
                    </a>
                  </div>
                </div>

                {/* Transparency Guarantee List */}
                <div className="pt-4 border-t border-emerald-800/80 space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 block">
                    100% Transparency Guarantee
                  </span>
                  <ul className="space-y-2 text-xs text-emerald-100/90">
                    {transparencyPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
