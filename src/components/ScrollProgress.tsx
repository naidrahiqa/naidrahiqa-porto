export function ScrollProgress() {
  return (
    <div
      aria-hidden
      className="scroll-progress pointer-events-none fixed left-0 top-0 z-[60] h-0.5 w-full"
    >
      <div className="h-full w-full origin-left scale-x-0 bg-accent" />
    </div>
  );
}
