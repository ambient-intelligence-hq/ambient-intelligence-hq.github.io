import { cn } from "../lib/utils";

// The Ambient brand mark in a ring-framed chip: the assistant's identity
// (message avatars + headers). Drawn in currentColor so it follows the theme.
export function AmbientMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-foreground ring-1 ring-border",
        className
      )}
    >
      <svg viewBox="0 0 192 192" aria-label="Ambient" role="img" className="size-[62%] fill-current">
        <circle cx="96" cy="44" r="10" />
        <path d="M89 58 24 152 70 144Z" />
        <path d="m103 58 18 86 47 8Z" />
      </svg>
    </div>
  );
}
