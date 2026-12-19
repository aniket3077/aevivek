/** Decorative editing-software inspired elements. */

export function KeyframeDiamond({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rotate-45 border border-primary bg-primary/30 ${className}`}
      aria-hidden="true"
    />
  );
}
