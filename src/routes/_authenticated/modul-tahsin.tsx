import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell, PageHeader } from "@/components/dashboard-shell";
import { TahsinViewer } from "@/components/tahsin-viewer";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/modul-tahsin")({
  head: () => ({ meta: [{ title: "Modul Tahsin · Pelajaranku" },
      { name: "description", content: "E-modul tajwid praktis untuk belajar membaca Al-Qur'an di Pelajaranku." },
    ] }),
  component: ModulTahsin,
});

function ModulTahsin() {
  const { role } = useAuth();
  return (
    <DashboardShell accent={role === "guru" ? "guru" : "siswa"}>
      <PageHeader title="Modul Tahsin" subtitle="Tajwid praktis, belajar membaca Al-Qur'an selangkah demi selangkah." />
      <TahsinViewer />
    </DashboardShell>
  );
}
