import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Cloud, ExternalLink, Loader2, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { syncDatabaseToSheet, getSheetSyncStatus } from "@/lib/google-sheets.functions";
import { ExpandableText } from "@/components/expandable-text";

export function SheetBackupCard() {
  const { lang } = useLang();
  const [syncing, setSyncing] = useState(false);
  const statusFn = useServerFn(getSheetSyncStatus);
  const syncFn = useServerFn(syncDatabaseToSheet);

  const { data: status, refetch } = useQuery({
    queryKey: ["sheet-sync-status"],
    queryFn: () => statusFn(),
  });

  async function runSync() {
    setSyncing(true);
    const tid = toast.loading(lang === "id" ? "Menyalin database ke Spreadsheet…" : "Backing up database to Sheets…");
    try {
      const res = await syncFn();
      toast.success(lang === "id" ? `Backup ${res.tables} tab berhasil!` : `${res.tables}-tab backup complete!`, {
        id: tid,
        action: { label: lang === "id" ? "Buka" : "Open", onClick: () => window.open(res.url, "_blank") },
      });
      await refetch();
    } catch (e: any) {
      toast.error(e?.message ?? (lang === "id" ? "Backup gagal." : "Backup failed."), { id: tid });
    } finally {
      setSyncing(false);
    }
  }

  const ok = status?.lastStatus === "ok";
  const failed = status?.lastStatus && status.lastStatus.startsWith("error");

  return (
    <section className="mt-6 rounded-3xl border-2 border-theme-emerald-500/40 bg-theme-emerald-500/5 p-4 shadow-card-rpg sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-theme-emerald-600 text-on-color shadow-soft">
            <Cloud className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold leading-snug">
              {lang === "id" ? "Backup Database ke Google Spreadsheet" : "Database Backup to Google Sheets"}
            </h2>
            <ExpandableText className="mt-0.5 max-w-xl text-sm text-muted-foreground" lines={3}>
              {lang === "id"
                ? "Seluruh data fitur Anda dicadangkan ke 41 tab dalam spreadsheet pribadi yang sudah ada: kelas, siswa, nilai dan TP, soal, jawaban, presensi, Mutaba'ah, administrasi, interaksi, hingga status kalender. Token dan kredensial tidak disalin. Backup diperbarui otomatis setiap hari."
                : "All feature data is backed up into 41 tabs in your existing private spreadsheet. Access tokens and credentials are never copied. Backup refreshes daily."}
            </ExpandableText>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              {status?.lastSyncedAt ? (
                <span className={`inline-flex items-center gap-1 font-display font-semibold ${failed ? "text-destructive" : "text-theme-emerald-700"}`}>
                  {ok && <CheckCircle2 className="size-3.5" />}
                  {lang === "id" ? "Terakhir disinkronkan" : "Last synced"}: {format(new Date(status.lastSyncedAt), "dd MMM yyyy HH:mm")}
                </span>
              ) : (
                <span className="text-muted-foreground">{lang === "id" ? "Belum pernah disinkronkan." : "Not synced yet."}</span>
              )}
              {failed && <span className="text-destructive">· {status?.lastStatus}</span>}
            </div>
          </div>
        </div>
        <div className="grid w-full gap-2 sm:flex sm:w-auto sm:items-center">
          {status?.url && (
            <a href={status.url} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
              <Button variant="outline" size="sm">
                <ExternalLink className="size-4" /> {lang === "id" ? "Buka Spreadsheet" : "Open Sheet"}
              </Button>
            </a>
          )}
          <Button size="sm" disabled={syncing} onClick={runSync} className="bg-theme-emerald-600 text-on-color hover:bg-theme-emerald-700">
            {syncing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {lang === "id" ? "Sinkron sekarang" : "Sync now"}
          </Button>
        </div>
      </div>
    </section>
  );
}
