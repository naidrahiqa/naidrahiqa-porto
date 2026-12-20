import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
        ? items.reduce(
            (latest, item) =>
              item.created_at > latest ? item.created_at : latest,
            items[0].created_at
          )
        : null;

    return (
      <div className="flex flex-col pb-8 pt-12 sm:pt-14">
        <Link
          href={`/projects/school/${cls}`}
          className="inline-flex w-fit items-center text-sm leading-[18px] text-muted transition-colors hover:text-foreground"
        >
          ← Kelas {cls.toUpperCase()}
        </Link>

        <header className="mt-7">
          <p className="font-mono text-[11px] uppercase leading-[15px] tracking-[0.08em] text-accent">
            PKL · Kelas {cls.toUpperCase()}
          </p>
          <h1 className="mt-2 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
            Jurnal kegiatan PKL
          </h1>
          <p className="mt-3.5 max-w-[610px] text-[15px] leading-6 text-muted">
            Catatan mingguan kegiatan di lapangan, dokumentasi teknis, serta
            pengalaman yang dipelajari selama menjalani Praktik Kerja Lapangan.
          </p>

          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-5 sm:grid-cols-4 sm:gap-y-0">
            <div>
              <dd className="tnum font-display text-[32px] font-bold leading-9 tracking-[-0.015em] text-foreground">
                {items.length}
              </dd>
              <dt className="mt-1 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                Total catatan
              </dt>
            </div>
            <div>
              <dd className="tnum font-display text-[32px] font-bold leading-9 tracking-[-0.015em] text-foreground">
                {PKL_ATTENDANCE.presentDays}
              </dd>
              <dt className="mt-1 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                Hari hadir
              </dt>
            </div>
            <div>
              <dd className="tnum font-display text-[32px] font-bold leading-9 tracking-[-0.015em] text-foreground">
                {PKL_ATTENDANCE.permittedDays +
                  PKL_ATTENDANCE.sickDays +
                  PKL_ATTENDANCE.absentDays}
              </dd>
              <dt className="mt-1 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                Izin / sakit / alpa
              </dt>
            </div>
            <div>
              <dd className="font-display text-[20px] font-bold leading-9 tracking-[-0.01em] text-foreground sm:text-[22px]">
                {latestUpdate ? formatDate(latestUpdate) : "Belum ada"}
              </dd>
              <dt className="mt-1 font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.1em] text-muted">
                Update terakhir
              </dt>
            </div>
          </dl>
          <p className="mt-2.5 font-mono text-[10px] leading-[14px] text-muted">
            Kehadiran dari daftar hadir PKL per {PKL_ATTENDANCE.asOf}.
          </p>
        </header>

        <div className="mt-10">
          <PklTimeline items={items} />
        </div>
      </div>
    );
  }

  const displayName =
    subject === "lainnya" ? "Lainnya" : (items[0].subject || subject);

  return (
    <div className="flex flex-col pb-8 pt-12 sm:pt-14">
      <Link
        href={`/projects/school/${cls}`}
        className="inline-flex w-fit items-center text-sm leading-[18px] text-muted transition-colors hover:text-foreground"
      >
        ← Kelas {cls.toUpperCase()}
      </Link>

      <header className="mt-7">
        <p className="font-mono text-[11px] uppercase leading-[15px] tracking-[0.08em] text-accent">
          Kelas {cls.toUpperCase()} · Mapel
        </p>
        <h1 className="mt-2 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          {displayName}
        </h1>
        <p className="mt-3.5 text-[15px] leading-6 text-muted">
          {items.length} showcase tugas dan praktikum pada mata pelajaran ini.
        </p>
      </header>

      <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </div>
  );
}
