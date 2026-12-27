import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell, PageHeader } from "@/components/dashboard-shell";
import { GameBelajar } from "@/components/game-belajar";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/game-belajar")({
  head: () => ({ meta: [{ title: "Game · Pelajaranku" },
      { name: "description", content: "Game belajar interaktif dengan poin, level, dan peringkat per mata pelajaran." },
    ] }),
  component: GameBelajarPage,
});

function GameBelajarPage() {
  const { role } = useAuth();
  return (
    <DashboardShell accent={role === "guru" ? "guru" : "siswa"}>
      <PageHeader title="Game" subtitle="Belajar sambil bermain, kumpulkan poin game, dan raih badge juara tiap mapel." />
      <GameBelajar />
    </DashboardShell>
  );
}
