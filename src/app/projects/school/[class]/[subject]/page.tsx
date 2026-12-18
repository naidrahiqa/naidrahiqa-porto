import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CLASS_LEVELS, formatDate, slugify } from "@/lib/utils";
import { isPklSubjectSlug } from "@/lib/pkl";
import { ProjectCard } from "@/components/cards";
import { PklTimeline } from "@/components/PklTimeline";
import type { Project } from "@/lib/types";

const PKL_ATTENDANCE = {
  presentDays: 16,
  permittedDays: 0,
  sickDays: 0,
  absentDays: 0,
  asOf: "18 Desember 2026",
};

export async function generateMetadata({
  params,
}: PageProps<"/projects/school/[class]/[subject]">): Promise<Metadata> {
  const { class: cls, subject } = await params;

  if (isPklSubjectSlug(subject)) {
    return {
      title: `Jurnal Kegiatan PKL - Kelas ${cls?.toUpperCase()}`,
      description: `Jurnal mingguan dan dokumentasi kegiatan Praktik Kerja Lapangan (PKL) Kelas ${cls?.toUpperCase()} - Naidrahiqa`,
    };
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("subject")
    .eq("published", true)
    .eq("category", "school")
    .eq("class_level", cls);

  const matched = data?.find(
    (p) => (p.subject ? slugify(p.subject) : "lainnya") === subject
  );

  const displayName =
    subject === "lainnya"
      ? "Lainnya"
      : (matched?.subject || subject.toUpperCase());

  return {
    title: `${displayName} - Kelas ${cls?.toUpperCase()}`,
    description: `Proyek ${displayName} kelas ${cls?.toUpperCase()} - Naidrahiqa`,
  };
}

export default async function SchoolSubjectPage({
  params,
}: PageProps<"/projects/school/[class]/[subject]">) {
  const { class: cls, subject } = await params;
  if (!CLASS_LEVELS.includes(cls as (typeof CLASS_LEVELS)[number])) notFound();

  const isPkl = isPklSubjectSlug(subject);

  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("category", "school")
    .eq("class_level", cls)
    .order("sort_order", { ascending: true });

  const items = ((data ?? []) as Project[]).filter((p) => {
    if (isPkl) {
      return isPklSubjectSlug(p.subject);
    }
    return (
      (p.subject ? slugify(p.subject) : "lainnya") === subject ||
      (!p.subject && subject === "lainnya")
    );
  });

  if (!isPkl && items.length === 0) notFound();

  if (isPkl) {
    const latestUpdate =
      items.length > 0
        ? items.reduce((latest, item) =>
            item.created_at > latest ? item.created_at : latest
          , items[0].created_at)
        : null;

    return (
      <div className="flex flex-col gap-10 pt-12 sm:pt-16">
        <Link
          href={`/projects/school/${cls}`}
          className="inline-flex w-fit items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={14} />
          Kelas {cls.toUpperCase()}
        </Link>

        <header className="max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-5xl">
            Jurnal kegiatan <span className="text-accent">PKL</span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
            Catatan mingguan kegiatan di lapangan, dokumentasi teknis, serta
            pengalaman yang dipelajari selama menjalani Praktik Kerja Lapangan.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-5 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Total catatan
              </dt>
              <dd className="mt-1.5 font-display text-lg font-bold text-foreground">
                {items.length} catatan
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Hari hadir
              </dt>
              <dd className="mt-1.5 font-display text-lg font-bold text-foreground">
                {PKL_ATTENDANCE.presentDays} hari
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Izin / sakit / alpa
              </dt>
              <dd className="mt-1.5 font-display text-lg font-bold text-foreground">
                {PKL_ATTENDANCE.permittedDays +
                  PKL_ATTENDANCE.sickDays +
                  PKL_ATTENDANCE.absentDays}{" "}
                hari
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Update terakhir
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-foreground">
                {latestUpdate ? formatDate(latestUpdate) : "Belum ada postingan"}
              </dd>
            </div>
          </dl>
          <p className="mt-2.5 font-mono text-[10px] text-muted">
            Kehadiran dari daftar hadir PKL per {PKL_ATTENDANCE.asOf}.
          </p>
        </header>

        <PklTimeline items={items} />
      </div>
    );
  }

  const displayName =
    subject === "lainnya" ? "Lainnya" : (items[0].subject || subject);

  return (
    <div className="flex flex-col gap-10 pt-12 sm:pt-16">
      <Link
        href={`/projects/school/${cls}`}
        className="inline-flex w-fit items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={14} />
        Kelas {cls.toUpperCase()}
      </Link>

      <header className="max-w-2xl">
        <p className="text-xs text-muted">
          Kelas {cls.toUpperCase()} · mapel
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {displayName}
        </h1>
        <p className="mt-3 text-sm text-muted">{items.length} showcase</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </div>
  );
}
