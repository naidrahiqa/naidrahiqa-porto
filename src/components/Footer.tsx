import { createClient } from "@/lib/supabase/server";
import { SocialIcon } from "@/components/SocialIcon";

export default async function Footer() {
  const supabase = await createClient();
  const { data: contacts } = await supabase
    .from("contacts")
    .select("*")
    .order("sort_order");

  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-sm font-bold tracking-tight text-foreground">
            naidrahiqa
          </p>
          <p className="mt-1 text-xs text-muted">
            Faqih Ardian Syah · Jepara, Indonesia
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {contacts?.map((c) => (
            <a
              key={c.id}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${c.platform} - ${c.handle}`}
              aria-label={`${c.platform} - ${c.handle}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:text-foreground"
            >
              <SocialIcon platform={c.platform} size={15} />
            </a>
          ))}
        </div>

        <p className="font-mono text-[11px] text-muted">
          © {new Date().getFullYear()} Faqih Ardian Syah
        </p>
      </div>
    </footer>
  );
}

export const revalidate = 3600;
