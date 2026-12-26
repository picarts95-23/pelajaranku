import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell, PageHeader } from "@/components/dashboard-shell";
import { GameBelajar } from "@/components/game-belajar";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/game-belajar")({
  head: () => ({ meta: [{ title: "Game Belajar · Pelajaranku" },
      { name: "description", content: "Permainan belajar interaktif untuk tajwid, bahasa Indonesia, dan hijaiyah." },
    ] }),
  component: GameBelajarPage,
});

function GameBelajarPage() {
  const { role } = useAuth();
  return (
    <DashboardShell accent={role === "guru" ? "guru" : "siswa"}>
      <PageHeader title="Game Belajar" subtitle="Belajar sambil bermain: kuis kilat, kartu pasangan, tangkap kategori, dan susun huruf." />
      <GameBelajar />
    </DashboardShell>
  );
}
