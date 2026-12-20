"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const FIELD_CLASS =
  "w-full rounded-xl border border-border bg-surface px-[18px] text-[13px] leading-4 text-foreground placeholder:text-muted transition-colors focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/15";

const LABEL_CLASS = "mb-[7px] block text-xs font-medium leading-[15px] text-foreground";

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setError("All fields are required");
      setSending(false);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to send");
      }

      setSent(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-surface p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-fill text-accent">
          <Check size={20} />
        </div>
        <div>
          <p className="font-display text-lg font-bold text-foreground">
            Message sent
          </p>
          <p className="mt-1 text-sm text-muted">
            I&apos;ll get back to you as soon as possible.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-1 text-xs font-semibold text-accent hover:underline"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
      <div>
        <label htmlFor="name" className={LABEL_CLASS}>
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={100}
          placeholder="Your name"
          className={cn(FIELD_CLASS, "h-11")}
        />
      </div>

      <div>
        <label htmlFor="email" className={LABEL_CLASS}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={200}
          placeholder="you@example.com"
          className={cn(FIELD_CLASS, "h-11")}
        />
      </div>

      <div>
        <label htmlFor="message" className={LABEL_CLASS}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={2000}
          rows={5}
          placeholder="Tell me about your project, question, or just say hi..."
          className={cn(FIELD_CLASS, "block min-h-[138px] resize-none py-4")}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className={cn(
          "inline-flex h-[46px] w-fit items-center justify-center rounded-full bg-foreground px-8",
          "text-sm font-semibold text-background",
          "transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 active:scale-[0.98]",
          "disabled:pointer-events-none disabled:opacity-50"
        )}
      >
        {sending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
