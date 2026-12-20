import { useCallback, useEffect, useState } from "react";
import { BarChart3, RefreshCw, X } from "lucide-react";
import {
  fetchAnalyticsData,
  formatDateId,
  formatNumberId,
  formatShortDateId,
  type DailyStat,
  type StatsSummary,
} from "../lib/analytics";

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StatsModal({ isOpen, onClose }: StatsModalProps) {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [daily, setDaily] = useState<DailyStat[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await fetchAnalyticsData();
      setSummary(data.summary);
      setDaily(data.daily);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("quota")) {
        setErrorMsg(
          "Kuota baca harian database sedang penuh. Coba lagi besok ya."
        );
      } else {
        setErrorMsg("Belum bisa memuat statistik saat ini. Coba muat ulang.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void loadStats();
  }, [isOpen, loadStats]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const maxDailyVisits = Math.max(
    1,
    ...daily.map((d) => Math.max(d.visits, d.waPriaClicks + d.waWanitaClicks))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Statistik Pengunjung"
    >
      {/* Backdrop */}
      <div
        className="animate-overlay absolute inset-0 bg-[#09071c]/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="animate-sheet-mobile relative z-10 w-full md:max-w-lg max-h-[90dvh] bg-[#1a1642] text-[#f8f7ff] rounded-t-3xl md:rounded-3xl border border-[#3c3585] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#141133] border-b border-[#342e74] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BarChart3
              className="w-5 h-5 text-[#e0dcfa] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-xl text-white leading-tight truncate">
                Statistik Pengunjung
              </h2>
              <p className="text-xs text-[#c4bfe8] mt-0.5 truncate">
                {summary
                  ? `Tercatat sejak ${formatDateId(summary.startedAt)}`
                  : "Data kunjungan & klik WhatsApp"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadStats()}
              disabled={loading}
              aria-label="Muat ulang statistik"
              className="btn-press w-9 h-9 rounded-full bg-[#2a2468] hover:bg-[#373085] disabled:opacity-50 text-white flex items-center justify-center cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup statistik"
              className="btn-press w-9 h-9 rounded-full bg-[#2a2468] hover:bg-[#373085] text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Konten */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl bg-[#2d2570] border border-white/25 px-4 py-3 text-xs text-white"
            >
              {errorMsg}
            </div>
          )}

          {loading && !summary ? (
            <div className="py-10 text-center text-sm text-[#c4bfe8]">
              Memuat data statistik...
            </div>
          ) : (
            summary && (
              <>
                {/* Ringkasan utama */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#221d54] border border-[#3c3585] p-4">
                    <p className="text-xs text-[#c4bfe8]">Total Kunjungan</p>
                    <p className="mt-1 font-display font-semibold text-3xl text-white tabular-nums">
                      {formatNumberId(summary.totalVisits)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#b4aede]">
                      kali dibuka (per sesi)
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#221d54] border border-[#3c3585] p-4">
                    <p className="text-xs text-[#c4bfe8]">Pengunjung Unik</p>
                    <p className="mt-1 font-display font-semibold text-3xl text-white tabular-nums">
                      {formatNumberId(summary.uniqueVisitors)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#b4aede]">
                      HP / browser berbeda
                    </p>
                  </div>
                </div>

                {/* Klik WhatsApp */}
                <div className="rounded-2xl bg-[#221d54] border border-[#3c3585] p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#c4bfe8]">
                    Klik WhatsApp & Pesanan
                  </p>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="pt-1">
                      <p className="font-display font-semibold text-xl sm:text-2xl text-white tabular-nums">
                        {formatNumberId(summary.waPriaClicks)}
                      </p>
                      <p className="text-[11px] text-[#c4bfe8] mt-0.5">
                        WA Pria
                      </p>
                    </div>
                    <div className="pt-1 border-x border-[#37317b]">
                      <p className="font-display font-semibold text-xl sm:text-2xl text-white tabular-nums">
                        {formatNumberId(summary.waWanitaClicks)}
                      </p>
                      <p className="text-[11px] text-[#c4bfe8] mt-0.5">
                        WA Ibu Yuni
                      </p>
                    </div>
                    <div className="pt-1">
                      <p className="font-display font-semibold text-xl sm:text-2xl text-white tabular-nums">
                        {formatNumberId(summary.orderClicks)}
                      </p>
                      <p className="text-[11px] text-[#c4bfe8] mt-0.5">
                        Dari Keranjang
                      </p>
                    </div>
                  </div>
                </div>

                {/* Grafik 14 hari terakhir */}
                <div className="rounded-2xl bg-[#221d54] border border-[#3c3585] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#c4bfe8]">
                      Kunjungan Harian (14 Hari Terakhir)
                    </p>
                    <span className="text-[11px] text-[#b4aede] tabular-nums">
                      {daily.length} hari tercatat
                    </span>
                  </div>

                  {daily.length === 0 ? (
                    <p className="py-4 text-xs text-[#c4bfe8] text-center">
                      Belum ada riwayat harian yang tersimpan.
                    </p>
                  ) : (
                    <div className="flex items-end gap-1.5 sm:gap-2 h-32 pt-3 border-b border-[#37317b]">
                      {daily.map((day) => {
                        const heightPct = Math.max(
                          day.visits > 0 ? 12 : 4,
                          Math.round((day.visits / maxDailyVisits) * 100)
                        );
                        return (
                          <div
                            key={day.date}
                            className="flex-1 flex flex-col items-center justify-end h-full min-w-0"
                            title={`${formatDateId(day.date)}: ${day.visits} kunjungan, ${day.waPriaClicks + day.waWanitaClicks} klik WA`}
                          >
                            <span className="text-[10px] text-[#dedaf7] tabular-nums mb-1">
                              {day.visits}
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full max-w-[28px] rounded-t-md bg-[#f5f3ff]/90 transition-all duration-300"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {daily.length > 0 && (
                    <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                      {daily.map((day) => (
                        <span
                          key={`lbl-${day.date}`}
                          className="flex-1 text-center text-[10px] text-[#b4aede] tabular-nums truncate"
                        >
                          {formatShortDateId(day.date)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Catatan jujur soal tanggal mulai pencatatan */}
                <p className="text-[11px] text-[#b4aede] leading-relaxed">
                  Angka dihitung otomatis mulai{" "}
                  <span className="text-[#f8f7ff] font-medium">
                    {formatDateId(summary.startedAt)}
                  </span>{" "}
                  saat fitur statistik ini diaktifkan. Kunjungan sebelumnya
                  tidak bisa ditarik mundur otomatis. Data ini hanya menghitung
                  angka tanpa menyimpan nama, nomor HP, atau alamat pengunjung.
                </p>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
