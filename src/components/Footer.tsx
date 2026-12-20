export default function Footer() {
  return (
    <footer className="mt-auto">
      <div className="mx-auto w-full max-w-[1088px] px-5 sm:px-8">
        <div className="border-t border-border pt-[27px] pb-12 sm:pb-[69px]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-0">
            <div>
              <p className="font-display text-sm font-bold leading-[17px] tracking-[-0.02em] text-foreground">
                naidrahiqa
              </p>
              <p className="mt-[7px] text-xs leading-[15px] text-muted">
                Faqih Ardian Syah · Jepara, Indonesia
              </p>
            </div>
            <p className="font-mono text-[11px] leading-[15px] text-muted sm:mt-[10px] sm:pr-[15px]">
              © {new Date().getFullYear()} Faqih Ardian Syah
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
