import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const PREFIX = "pelajaranku:collapse:";

/** Open/closed state remembered per browser (localStorage), read after mount to avoid SSR mismatch. */
export function useCollapsed(key: string, defaultOpen = true) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    try {
      const v = localStorage.getItem(PREFIX + key);
      if (v !== null) setOpen(v === "1");
    } catch { /* private mode */ }
  }, [key]);
  const toggle = () => setOpen((o) => {
    const n = !o;
    try { localStorage.setItem(PREFIX + key, n ? "1" : "0"); } catch { /* ignore */ }
    return n;
  });
  return [open, toggle] as const;
}

export function CollapseButton({ open, onToggle, label }: { open: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={label}
      className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronDown className={cn("size-5 transition-transform", !open && "-rotate-90")} />
    </button>
  );
}

/** Count pill that never wraps its digits ("200" stays on one line). */
export function CountPill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 min-w-6 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-destructive px-2 text-xs font-bold leading-none text-on-color", className)}>
      {children}
    </span>
  );
}
