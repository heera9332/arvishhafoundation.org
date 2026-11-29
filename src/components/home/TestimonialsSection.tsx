import React from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { ScrollReveal } from "@/components/animation/ScrollReveal";
import { getMediaUrl } from "@/blocks/shared/getMediaUrl";
import { cn } from "@/lib/utils";
import { homeData } from "@/data/page-home";
import type { Media, TestimonialsBlock } from "@/payload-types";

export interface TestimonialsSectionProps {
  data?: TestimonialsBlock | typeof homeData.testimonials;
}

interface TestimonialCardItem {
  id?: string | null;
  quote: string;
  name: string;
  role: string;
  location?: string | null;
  initiative?: string | null;
  avatar?: string | Media | null;
  avatarUrl?: string | null;
}

const COLUMN_CONFIG = [
  { duration: "24s", delay: "0s", visibilityClass: "" },
  { duration: "30s", delay: "-5s", visibilityClass: "hidden md:block" },
  { duration: "27s", delay: "-10s", visibilityClass: "hidden lg:block" },
] as const;

const MIN_CARDS_PER_COLUMN = 3;

function buildColumns(items: TestimonialCardItem[]): TestimonialCardItem[][] {
  const columns: TestimonialCardItem[][] = [[], [], []];
  if (items.length === 0) return columns;

  items.forEach((item, idx) => {
    columns[idx % 3].push(item);
  });

  // Pad each column so half-track height always exceeds the 720px viewport mask.
  return columns.map((col, colIdx) => {
    const filled = [...col];
    let offset = 1;

    while (filled.length < MIN_CARDS_PER_COLUMN) {
      const candidate = items[(colIdx + offset) % items.length];
      const alreadyInCol = filled.some((existing) => existing === candidate);
      if (!alreadyInCol || items.length < MIN_CARDS_PER_COLUMN) {
        filled.push(candidate);
      }
      offset += 1;
      if (offset > items.length * 3) break;
    }

    return filled;
  });
}

function TestimonialCard({
  item,
  isLight,
}: {
  item: TestimonialCardItem;
  isLight: boolean;
}) {
  const avatarSrc =
    getMediaUrl(item.avatar) || item.avatarUrl || "/images/placeholder.png";
  const subtitle = [item.role, item.location].filter(Boolean).join(" • ");

  return (
    <article
      className={cn(
        "p-8 rounded-3xl border shadow-lg max-w-sm w-full transition-colors",
        isLight
          ? "bg-white text-slate-900 border-slate-200/80 shadow-emerald-950/5 hover:border-emerald-700/40"
          : "bg-emerald-950/70 text-white border-emerald-800/80 shadow-emerald-950/50 hover:border-amber-400/50"
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-1 text-amber-500">
          {Array.from({ length: 5 }).map((_, starIdx) => (
            <Star
              key={starIdx}
              className="size-4 fill-amber-500"
              aria-hidden="true"
            />
          ))}
        </div>
        {item.initiative && (
          <span
            className={cn(
              "text-[11px] font-semibold px-2.5 py-0.5 rounded-full border truncate max-w-[155px]",
              isLight
                ? "bg-emerald-50 text-emerald-800 border-emerald-200/80"
                : "bg-emerald-900/80 text-amber-300 border-emerald-700/60"
            )}
          >
            {item.initiative}
          </span>
        )}
      </div>

      <p
        className={cn(
          "text-sm leading-relaxed",
          isLight ? "text-slate-700" : "text-emerald-100/90"
        )}
      >
        {item.quote}
      </p>

      <div
        className={cn(
          "flex items-center gap-3 mt-6 pt-4 border-t",
          isLight ? "border-slate-200/70" : "border-emerald-800/70"
        )}
      >
        <div
          className={cn(
            "relative h-11 w-11 rounded-full overflow-hidden shrink-0 ring-2",
            isLight
              ? "ring-emerald-700/20 bg-slate-100"
              : "ring-amber-400/35 bg-emerald-900"
          )}
        >
          <Image
            src={avatarSrc}
            alt={item.name}
            width={44}
            height={44}
            className="h-11 w-11 rounded-full object-cover"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <div
            className={cn(
              "font-semibold tracking-tight text-sm leading-snug truncate",
              isLight ? "text-slate-900" : "text-white"
            )}
          >
            {item.name}
          </div>
          {subtitle && (
            <div
              className={cn(
                "text-xs leading-snug truncate",
                isLight ? "text-slate-500" : "text-emerald-200/75"
              )}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function TestimonialsColumn({
  items,
  duration,
  delay,
  visibilityClass,
  isLight,
}: {
  items: TestimonialCardItem[];
  duration: string;
  delay: string;
  visibilityClass?: string;
  isLight: boolean;
}) {
  return (
    <div className={cn("marquee-column", visibilityClass)}>
      <div
        className="flex flex-col gap-6 pb-6 animate-marquee-vertical"
        style={
          {
            "--marquee-duration": duration,
            "--marquee-delay": delay,
          } as React.CSSProperties
        }
      >
        {[0, 1].map((copyIdx) => (
          <React.Fragment key={copyIdx}>
            {items.map((item, idx) => (
              <div
                key={`${copyIdx}-${item.id || idx}`}
                aria-hidden={copyIdx === 1 ? true : undefined}
              >
                <TestimonialCard item={item} isLight={isLight} />
              </div>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsSection({ data }: TestimonialsSectionProps) {
  const d = data as Partial<TestimonialsBlock> & { subheading?: string | null };
  const eyebrow = d?.eyebrow || homeData.testimonials.eyebrow;
  const heading = d?.heading || homeData.testimonials.heading;
  const subheading =
    d?.description || d?.subheading || homeData.testimonials.subheading;
  const isLight = d?.theme === "light";
  const items: TestimonialCardItem[] =
    d?.items && d.items.length > 0
      ? d.items
      : (homeData.testimonials.items as TestimonialCardItem[]);

  const columns = buildColumns(items);

  return (
    <section
      className={cn(
        "py-20 sm:py-28 relative overflow-hidden",
        isLight ? "bg-[#faf9f5] text-slate-900" : "bg-[#023420] text-white"
      )}
    >
      {!isLight && (
        <div className="absolute inset-0 pointer-events-none opacity-5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-white animate-float-slow" />
        </div>
      )}

      <Container className="relative z-10">
        <ScrollReveal variant="fade-up" duration={650}>
          <div className="max-w-3xl mx-auto text-center">
            <SectionLabel variant={isLight ? "dark" : "gold"}>
              {eyebrow}
            </SectionLabel>
            <h2
              className={cn(
                "text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight",
                isLight ? "text-slate-900" : "text-white"
              )}
            >
              {heading}
            </h2>
            <p
              className={cn(
                "mt-4 text-base sm:text-lg leading-relaxed",
                isLight ? "text-slate-600" : "text-emerald-100/90"
              )}
            >
              {subheading}
            </p>
          </div>
        </ScrollReveal>

        <div className="flex justify-center gap-6 mt-12 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)] max-h-[720px] overflow-hidden">
          {COLUMN_CONFIG.map((colCfg, colIdx) => (
            <TestimonialsColumn
              key={colIdx}
              items={columns[colIdx]}
              duration={colCfg.duration}
              delay={colCfg.delay}
              visibilityClass={colCfg.visibilityClass}
              isLight={isLight}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
