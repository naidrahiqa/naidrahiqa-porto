import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SocialLink } from "@/components/SocialIcon";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Faqih Ardian Syah for collaborations, questions, or technical discussions.",
};

const DETAILS = [
  ["Based in", "Jepara, Indonesia"],
  ["Focus", "Kernel, IoT, security"],
  ["Status", "Open to collaborate"],
];

export default async function ContactPage() {
  const supabase = await createClient();

  const { data: contacts } = await supabase
    .from("contacts")
    .select("*")
    .order("sort_order");

  return (
    <div className="flex flex-col gap-12 pt-12 sm:pt-16">
      <header className="max-w-2xl">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.035em] text-foreground sm:text-6xl">
          Let&apos;s <span className="text-accent">connect</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
          Reach out for collaborations, questions, or just to talk about Linux
          kernels, IoT telemetry, and CTF challenges.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h2 className="mb-5 font-display text-lg font-bold tracking-tight text-foreground">
            Send a message
          </h2>
          <ContactForm />
        </div>

        <div className="flex flex-col gap-8">
          <div>
            <h2 className="mb-5 font-display text-lg font-bold tracking-tight text-foreground">
              Find me online
            </h2>
            <div className="flex flex-col gap-3">
              {contacts && contacts.length > 0 ? (
                contacts.map((c) => (
                  <SocialLink
                    key={c.id}
                    platform={c.platform}
                    handle={c.handle}
                    url={c.url}
                  />
                ))
              ) : (
                <p className="rounded-2xl border border-dashed border-border bg-surface/50 p-6 text-[13px] text-muted">
                  Social links are not configured yet.
                </p>
              )}
            </div>
          </div>

          <dl className="flex flex-col">
            {DETAILS.map(([key, value]) => (
              <div
                key={key}
                className="flex items-baseline justify-between gap-4 border-t border-border py-3.5"
              >
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {key}
                </dt>
                <dd className="text-[13px] font-medium text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
