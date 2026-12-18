"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, FileText } from "lucide-react";
import { cn, isTrustedImageHost, storagePublicUrl } from "@/lib/utils";
import { AchievementBadge } from "@/components/cards";
import { PDFThumbnail } from "@/components/PDFThumbnail";
import type { Achievement } from "@/lib/types";

const filters = [
  { key: "all", label: "All" },
  { key: "competition", label: "Competitions" },
  { key: "training", label: "Trainings" },
  { key: "seminar", label: "Seminars" },
] as const;

type FilterKey = (typeof filters)[number]["key"];

function isLocalPath(url: string): boolean {
  return url.startsWith("media/");
}

function isPdfUrl(url: string): boolean {
  if (isLocalPath(url)) return url.endsWith(".pdf");
  return /\.pdf(\?.*)?$/i.test(url);
}

function toDirectUrl(url: string): string {
  const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)\//);
  if (match) return `https://lh3.googleusercontent.com/d/${match[1]}=s0`;
  const match2 = url.match(/[?&]id=([^&]+)/);
  if (match2 && url.includes("drive.google.com"))
    return `https://lh3.googleusercontent.com/d/${match2[1]}=s0`;
  return url;
}

function isImageUrl(url: string): boolean {
  if (isLocalPath(url)) return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
  if (/\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url)) return true;
  if (url.includes("lh3.googleusercontent.com/d/")) return true;
  if (url.includes("drive.google.com")) return true;
  return false;
}

function getViewUrl(certificateUrl: string, directUrl: string): string {
  if (certificateUrl.includes("drive.google.com")) return certificateUrl;
  return directUrl;
}

export function AchievementFilter({ items }: { items: Achievement[] }) {
  const [active, setActive] = useState<FilterKey>("all");
  const [year, setYear] = useState<string>("all");

  const years = Array.from(
    new Set(items.map((item) => item.year).filter(Boolean))
  ).sort((a, b) => b.localeCompare(a));

  const filtered = items.filter(
    (a) =>
      (active === "all" || a.category === active) &&
      (year === "all" || a.year === year)
  );

  function renderThumbnail(a: Achievement) {
    if (!a.certificate_url) return null;

    const viewUrl = isLocalPath(a.certificate_url)
      ? storagePublicUrl(a.certificate_url)
      : a.certificate_url;
    const directUrl = toDirectUrl(viewUrl);

    if (isPdfUrl(a.certificate_url)) {
      return (
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block aspect-[16/10] overflow-hidden border-b border-border bg-surface-2"
        >
          <PDFThumbnail url={directUrl} className="h-full w-full" />
        </a>
      );
    }

    if (isImageUrl(a.certificate_url)) {
      return (
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block aspect-[16/10] overflow-hidden border-b border-border bg-surface-2"
        >
          <Image
            src={directUrl}
            alt={a.title}
            width={600}
            height={400}
            unoptimized={!isTrustedImageHost(directUrl)}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        </a>
      );
    }

    return (
      <a
        href={viewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex aspect-[16/10] items-center justify-center gap-2 border-b border-border bg-surface-2 text-muted transition-colors hover:text-accent"
      >
        <FileText size={22} />
        <span className="text-xs font-semibold">View certificate</span>
        <ExternalLink size={12} />
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActive(f.key)}
            aria-pressed={active === f.key}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors duration-150",
              active === f.key
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground"
            )}
          >
            {f.label}
          </button>
        ))}

        {years.length > 1 && (
          <>
            <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
            <button
              type="button"
              onClick={() => setYear("all")}
              aria-pressed={year === "all"}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors duration-150",
                year === "all"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground"
              )}
            >
              All years
            </button>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                aria-pressed={year === y}
                className={cn(
                  "rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition-colors duration-150",
                  year === y
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground"
                )}
              >
                {y}
              </button>
            ))}
          </>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {filtered.map((a) => (
            <article
              key={a.id}
              className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface hover:border-foreground/25"
            >
              {renderThumbnail(a)}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <AchievementBadge category={a.category} />
                  <span className="font-mono text-[11px] text-muted">
                    {a.year}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-[15px] font-bold leading-snug tracking-tight text-foreground">
                  {a.title}
                </h3>
                {a.event && (
                  <p className="mt-1 text-[13px] text-muted">{a.event}</p>
                )}
                {a.description && (
                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
                    {a.description}
                  </p>
                )}
                {a.certificate_url && (
                  <a
                    href={getViewUrl(
                      a.certificate_url,
                      isLocalPath(a.certificate_url)
                        ? storagePublicUrl(a.certificate_url)
                        : a.certificate_url
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-xs font-semibold text-foreground transition-colors hover:text-accent"
                  >
                    <ExternalLink size={12} />
                    View certificate
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center text-sm text-muted">
          Nothing matches these filters yet.
        </p>
      )}
    </div>
  );
}
