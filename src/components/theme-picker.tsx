import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { THEMES, normalizeTheme, useAppTheme } from "@/lib/app-theme";
import { useLang } from "@/lib/i18n";

export function ThemePicker() {
  const { theme, setTheme } = useAppTheme();
  const { lang } = useLang();
  const label = lang === "ar" ? "اختر المظهر" : lang === "en" ? "Choose color theme" : "Pilih tema warna";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label={label} title={label} className="size-11 shrink-0 rounded-full">
          <Palette className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={12} className="w-60 max-w-[calc(100vw-24px)] rounded-2xl p-2 shadow-soft">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(value) => setTheme(normalizeTheme(value))}>
          {THEMES.map((option) => (
            <DropdownMenuRadioItem key={option.id} value={option.id} className="min-h-11 cursor-pointer gap-3 rounded-xl pr-3 font-semibold">
              <span aria-hidden="true" className={`theme-swatch theme-swatch-${option.id} size-6 shrink-0 rounded-full border border-foreground/20`} />
              {option.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}