import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import {
  THERAPY_SERVICES,
  type CartItem,
  type FilterCategory,
  type ServiceItem,
  type ServiceVariant,
} from "./data/catalog";
import { HeaderHero } from "./components/HeaderHero";
import { ServiceCard } from "./components/ServiceCard";
import { CartDrawer } from "./components/CartDrawer";
import {
  ContactAndFooter,
  OilProductsSection,
  WhyUsSection,
} from "./components/InfoSections";
import { StatsModal } from "./components/StatsModal";
import {
  fetchSummaryOnce,
  recordVisitOnce,
  subscribeLocalStatsDelta,
} from "./lib/analytics";

const CART_STORAGE_KEY = "mahkota_bekasi_cart_v1";
const CATEGORIES: FilterCategory[] = ["Semua", "Pria", "Wanita"];

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("Semua");
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [statsSummary, setStatsSummary] = useState<{
    visitors: number;
    waClicks: number;
  } | null>(null);
  const [gridVisible, setGridVisible] = useState(true);
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Catat 1 kunjungan per sesi lalu ambil ringkasan singkat untuk footer (1x read)
  useEffect(() => {
    let active = true;
    void recordVisitOnce().then(async () => {
      const summary = await fetchSummaryOnce();
      if (!active) return;
      setStatsSummary({
        visitors: summary.uniqueVisitors,
        waClicks: summary.waPriaClicks + summary.waWanitaClicks,
      });
    });

    const unsubscribe = subscribeLocalStatsDelta((delta) => {
      if (!delta.waClick) return;
      setStatsSummary((prev) =>
        prev ? { ...prev, waClicks: prev.waClicks + (delta.waClick ?? 0) } : prev
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Simpan keranjang ke localStorage setiap ada perubahan
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Abaikan jika storage dibatasi
    }
  }, [cart]);

  // Animasi fade-up ringan saat grid terlihat
  useEffect(() => {
    const node = gridRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setGridVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setGridVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return THERAPY_SERVICES.filter((service) => {
      const matchCategory =
        activeCategory === "Semua" || service.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        service.name.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const categoryCounts = useMemo(() => {
    return {
      Semua: THERAPY_SERVICES.length,
      Pria: THERAPY_SERVICES.filter((s) => s.category === "Pria").length,
      Wanita: THERAPY_SERVICES.filter((s) => s.category === "Wanita").length,
    };
  }, []);

  const handleAddToCart = (service: ServiceItem, variant: ServiceVariant) => {
    const key = `${service.id}__${variant.id}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          serviceId: service.id,
          variantId: variant.id,
          name: service.name,
          category: service.category,
          variantLabel: variant.label,
          price: variant.price,
          qty: 1,
        },
      ];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const qtyInCartForVariant = (serviceId: string, variantId: string) => {
    const key = `${serviceId}__${variantId}`;
    return cart.find((item) => item.key === key)?.qty ?? 0;
  };

  return (
    <div className="min-h-screen bg-[#17143b] text-[#f8f7ff] flex flex-col">
      <HeaderHero />

      <main className="flex-1">
        {/* Bagian 1: Layanan Pijat & Terapi (terpisah dari Minyak Racikan) */}
        <section
          id="layanan"
          className="max-w-6xl mx-auto px-4 md:px-6 pt-10 md:pt-14 pb-12"
        >
          {/* Judul seksi + kolom cari berdampingan di desktop */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#c4bfe8] tracking-wide">
                Daftar Terapi Pria & Wanita
              </p>
              <h2 className="mt-1 font-display font-semibold text-2xl md:text-3xl text-white leading-tight">
                Layanan Pijat & Terapi
              </h2>
            </div>

            {/* Kolom cari layanan */}
            <div className="relative w-full md:w-80">
              <label htmlFor="catalog-search" className="sr-only">
                Cari layanan pijat atau terapi
              </label>
              <Search
                className="w-4 h-4 text-[#c4bfe8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                placeholder="Cari layanan pijat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-full bg-[#221d54] border border-[#433b8f] text-sm text-white placeholder:text-[#b4aede] focus:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/25 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="w-7 h-7 rounded-full text-[#c4bfe8] hover:text-white hover:bg-white/10 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Tab kategori khusus pijat: Semua | Pria | Wanita */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div
              role="tablist"
              aria-label="Filter kategori layanan"
              className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#110e2d] border border-[#362f78] overflow-x-auto max-w-full"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`btn-press px-4 h-9 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                      isActive
                        ? "bg-[#f5f3ff] text-[#1c164a] shadow-sm"
                        : "text-[#cbc6ec] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {category}{" "}
                    <span
                      className={`text-[11px] font-medium tabular-nums ml-0.5 ${
                        isActive ? "text-[#3d3478]" : "text-[#a9a2d6]"
                      }`}
                    >
                      ({categoryCounts[category]})
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#c4bfe8] tabular-nums">
              Menampilkan {filteredServices.length} layanan
              {activeCategory === "Pria"
                ? " · WA 0818-149-559 (Pria)"
                : activeCategory === "Wanita"
                  ? " · WA 0821-2856-6897 (Wanita)"
                  : " · Pilih sesuai kebutuhan"}
            </p>
          </div>

          {/* Grid kartu: 2 kolom di HP, 3 di tablet, 4 di desktop */}
          <div ref={gridRef}>
            {filteredServices.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {filteredServices.map((service, idx) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    qtyInCartForVariant={qtyInCartForVariant}
                    onAdd={handleAddToCart}
                    visible={gridVisible}
                    delayMs={(idx % 4) * 55}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-[#221d54] border border-[#3c3585] py-12 px-6 text-center">
                <p className="font-display font-semibold text-xl text-white">
                  Layanan tidak ditemukan
                </p>
                <p className="text-sm text-[#c8c3eb] mt-1.5">
                  Tidak ada hasil untuk “{searchQuery}” di kategori{" "}
                  {activeCategory}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("Semua");
                  }}
                  className="btn-press mt-5 h-10 px-5 rounded-full bg-[#f5f3ff] text-[#1c164a] text-sm font-semibold cursor-pointer"
                >
                  Tampilkan Semua
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Bagian 2: Produk Minyak Racikan (terpisah penuh dari layanan pijat) */}
        <OilProductsSection
          qtyInCartForVariant={qtyInCartForVariant}
          onAdd={handleAddToCart}
        />

        {/* Kenapa pilih kami */}
        <WhyUsSection />

        {/* Kontak, poster resmi, home service, & footer */}
        <ContactAndFooter
          onOpenStats={() => setIsStatsOpen(true)}
          statsSummary={statsSummary}
        />
      </main>

      {/* Bar keranjang melayang + drawer pesan WhatsApp */}
      <CartDrawer
        items={cart}
        isOpen={isCartOpen}
        onOpen={() => setIsCartOpen(true)}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClear={handleClearCart}
      />

      {/* Modal statistik pengunjung & klik WhatsApp */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
      />
    </div>
  );
}
