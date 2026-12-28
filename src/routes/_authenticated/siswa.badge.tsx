import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, Lock } from "lucide-react";
import { DashboardShell, PageHeader } from "@/components/dashboard-shell";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { BADGE_TIERS, MEDAL, fetchMyBadges, fetchMyStats } from "@/lib/game-api";
import { SUBJECT_LIST } from "@/content/game/subjects";

export const Route = createFileRoute("/_authenticated/siswa/badge")({
  head: () => ({ meta: [{ title: "Badge Siswa · Pelajaranku" },
      { name: "description", content: "Badge Siswa untuk mengelola dan memantau pembelajaran di Pelajaranku." },
      { property: "og:title", content: "Badge Siswa · Pelajaranku" },
      { property: "og:description", content: "Badge Siswa untuk mengelola dan memantau pembelajaran di Pelajaranku." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] }),
  component: SiswaBadgePage,
});

function SiswaBadgePage() {
  const { user, role, loading, profile } = useAuth();
  const navigate = useNavigate();
  const { t, lang } = useLang();

  useEffect(() => { if (!loading && role && role !== "siswa") navigate({ to: role === "admin" ? "/admin" : "/dashboard/guru" }); }, [role, loading, navigate]);

  const { data: badges = [] } = useQuery({
    queryKey: ["badges-all"], queryFn: async () => (await supabase.from("badges").select("*").order("xp_requirement")).data ?? [],
  });

  const { data: earned = [] } = useQuery({
    queryKey: ["my-badges", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("user_badges").select("badge_id").eq("user_id", user!.id);
      return (data ?? []).map((r) => r.badge_id);
    },
  });

  const { data: gameBadges = [] } = useQuery({ queryKey: ["game-badges", user?.id], enabled: !!user, queryFn: fetchMyBadges });
  const { data: gameStats } = useQuery({ queryKey: ["game-stats", user?.id], enabled: !!user, queryFn: () => fetchMyStats(user!.id) });
  const gamePoints = Object.values(gameStats?.bySubject ?? {}).reduce((a, b) => a + b, 0);
  const subjLabel = (id: string) => (id === "*" ? "Juara Umum" : SUBJECT_LIST.find((x) => x.id === id)?.label ?? id);

  // Badge yang sudah diraih tampil lebih dulu, lalu yang masih terkunci (urut syarat XP).
  const sortedBadges = badges
    .map((b: any) => ({ b, isEarned: earned.includes(b.id) || (b.xp_requirement > 0 && (profile?.xp ?? 0) >= b.xp_requirement) }))
    .sort((x: any, y: any) => Number(y.isEarned) - Number(x.isEarned) || (x.b.xp_requirement ?? 0) - (y.b.xp_requirement ?? 0));

  return (
    <DashboardShell accent="siswa">
      <PageHeader title={t("navBadges")} subtitle={lang === "id" ? "Koleksi lencana yang sudah kamu raih" : "Your earned achievements"} />

      <section className="mb-5 rounded-2xl border-2 border-amber-400/50 bg-amber-400/5 p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">🎮 Lencana Game</h2><span className="font-display font-bold text-amber-700 dark:text-amber-300">{gamePoints} poin game</span></div>
        <div className="flex flex-wrap gap-2">
          {gameBadges.map((b) => <div key={b.subject} className="rounded-2xl border-2 border-fuchsia-400 bg-fuchsia-400/10 px-3 py-2 text-center"><div className="text-3xl">{MEDAL[b.rank]}</div><div className="text-xs font-bold">Peringkat {b.rank}</div><div className="text-[10px] text-muted-foreground">{subjLabel(b.subject)}</div></div>)}
          {BADGE_TIERS.map((t) => { const ok = gamePoints >= t.min; return <div key={t.name} className={`rounded-2xl border-2 px-3 py-2 text-center ${ok ? "border-amber-400 bg-amber-400/10" : "border-border opacity-50 grayscale"}`}><div className="text-3xl">{t.icon}</div><div className="text-xs font-bold">{t.name}</div><div className="text-[10px] text-muted-foreground">{t.min} poin</div></div>; })}
        </div>
        {!gameBadges.length && <p className="mt-2 text-xs text-muted-foreground">Raih peringkat 1–3 di sebuah mapel pada menu Game untuk mendapat badge juara.</p>}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedBadges.map(({ b, isEarned }) => {
          return (
            <div key={b.id} className={`rounded-2xl border-2 p-5 text-center shadow-card-rpg transition ${isEarned ? "border-coin bg-card" : "border-border bg-muted/30"}`}>
              <div className={`mx-auto grid size-20 place-items-center rounded-full text-4xl ${isEarned ? "bg-gradient-magic text-on-color shadow-magic" : "bg-muted text-muted-foreground"}`}>
                {isEarned ? (b.icon ?? "🏅") : <Lock className="size-7" />}
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{b.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{b.description}</p>
              <span className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-display font-bold ${isEarned ? "bg-xp/20 text-xp-ink" : "bg-muted text-muted-foreground"}`}>
                <Award className="size-3" /> {isEarned ? t("earned") : t("locked")}
              </span>
              {b.xp_requirement > 0 && <div className="mt-1 text-xs text-muted-foreground">≥ {b.xp_requirement} XP</div>}
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
