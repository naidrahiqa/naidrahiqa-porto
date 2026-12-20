import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CLASS_LEVELS, slugify } from "@/lib/utils";
import { isPklSubjectSlug, PKL_DEFAULT_CLASS } from "@/lib/pkl";
import { SchoolSubjectFilter } from "@/components/SchoolSubjectFilter";
import type { Project } from "@/lib/types";

export async function generateStaticParams() {
  return CLASS_LEVELS.map((cls) => ({ class: cls }));
}

export const metadata: Metadata = {
  title: "School Projects",
  description: "School projects per class - Naidrahiqa",
};

export default async function SchoolClassPage({
  params,
}: PageProps<"/projects/school/[class]">) {
  const { class: cls } = await params;
  if (!CLASS_LEVELS.includes(cls as (typeof CLASS_LEVELS)[number])) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("category", "school")
    .eq("class_level", cls)
    .order("sort_order", { ascending: true });

  const items = (data ?? []) as Project[];
  const pklItems = items.filter((item) => isPklSubjectSlug(item.subject));
  const showPklBanner = cls === PKL_DEFAULT_CLASS || pklItems.length > 0;

  if (items.length === 0 && !showPklBanner) {
    return (
      <div className="flex flex-col pb-8 pt-12 sm:pt-14">
        <Link
          href="/projects"
          className="inline-flex w-fit items-center text-sm leading-[18px] text-muted transition-colors hover:text-foreground"
        >
          ← Projects
        </Link>
        <header className="mt-7">
          <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
            Kelas {cls.toUpperCase()}
          </h1>
        </header>
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface/50 p-10 text-center">
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada proyek untuk Kelas {cls.toUpperCase()}
          </p>
          <p className="mt-1.5 text-[13px] leading-[21px] text-muted">
            Proyek sekolah untuk kelas ini akan segera diunggah.
          </p>
          <Link
            href="/projects"
            className="mt-5 inline-flex h-10 items-center rounded-full bg-foreground px-5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            Lihat Projects lainnya
          </Link>
        </div>
      </div>
    );
  }

  const groups: { name: string; items: Project[] }[] = [];
  const bySubject = new Map<string, Project[]>();
  const unfiled: Project[] = [];

  for (const item of items) {
    if (item.subject) {
      const key = slugify(item.subject);
      if (!bySubject.has(key)) bySubject.set(key, []);
      bySubject.get(key)!.push(item);
    } else {
      unfiled.push(item);
    }
  }

  for (const [, list] of bySubject) {
    groups.push({ name: list[0].subject, items: list });
  }
  groups.sort((a, b) => a.name.localeCompare(b.name));

  if (unfiled.length > 0) {
    groups.push({ name: "Lainnya", items: unfiled });
  }

  const regularGroups = groups.filter((g) => !isPklSubjectSlug(g.name));
  const subjectGroupList = regularGroups.map((g) => ({
    name: g.name,
    itemCount: g.items.length,
  }));

  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <Link
        href="/projects/school"
        className="inline-flex w-fit items-center text-sm leading-[18px] text-muted transition-colors hover:text-foreground"
      >
        ← School
      </Link>

      <header className="mt-7">
        <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          Kelas {cls.toUpperCase()}
        </h1>
        <p className="mt-3.5 max-w-[560px] text-[15px] leading-6 text-muted">
          Showcase tugas, praktikum, dan dokumentasi kegiatan belajar Kelas{" "}
          {cls.toUpperCase()}.
        </p>
        <p className="mt-3 font-mono text-[11px] leading-[15px] text-muted">
          {regularGroups.length} mapel · {items.length - pklItems.length}{" "}
          showcase
        </p>
      </header>

      {showPklBanner && (
        <Link
          href={`/projects/school/${cls}/pkl`}
          className="group mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-[18px] transition-colors duration-200 hover:border-foreground/25 sm:min-h-24 sm:flex-row sm:items-center sm:gap-6"
        >
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-fill font-mono text-[9px] font-semibold leading-none tracking-[0.02em] text-accent">
              PKL
            </span>
            <div className="min-w-0">
              <p className="text-xs leading-4 text-muted">
                Kelas {cls.toUpperCase()} · {pklItems.length} catatan
              </p>
              <h2 className="mt-1 font-display text-[17px] font-bold leading-[21px] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent">
                Jurnal Kegiatan PKL
              </h2>
              <p className="mt-1 truncate text-xs leading-4 text-muted">
                Catatan mingguan kegiatan lapangan, instalasi, dan pembelajaran
                teknis selama Praktik Kerja Lapangan.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-foreground">
            Lihat jurnal
            <span
              aria-hidden
              className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        </Link>
      )}

      {subjectGroupList.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-2.5">
            <h2 className="font-display text-[28px] font-bold leading-[32px] tracking-[-0.025em] text-foreground">
              Mata pelajaran
            </h2>
            <span className="font-mono text-[11px] leading-[15px] text-muted">
              {subjectGroupList.length} subjects
            </span>
          </div>
          <div className="mt-6">
            <SchoolSubjectFilter currentClass={cls} groups={subjectGroupList} />
          </div>
        </section>
      )}
    </div>
  );
}
