export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto flex w-full max-w-[1088px] flex-col gap-2 px-5 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-10">
        <div>
          <p className="font-display text-sm font-bold tracking-[-0.02em] text-foreground">
            naidrahiqa
          </p>
          <p className="mt-1.5 text-xs text-muted">
            Faqih Ardian Syah · Jepara, Indonesia
          </p>
        </div>
        <p className="text-[11px] text-muted">
          © {new Date().getFullYear()} Faqih Ardian Syah
        </p>
      </div>
    </footer>
  );
}
