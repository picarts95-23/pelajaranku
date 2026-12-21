import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type ExpandableTextProps = {
  children: string;
  className?: string;
  lines?: 2 | 3;
};

/** Keeps secondary copy compact on phones without hiding it permanently. */
export function ExpandableText({ children, className, lines = 2 }: ExpandableTextProps) {
  const { lang } = useLang();
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const id = useId();

  useEffect(() => {
    if (expanded) return;
    const element = textRef.current;
    if (!element) return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children, expanded]);

  const moreLabel = lang === "id" ? "Lihat selengkapnya" : lang === "ar" ? "عرض المزيد" : "Show more";
  const lessLabel = lang === "id" ? "Sembunyikan rincian" : lang === "ar" ? "إخفاء التفاصيل" : "Hide details";

  return (
    <div className={cn("min-w-0", className)}>
      <p
        ref={textRef}
        id={id}
        className={cn(
          "whitespace-pre-line",
          !expanded && (lines === 3 ? "line-clamp-3" : "line-clamp-2"),
          "sm:line-clamp-none",
        )}
      >
        {children}
      </p>
      {(overflows || expanded) && (
        <button
          type="button"
          className="mt-1 inline-flex min-h-9 items-center gap-1 rounded-lg py-1 text-start text-xs font-bold text-primary-ink underline decoration-primary/30 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? lessLabel : moreLabel}
          {expanded ? <ChevronUp className="size-3.5 shrink-0" /> : <ChevronDown className="size-3.5 shrink-0" />}
        </button>
      )}
    </div>
  );
}
