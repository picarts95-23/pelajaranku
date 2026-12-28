import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { THEMES, normalizeTheme, useAppTheme } from "@/lib/app-theme";
import { LANG_OPTIONS, useLang } from "@/lib/i18n";
import { useSemester } from "@/lib/semester";

/** Satu ikon pengaturan: semester, tema warna, dan bahasa (menggantikan tiga kontrol terpisah di bilah atas). */
export function HeaderSettings() {
  const { theme, setTheme } = useAppTheme();
  const { lang, setLang } = useLang();
  const { semester, setSemester, semesters } = useSemester();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Pengaturan tampilan" title="Semester, tema, bahasa" className="relative size-10 shrink-0 rounded-full">
          <SlidersHorizontal className="size-5" />
          {semester && <span className="absolute -bottom-1 -right-1 rounded-full bg-primary px-1 text-[9px] font-bold leading-4 text-primary-foreground">S{semester.replace(/\D/g, "") || "1"}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={12} className="max-h-[80vh] w-64 max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl p-2 shadow-soft">
        {semesters.length > 0 && (
          <>
            <DropdownMenuLabel>📅 Semester</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={semester} onValueChange={setSemester}>
              {semesters.map((s) => <DropdownMenuRadioItem key={s} value={s} className="min-h-10 cursor-pointer rounded-xl font-semibold">{s}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuLabel>🎨 Tema warna</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(normalizeTheme(v))}>
          {THEMES.map((o) => (
            <DropdownMenuRadioItem key={o.id} value={o.id} className="min-h-10 cursor-pointer gap-3 rounded-xl pr-3 font-semibold">
              <span aria-hidden="true" className={`theme-swatch theme-swatch-${o.id} size-5 shrink-0 rounded-full border border-foreground/20`} />
              {o.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>🌐 Bahasa</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as any)}>
          {LANG_OPTIONS.map((o) => <DropdownMenuRadioItem key={o.code} value={o.code} className="min-h-10 cursor-pointer rounded-xl font-semibold">{o.native}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
