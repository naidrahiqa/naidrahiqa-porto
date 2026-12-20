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
    <div className="flex flex-col gap-12 pb-12 pt-12 sm:gap-[52px] sm:pb-[22px] sm:pt-[54px]">
      <header>
        <h1 className="font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
          Let&apos;s connect
        </h1>
        <p className="mt-3.5 max-w-[480px] text-[15px] leading-6 text-muted">
          Reach out for collaborations, questions, or just to talk about Linux
          kernels, IoT telemetry, and CTF challenges.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,540px)_400px] lg:justify-between lg:gap-0">
        <div>
          <h2 className="mb-6 font-display text-[20px] font-bold leading-6 tracking-[-0.015em] text-foreground">
            Send a message
          </h2>
          <ContactForm />
        </div>

        <div>
          <h2 className="mb-6 font-display text-[20px] font-bold leading-6 tracking-[-0.015em] text-foreground">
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

          <dl className="mt-[46px] flex flex-col">
            {DETAILS.map(([key, value]) => (
              <div
                key={key}
                className="flex h-[42px] items-center justify-between gap-4 border-t border-border last:h-[43px] last:border-b"
              >
                <dt className="font-mono text-[9.5px] font-medium uppercase leading-[13px] tracking-[0.08em] text-muted">
                  {key}
                </dt>
                <dd className="text-[13px] font-semibold leading-4 text-foreground">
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
