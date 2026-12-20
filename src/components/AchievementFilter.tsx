"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText } from "lucide-react";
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

const PILL_BASE =
  "inline-flex h-[30px] items-center gap-1.5 rounded-full border px-3.5 text-[11.5px] font-medium leading-none transition-colors duration-150";
const PILL_ACTIVE = "border-foreground bg-foreground text-background";
const PILL_IDLE =
  "border-border bg-surface text-muted hover:border-foreground/30 hover:text-foreground";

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

  function countFor(key: FilterKey) {
    return key === "all"
      ? items.filter((a) => year === "all" || a.year === year).length
      : items.filter(
          (a) =>
            a.category === key && (year === "all" || a.year === year)
        ).length;
  }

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
          className="block h-[132px] overflow-hidden border-b border-border bg-surface-2"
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
          className="block h-[132px] overflow-hidden border-b border-border bg-surface-2"
        >
          <Image
            src={directUrl}
            alt={a.title}
            width={600}
            height={400}
            unoptimized={!isTrustedImageHost(directUrl)}
            className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
          />
        </a>
      );
    }

    return (
      <a
        href={viewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-[132px] items-center justify-center gap-2 border-b border-border bg-surface-2 text-muted transition-colors hover:text-accent"
      >
        <FileText size={20} />
        <span className="text-xs font-medium">View certificate</span>
        <span aria-hidden className="text-sm leading-none">
          ↗
        </span>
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
            className={cn(PILL_BASE, active === f.key ? PILL_ACTIVE : PILL_IDLE)}
          >
            {f.label}
            <span
              className={cn(
                "font-mono text-[10px] font-normal",
                active === f.key ? "opacity-75" : "opacity-60"
              )}
            >
              {countFor(f.key)}
            </span>
          </button>
        ))}

        {years.length > 1 && (
          <>
            <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() =>
                  setYear((current) => (current === y ? "all" : y))
                }
                aria-pressed={year === y}
                className={cn(
                  PILL_BASE,
                  "font-mono text-[11px]",
                  year === y ? PILL_ACTIVE : PILL_IDLE
                )}
              >
                {y}
              </button>
            ))}
          </>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {filtered.map((a) => {
            const viewUrl = a.certificate_url
              ? isLocalPath(a.certificate_url)
                ? storagePublicUrl(a.certificate_url)
                : a.certificate_url
              : null;
            const directUrl = viewUrl ? toDirectUrl(viewUrl) : null;

            return (
              <article
                key={a.id}
                className="card-lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface hover:border-foreground/25"
              >
                {renderThumbnail(a)}
                <div className="flex flex-1 flex-col p-5 pt-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <AchievementBadge category={a.category} />
                    <span className="font-mono text-[11px] leading-[14px] text-muted">
                      {a.year}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[15px] font-semibold leading-[19px] tracking-tight text-foreground transition-colors group-hover:text-accent">
                    {a.title}
                  </h3>
                  {a.event && (
                    <p className="mt-1.5 text-xs leading-4 text-muted">
                      {a.event}
                    </p>
                  )}
                  {a.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-[19px] text-muted">
                      {a.description}
                    </p>
                  )}
                  {viewUrl && directUrl && (
                    <a
                      href={getViewUrl(a.certificate_url!, directUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-[11.5px] font-semibold leading-[15px] text-foreground transition-colors hover:text-accent"
                    >
                      <span aria-hidden>↗</span>
                      View certificate
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center text-sm text-muted">
          Nothing matches these filters yet.
        </p>
      )}
    </div>
  );
}
