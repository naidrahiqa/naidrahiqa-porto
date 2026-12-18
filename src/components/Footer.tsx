import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SocialIcon } from "@/components/SocialIcon";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/projects/school/xii/pkl", label: "Journal" },
  { href: "/achievements", label: "Achievements" },
  { href: "/contact", label: "Contact" },
];

export default async function Footer() {
  const supabase = await createClient();
  const { data: contacts } = await supabase
    .from("contacts")
    .select("*")
    .order("sort_order");

  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <p className="font-display text-sm font-bold tracking-tight text-foreground">
              naidrahiqa
            </p>
            <p className="mt-1 text-xs text-muted">
              Faqih Ardian Syah · Jepara, Indonesia
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Open to collaborate
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid w-fit grid-cols-2 gap-x-10 gap-y-2.5 text-sm sm:grid-cols-3 md:grid-cols-2"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="w-fit text-muted transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 md:flex-col md:items-end md:gap-3">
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
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-4 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Faqih Ardian Syah</p>
          <p>Built with Next.js &amp; Supabase</p>
        </div>
      </div>
    </footer>
  );
}

export const revalidate = 3600;
