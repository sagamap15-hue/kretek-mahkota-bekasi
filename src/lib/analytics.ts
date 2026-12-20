import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";

export interface StatsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  waPriaClicks: number;
  waWanitaClicks: number;
  orderClicks: number;
  startedAt: string;
}

export interface DailyStat {
  date: string;
  visits: number;
  uniqueVisitors: number;
  waPriaClicks: number;
  waWanitaClicks: number;
  orderClicks: number;
}

export type ClickKind = "waPria" | "waWanita" | "orderPria" | "orderWanita";

const SESSION_KEY = "mahkota_bekasi_visit_counted_v1";
const VISITOR_KEY = "mahkota_bekasi_unique_visitor_v1";

function getTodayDateKey(): string {
  // Pakai zona waktu lokal WIB (Asia/Jakarta) supaya pergantian hari akurat untuk Bekasi
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback ke UTC
  }
  return new Date().toISOString().slice(0, 10);
}

interface CounterDelta {
  visit?: 0 | 1;
  unique?: 0 | 1;
  waPria?: 0 | 1;
  waWanita?: 0 | 1;
  order?: 0 | 1;
}

async function applyCounterDelta(delta: CounterDelta): Promise<void> {
  const todayKey = getTodayDateKey();
  const summaryRef = doc(db, "stats", "summary");
  const dailyRef = doc(db, "stats_daily", todayKey);

  const dVisit = delta.visit ?? 0;
  const dUnique = delta.unique ?? 0;
  const dPria = delta.waPria ?? 0;
  const dWanita = delta.waWanita ?? 0;
  const dOrder = delta.order ?? 0;

  try {
    await runTransaction(db, async (tx) => {
      const [summarySnap, dailySnap] = await Promise.all([
        tx.get(summaryRef),
        tx.get(dailyRef),
      ]);

      if (!summarySnap.exists()) {
        tx.set(summaryRef, {
          totalVisits: dVisit,
          uniqueVisitors: dUnique,
          waPriaClicks: dPria,
          waWanitaClicks: dWanita,
          orderClicks: dOrder,
          startedAt: todayKey,
          updatedAt: serverTimestamp(),
        });
      } else {
        const cur = summarySnap.data();
        tx.update(summaryRef, {
          totalVisits: (Number(cur.totalVisits) || 0) + dVisit,
          uniqueVisitors: (Number(cur.uniqueVisitors) || 0) + dUnique,
          waPriaClicks: (Number(cur.waPriaClicks) || 0) + dPria,
          waWanitaClicks: (Number(cur.waWanitaClicks) || 0) + dWanita,
          orderClicks: (Number(cur.orderClicks) || 0) + dOrder,
          updatedAt: serverTimestamp(),
        });
      }

      if (!dailySnap.exists()) {
        tx.set(dailyRef, {
          date: todayKey,
          visits: dVisit,
          uniqueVisitors: dUnique,
          waPriaClicks: dPria,
          waWanitaClicks: dWanita,
          orderClicks: dOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        const curD = dailySnap.data();
        tx.update(dailyRef, {
          visits: (Number(curD.visits) || 0) + dVisit,
          uniqueVisitors: (Number(curD.uniqueVisitors) || 0) + dUnique,
          waPriaClicks: (Number(curD.waPriaClicks) || 0) + dPria,
          waWanitaClicks: (Number(curD.waWanitaClicks) || 0) + dWanita,
          orderClicks: (Number(curD.orderClicks) || 0) + dOrder,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "stats/summary");
  }
}

type StatsListener = (delta: { visit?: number; unique?: number; waClick?: number }) => void;
const statsListeners = new Set<StatsListener>();

export function subscribeLocalStatsDelta(listener: StatsListener): () => void {
  statsListeners.add(listener);
  return () => {
    statsListeners.delete(listener);
  };
}

function notifyLocalStatsDelta(delta: {
  visit?: number;
  unique?: number;
  waClick?: number;
}): void {
  statsListeners.forEach((listener) => {
    try {
      listener(delta);
    } catch {
      // Abaikan error listener lokal
    }
  });
}

let pendingVisitPromise: Promise<void> | null = null;

/**
 * Mencatat 1 kunjungan per sesi browser dan 1 pengunjung unik per perangkat.
 * Aman dipanggil saat aplikasi pertama dibuka (tidak menghambat UI).
 */
export function recordVisitOnce(): Promise<void> {
  if (pendingVisitPromise) return pendingVisitPromise;

  pendingVisitPromise = (async () => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "1");

      const isUnique = window.localStorage.getItem(VISITOR_KEY) !== "1";
      if (isUnique) {
        window.localStorage.setItem(VISITOR_KEY, "1");
      }

      await applyCounterDelta({
        visit: 1,
        unique: isUnique ? 1 : 0,
      });
    } catch {
      // Jangan tampilkan error mengganggu ke pengunjung jika jaringan bermasalah
    }
  })();

  return pendingVisitPromise;
}

/**
 * Mencatat klik tombol WhatsApp atau kirim pesanan dari keranjang.
 */
export function trackWhatsAppClick(kind: ClickKind): void {
  const delta: CounterDelta =
    kind === "waPria"
      ? { waPria: 1 }
      : kind === "waWanita"
        ? { waWanita: 1 }
        : kind === "orderPria"
          ? { waPria: 1, order: 1 }
          : { waWanita: 1, order: 1 };

  notifyLocalStatsDelta({ waClick: 1 });

  void applyCounterDelta(delta).catch(() => {
    // Jangan ganggu navigasi WhatsApp pengunjung
  });
}

export async function fetchSummaryOnce(): Promise<StatsSummary> {
  const todayKey = getTodayDateKey();
  const emptySummary: StatsSummary = {
    totalVisits: 0,
    uniqueVisitors: 0,
    waPriaClicks: 0,
    waWanitaClicks: 0,
    orderClicks: 0,
    startedAt: todayKey,
  };

  try {
    const snap = await getDoc(doc(db, "stats", "summary"));
    if (snap.exists()) {
      const d = snap.data();
      return {
        totalVisits: Number(d.totalVisits) || 0,
        uniqueVisitors: Number(d.uniqueVisitors) || 0,
        waPriaClicks: Number(d.waPriaClicks) || 0,
        waWanitaClicks: Number(d.waWanitaClicks) || 0,
        orderClicks: Number(d.orderClicks) || 0,
        startedAt: typeof d.startedAt === "string" ? d.startedAt : todayKey,
      };
    }
  } catch {
    // Biarkan fallback kosong jika offline atau kuota habis
  }

  return emptySummary;
}

export async function fetchAnalyticsData(): Promise<{
  summary: StatsSummary;
  daily: DailyStat[];
}> {
  const todayKey = getTodayDateKey();
  const emptySummary: StatsSummary = {
    totalVisits: 0,
    uniqueVisitors: 0,
    waPriaClicks: 0,
    waWanitaClicks: 0,
    orderClicks: 0,
    startedAt: todayKey,
  };

  let summary = emptySummary;
  try {
    const snap = await getDoc(doc(db, "stats", "summary"));
    if (snap.exists()) {
      const d = snap.data();
      summary = {
        totalVisits: Number(d.totalVisits) || 0,
        uniqueVisitors: Number(d.uniqueVisitors) || 0,
        waPriaClicks: Number(d.waPriaClicks) || 0,
        waWanitaClicks: Number(d.waWanitaClicks) || 0,
        orderClicks: Number(d.orderClicks) || 0,
        startedAt: typeof d.startedAt === "string" ? d.startedAt : todayKey,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "stats/summary");
  }

  let daily: DailyStat[] = [];
  try {
    const q = query(
      collection(db, "stats_daily"),
      orderBy("date", "desc"),
      limit(14)
    );
    const snap = await getDocs(q);
    daily = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          date: typeof d.date === "string" ? d.date : docSnap.id,
          visits: Number(d.visits) || 0,
          uniqueVisitors: Number(d.uniqueVisitors) || 0,
          waPriaClicks: Number(d.waPriaClicks) || 0,
          waWanitaClicks: Number(d.waWanitaClicks) || 0,
          orderClicks: Number(d.orderClicks) || 0,
        };
      })
      .reverse();
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "stats_daily");
  }

  return { summary, daily };
}

export function formatNumberId(num: number): string {
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDateId(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${day} ${months[monthIdx] ?? parts[1]} ${parts[0]}`;
}

export function formatShortDateId(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${Number(parts[2])}/${Number(parts[1])}`;
}
