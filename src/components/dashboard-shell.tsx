import { SemesterBar } from "@/lib/semester";
import { HeaderSettings } from "@/components/header-settings";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LogOut, Compass, LayoutDashboard, BookOpen, Users, ScrollText, CalendarCheck,
  NotebookPen, CalendarDays, Database, Trophy, Sword, GraduationCap, Award, Menu, X, UserCircle2, History,
  Library, BarChart3, ArrowLeft, BookOpenCheck, Megaphone, Inbox, HelpCircle, Sparkles, Gamepad2, Home } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { AiAssistant } from "@/components/ai-assistant";
import { useAuth } from "@/lib/auth-context";
import { useLang, type Key } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ExpandableText } from "@/components/expandable-text";
import { resolveAvatar } from "@/lib/character-roster";
import { supabase } from "@/integrations/supabase/client";
import { useUnseenCount } from "@/lib/notifications";

type NavItem = { to: string; key: Key; icon: React.ComponentType<{ className?: string }> };

const GURU_NAV: NavItem[] = [
  { to: "/dashboard/guru", key: "navDashboard", icon: LayoutDashboard },
  { to: "/guru/kelas", key: "navClasses", icon: BookOpen },
  { to: "/guru/siswa", key: "navStudents", icon: Users },
  { to: "/guru/mapel", key: "navSubjects", icon: Library },
  { to: "/guru/rpp", key: "navRPP", icon: NotebookPen },
  { to: "/guru/tugas", key: "navAssignments", icon: ScrollText },
  { to: "/guru/rekap", key: "navRecap", icon: BarChart3 },
  { to: "/guru/presensi", key: "navAttendance", icon: CalendarCheck },
  { to: "/guru/jurnal", key: "navJournal", icon: NotebookPen },
  { to: "/guru/mutabaah", key: "navMutabaah", icon: BookOpenCheck },
  { to: "/guru/event", key: "navEvents", icon: CalendarDays },
  { to: "/guru/pengumuman", key: "navAnnouncements", icon: Megaphone },
  { to: "/guru/permintaan", key: "navTaskRequests", icon: Inbox },
  { to: "/guru/bank-soal", key: "navQuestionBank", icon: Database },
  { to: "/guru/latihan-ai", key: "navAiPractice", icon: Sparkles },
  { to: "/guru/gamifikasi", key: "navGamification", icon: Trophy },
  { to: "/game-belajar", key: "navGame", icon: Gamepad2 },
  { to: "/guru/profil", key: "navProfile", icon: UserCircle2 },
  { to: "/panduan", key: "navGuide", icon: HelpCircle },
];

const SISWA_NAV: NavItem[] = [
  { to: "/dashboard/siswa", key: "navDashboard", icon: LayoutDashboard },
  { to: "/siswa/kelas", key: "myClasses", icon: BookOpen },
  { to: "/siswa/mapel", key: "navSubjects", icon: Library },
  { to: "/siswa/tugas", key: "navMyQuests", icon: Sword },
  { to: "/siswa/latihan-ai", key: "navAiPractice", icon: Sparkles },
  { to: "/siswa/mutabaah", key: "navMutabaah", icon: BookOpenCheck },
  { to: "/siswa/event", key: "navEvents", icon: CalendarDays },
  { to: "/siswa/pengumuman", key: "navAnnouncements", icon: Megaphone },
  { to: "/siswa/permintaan", key: "navTaskRequests", icon: Inbox },
  { to: "/siswa/nilai", key: "navGrades", icon: GraduationCap },
  { to: "/siswa/badge", key: "navBadges", icon: Award },
  { to: "/siswa/riwayat", key: "navHistory", icon: History },
  { to: "/siswa/leaderboard", key: "leaderboard", icon: Trophy },
  { to: "/game-belajar", key: "navGame", icon: Gamepad2 },
  { to: "/siswa/profil", key: "navProfile", icon: UserCircle2 },
  { to: "/panduan", key: "navGuide", icon: HelpCircle },
];


export function DashboardShell({
  children,
  accent,
}: {
  children: ReactNode;
  accent: "guru" | "siswa";
}) {
  const { profile, role, user, signOut } = useAuth();
  const navigate = useNavigate();
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const nav = accent === "guru" ? GURU_NAV : SISWA_NAV;

  // Student "new since last visit" badges for materials & assignments
  const { data: matList } = useQuery({
    queryKey: ["nav-materials", user?.id], enabled: !!user && accent === "siswa",
    queryFn: async () => (await supabase.from("materials").select("created_at")).data ?? [],
  });
  const { data: tugasList } = useQuery({
    queryKey: ["nav-assignments", user?.id], enabled: !!user && accent === "siswa",
    queryFn: async () => (await supabase.from("assignments").select("created_at")).data ?? [],
  });
  const unseenMaterials = useUnseenCount(user?.id, "materials", matList ?? []);
  const unseenTugas = useUnseenCount(user?.id, "assignments", tugasList ?? []);
  const badgeFor = (to: string) =>
    accent === "siswa" && to === "/siswa/mapel" ? unseenMaterials
      : accent === "siswa" && to === "/siswa/tugas" ? unseenTugas
      : 0;

  const handleLogout = async () => {
    await signOut();
    navigate({ to: "/auth", replace: true });
  };

  const avatarSrc = resolveAvatar(profile as any, role as "guru" | "siswa" | null);

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b-2 border-border bg-card/85 backdrop-blur-lg">
        <div className="dashboard-topbar mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:flex sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Button size="icon" variant="ghost" className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="dashboard-navigation">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
            <Link to={accent === "guru" ? "/dashboard/guru" : "/dashboard/siswa"} aria-label="Beranda" title="Beranda" className="flex items-center gap-2">
              <div className="grid size-9 place-items-center rounded-xl bg-gradient-magic shadow-soft">
                <Home className="size-4 text-primary-foreground" />
              </div>
              <span className="hidden font-display text-lg font-bold sm:inline">
                <span className="text-gradient-magic">Pelajaranku</span>
              </span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <HeaderSettings />
            <Link to={accent === "guru" ? "/guru/profil" : "/siswa/profil"} aria-label={lang === "id" ? "Buka profil" : "Open profile"} className="flex items-center gap-3 rounded-2xl border-2 border-border bg-card p-0.5 shadow-soft transition-colors hover:border-foreground/30 md:px-3 md:py-1.5">
              <div className={cn("grid size-8 shrink-0 place-items-center overflow-hidden rounded-xl ring-2 md:size-10", accent === "guru" ? "ring-guru bg-guru/10" : "ring-siswa bg-siswa/10")}>
                <img src={avatarSrc} alt={profile?.full_name ?? "Avatar"} width={40} height={40} className="size-full object-cover" loading="lazy" />
              </div>
              <div className="hidden min-w-0 max-w-48 leading-tight md:block">
                <div className="text-xs text-muted-foreground">
                  {(role ?? accent) === "guru" ? t("guru") : t("siswa")}
                </div>
                <div className="truncate font-display text-sm font-semibold">{profile?.full_name ?? "—"}</div>
              </div>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout} aria-label={t("logout")} title={t("logout")} className="size-10 shrink-0 rounded-full p-0 md:h-9 md:w-auto md:rounded-xl md:px-3">
              <LogOut className="size-4" /> <span className="hidden md:inline">{t("logout")}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-2 sm:px-4 lg:px-6">
        {/* Sidebar */}
        <aside id="dashboard-navigation" aria-label={lang === "id" ? "Navigasi utama" : "Main navigation"} className={cn(
          "dashboard-sidebar fixed left-0 z-30 flex w-[min(16rem,calc(100vw-2.5rem))] shrink-0 flex-col border-r-2 border-border bg-card p-3 shadow-magic transition-transform lg:sticky lg:w-64 lg:translate-x-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}>
          <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-1">
            {nav.map((item) => {
              const active = pathname === item.to;
              const Icon = item.icon;
              const badge = badgeFor(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-display font-semibold transition-all",
                    active
                      ? accent === "guru"
                        ? "bg-guru text-on-color shadow-soft"
                        : "bg-siswa text-on-color shadow-soft"
                      : "text-foreground/80 hover:bg-muted",
                  )}
                >
                  <Icon className="size-5 shrink-0" /> <span className="min-w-0 flex-1 leading-snug">{t(item.key)}</span>
                  {badge > 0 && (
                    <span className={cn(
                      "grid min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold",
                      active ? "bg-card text-siswa-ink" : "bg-destructive text-on-color",
                    )}>
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {open && <Button aria-label="Tutup menu" variant="ghost" className="fixed inset-0 z-20 h-auto w-full rounded-none bg-foreground/40 hover:bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}

        <main className="dashboard-main min-w-0 flex-1 py-4 sm:py-6">
          {pathname !== (accent === "guru" ? "/dashboard/guru" : "/dashboard/siswa") && (
            <Button
              variant="ghost"
              size="sm"
              className="mb-3"
              onClick={() => navigate({ to: accent === "guru" ? "/dashboard/guru" : "/dashboard/siswa" })}
            >
              <ArrowLeft className="size-4" /> {lang === "id" ? "Kembali ke Dashboard" : "Back to Dashboard"}
            </Button>
          )}
          {children}
        </main>
      </div>

      <footer className="border-t-2 border-border py-6 text-center text-xs text-muted-foreground">
        {accent === "guru"
          ? (lang === "id" ? "Barakallahu fiikum, semoga ilmu yang diajarkan menjadi amal jariyah. ✨" : "May your teaching be a lasting good deed. ✨")
          : (lang === "id" ? "Tetap semangat menuntut ilmu! ✨" : "Stay curious, dear student! ✨")}
      </footer>

      {accent === "guru" && <AiAssistant />}
    </div>
  );
}

export function StatCard({
  icon, label, value, tint, sub,
}: {
  icon: ReactNode; label: string; value: string | number; tint: string; sub?: string;
}) {
  return (
    <div className="h-full rounded-2xl border-2 border-border bg-card p-2.5 shadow-card-rpg sm:p-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className={`grid size-9 shrink-0 place-items-center rounded-lg sm:size-12 sm:rounded-xl ${tint} text-on-color shadow-soft`}>{icon}</div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase leading-snug tracking-wide text-muted-foreground sm:text-xs">{label}</div>
          <div className="font-display text-xl font-bold sm:text-2xl leading-tight tabular-nums">{value}</div>
          {sub && <div className="text-xs leading-snug text-muted-foreground">{sub}</div>}
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title, subtitle, actions,
}: {
  title: string; subtitle?: string; actions?: ReactNode;
}) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const showSemester = SEMESTER_PAGES.some((p) => path === p || path.startsWith(p + "/"));
  return (
    <>
    {showSemester && <SemesterBar />}
    <div className="mb-5 grid min-w-0 grid-cols-1 items-start gap-3 sm:mb-6 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
        {subtitle && <ExpandableText className="mt-1 text-sm text-muted-foreground">{subtitle}</ExpandableText>}
      </div>
      {actions && <div className="flex min-w-0 flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">{actions}</div>}
    </div>
    </>
  );
}

const SEMESTER_PAGES = [
  "/guru/jurnal", "/guru/rekap", "/guru/kelas", "/guru/mapel", "/guru/tugas", "/guru/presensi", "/guru/mutabaah", "/guru/rpp", "/guru/siswa",
  "/guru/bank-soal", "/guru/pengumuman", "/guru/event", "/guru/gamifikasi", "/siswa/tugas", "/siswa/nilai", "/siswa/mutabaah", "/siswa/mapel", "/siswa/event", "/siswa/pengumuman",
];

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground sm:p-10">
      {message}
    </div>
  );
}
