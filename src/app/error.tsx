"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-start justify-center gap-6 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
        Error 500
      </p>
      <h1 className="max-w-[18ch] font-display text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-[56px] sm:leading-[62px]">
        Something broke on the way
      </h1>
      <p className="max-w-md text-[15px] leading-6 text-muted">
        An unexpected error stopped this page from rendering. You can retry, or
        head back home.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-[46px] items-center rounded-full bg-foreground px-7 text-sm font-semibold text-background transition-opacity hover:opacity-90 active:scale-[0.98]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-[46px] items-center rounded-full border border-border bg-surface px-7 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 active:scale-[0.98]"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
