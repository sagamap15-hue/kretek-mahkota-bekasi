import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  BUSINESS_INFO,
  buildWhatsAppOrderMessage,
  formatRupiah,
  type CartItem,
  type OrderFormData,
} from "../data/catalog";
import { trackWhatsAppClick } from "../lib/analytics";

interface CartDrawerProps {
  items: CartItem[];
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export function CartDrawer({
  items,
  isOpen,
  onOpen,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}: CartDrawerProps) {
  const [selectedWa, setSelectedWa] = useState(
    BUSINESS_INFO.whatsappNumbers[0].wa
  );
  const [waTouched, setWaTouched] = useState(false);
  const [form, setForm] = useState<OrderFormData>({
    name: "",
    visitType: "Datang ke tempat",
    address: "",
    schedule: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const hasOil = items.some((item) => item.category === "Minyak");
  const hasService = items.some((item) => item.category !== "Minyak");
  const hasPria = items.some((item) => item.category === "Pria");
  const hasWanita = items.some((item) => item.category === "Wanita");
  const needsAddress =
    (hasService && form.visitType === "Home service") || hasOil;

  // Reset pilihan manual saat keranjang kosong agar order berikutnya otomatis sesuai kategori
  useEffect(() => {
    if (items.length === 0) {
      setWaTouched(false);
      return;
    }
    if (waTouched) return;
    if (hasWanita && !hasPria) {
      setSelectedWa(BUSINESS_INFO.whatsappNumbers[1].wa);
    } else if (hasPria && !hasWanita) {
      setSelectedWa(BUSINESS_INFO.whatsappNumbers[0].wa);
    }
  }, [items.length, hasPria, hasWanita, waTouched]);

  // Tutup dengan tombol Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Kunci scroll halaman saat drawer terbuka
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const validate = (): boolean => {
    if (items.length === 0) {
      setErrorMsg("Keranjang masih kosong. Pilih layanan dulu ya.");
      return false;
    }
    if (!form.name.trim()) {
      setErrorMsg("Isi nama dulu supaya mudah kami konfirmasi.");
      return false;
    }
    if (needsAddress && !form.address.trim()) {
      setErrorMsg(
        hasOil && !hasService
          ? "Isi alamat pengiriman minyak dulu ya."
          : "Isi alamat lengkap untuk home service atau kirim minyak."
      );
      return false;
    }
    setErrorMsg("");
    return true;
  };

  const priaWa = BUSINESS_INFO.whatsappNumbers[0].wa;
  const wanitaWa = BUSINESS_INFO.whatsappNumbers[1].wa;
  const isMixedGender = hasPria && hasWanita;

  const message = buildWhatsAppOrderMessage(items, form, selectedWa);
  const waHref = `https://wa.me/${selectedWa}?text=${encodeURIComponent(
    message
  )}`;

  // Pesan terpisah otomatis jika keranjang berisi layanan Pria sekaligus Wanita
  const priaItems = items.filter((item) => item.category !== "Wanita");
  const wanitaItems = items.filter((item) => item.category !== "Pria");
  const priaWaHref = `https://wa.me/${priaWa}?text=${encodeURIComponent(
    buildWhatsAppOrderMessage(priaItems, form, priaWa)
  )}`;
  const wanitaWaHref = `https://wa.me/${wanitaWa}?text=${encodeURIComponent(
    buildWhatsAppOrderMessage(wanitaItems, form, wanitaWa)
  )}`;

  const selectedLabel = selectedWa === wanitaWa ? "WA Wanita" : "WA Pria";

  const handleSendClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetNumber: string = selectedWa
  ) => {
    if (!validate()) {
      e.preventDefault();
      return;
    }
    trackWhatsAppClick(targetNumber === wanitaWa ? "orderWanita" : "orderPria");
  };

  const handleCopyMessage = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("Gagal menyalin otomatis. Silakan kirim lewat WhatsApp.");
    }
  };

  return (
    <>
      {/* BAR KERANJANG MELAYANG DI BAWAH (tinggi ringkas) */}
      <div className="fixed bottom-3 inset-x-3 md:bottom-5 z-40 pointer-events-none">
        <div className="max-w-xl mx-auto pointer-events-auto">
          <div className="h-[54px] rounded-2xl bg-[#2c2378] text-white border border-white/25 shadow-[0_14px_34px_-8px_rgba(7,5,24,0.75)] px-3.5 sm:px-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpen}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-lg"
            >
              <ShoppingBag
                className="w-4 h-4 shrink-0 text-[#dedaf7]"
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm font-medium truncate tabular-nums">
                Keranjang • {totalItems} item • {formatRupiah(totalPrice)}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpen}
              className="btn-press h-9 px-4 rounded-xl bg-[#f5f3ff] text-[#1c164a] hover:bg-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Buka
            </button>
          </div>
        </div>
      </div>

      {/* DRAWER KERANJANG & FORM ORDER WHATSAPP */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Pesanan"
        >
          {/* Backdrop */}
          <div
            className="animate-overlay absolute inset-0 bg-[#09071c]/70 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Panel */}
          <div className="animate-sheet-mobile relative z-10 w-full md:max-w-md max-h-[90dvh] md:max-h-full bg-[#1a1642] text-[#f8f7ff] rounded-t-3xl md:rounded-none md:rounded-l-3xl border-t md:border-t-0 md:border-l border-[#3c3585] shadow-2xl flex flex-col overflow-hidden">
            {/* Header drawer */}
            <div className="px-5 py-4 bg-[#141133] border-b border-[#342e74] flex items-center justify-between gap-4 shrink-0">
              <div>
                <h2 className="font-display font-semibold text-xl text-white leading-tight">
                  Keranjang Pesanan
                </h2>
                <p className="text-xs text-[#c4bfe8] mt-0.5 tabular-nums">
                  {totalItems} item dipilih
                  {hasOil ? " · Ongkir minyak terpisah" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="btn-press w-10 h-10 rounded-full bg-[#2a2468] hover:bg-[#373085] text-white flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Isi scrollable */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {items.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#272160] text-[#e0dcfa] flex items-center justify-center mx-auto mb-3 border border-[#3e3788]">
                    <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
                  </div>
                  <p className="font-display font-semibold text-lg text-white">
                    Keranjang masih kosong
                  </p>
                  <p className="text-sm text-[#c8c3eb] mt-1 max-w-xs mx-auto">
                    Pilih layanan pijat atau minyak racikan dari katalog, lalu
                    lanjut pesan lewat WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-press mt-5 h-10 px-5 rounded-full bg-[#f5f3ff] text-[#1c164a] text-sm font-semibold cursor-pointer"
                  >
                    Lihat Layanan
                  </button>
                </div>
              ) : (
                <>
                  {/* Daftar item */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#c4bfe8]">
                        Daftar Pilihan
                      </span>
                      <button
                        type="button"
                        onClick={onClear}
                        className="text-xs font-medium text-[#e0dcfa] hover:text-white hover:underline cursor-pointer"
                      >
                        Kosongkan
                      </button>
                    </div>

                    <ul className="divide-y divide-[#342e74] rounded-2xl bg-[#221d54] border border-[#3c3585]">
                      {items.map((item) => (
                        <li
                          key={item.key}
                          className="p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-white leading-snug">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#c4bfe8] mt-0.5">
                              {item.category === "Minyak"
                                ? item.variantLabel
                                : `${item.category} · ${item.variantLabel}`}
                            </p>
                            <p className="text-xs font-semibold text-[#f5f3ff] mt-1.5 tabular-nums">
                              {formatRupiah(item.price * item.qty)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Kurangi jumlah ${item.name}`}
                              className="btn-press w-8 h-8 rounded-lg bg-[#2e2870] hover:bg-[#3c348c] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold tabular-nums text-white">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Tambah jumlah ${item.name}`}
                              className="btn-press w-8 h-8 rounded-lg bg-[#2e2870] hover:bg-[#3c348c] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`Hapus ${item.name}`}
                              className="btn-press ml-1 w-8 h-8 rounded-lg text-[#c4bfe8] hover:text-white hover:bg-[#2e2870] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pilih nomor WA tujuan */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#c4bfe8]">
                      Kirim ke Nomor WhatsApp
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {BUSINESS_INFO.whatsappNumbers.map((wa) => {
                        const active = selectedWa === wa.wa;
                        return (
                          <button
                            key={wa.id}
                            type="button"
                            onClick={() => {
                              setWaTouched(true);
                              setSelectedWa(wa.wa);
                            }}
                            className={`btn-press p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                              active
                                ? "bg-[#f5f3ff] text-[#1c164a] border-[#f5f3ff]"
                                : "bg-[#221d54] text-white border-[#3c3585] hover:bg-[#2a2468]"
                            }`}
                          >
                            <div className="text-xs font-semibold leading-tight tabular-nums">
                              {wa.display}
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 truncate ${
                                active ? "text-[#3d3478]" : "text-[#c4bfe8]"
                              }`}
                            >
                              {wa.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Form ringkas sebelum kirim */}
                  <div className="space-y-3 rounded-2xl bg-[#221d54] border border-[#3c3585] p-4">
                    <p className="text-xs font-semibold text-[#c4bfe8]">
                      Data Pemesan
                    </p>

                    <div>
                      <label
                        htmlFor="order-name"
                        className="block text-xs font-medium text-[#f8f7ff] mb-1"
                      >
                        Nama lengkap *
                      </label>
                      <input
                        id="order-name"
                        type="text"
                        placeholder="Contoh: Budi Santoso"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (errorMsg) setErrorMsg("");
                        }}
                        className="w-full h-10 px-3 rounded-xl bg-[#161336] border border-[#433b8f] text-sm text-white placeholder:text-[#9f99cf] focus:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/25"
                      />
                    </div>

                    {hasService && (
                      <div>
                        <span className="block text-xs font-medium text-[#f8f7ff] mb-1.5">
                          Pilihan layanan
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {(["Datang ke tempat", "Home service"] as const).map(
                            (option) => {
                              const active = form.visitType === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() => {
                                    setForm({ ...form, visitType: option });
                                    if (errorMsg) setErrorMsg("");
                                  }}
                                  className={`btn-press h-10 px-3 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                                    active
                                      ? "bg-[#f5f3ff] text-[#1c164a] border-[#f5f3ff]"
                                      : "bg-[#161336] text-[#c8c3eb] border-[#433b8f]"
                                  }`}
                                >
                                  {option}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    )}

                    {needsAddress && (
                      <div>
                        <label
                          htmlFor="order-address"
                          className="block text-xs font-medium text-[#f8f7ff] mb-1"
                        >
                          {hasService && form.visitType === "Home service"
                            ? "Alamat home service *"
                            : "Alamat pengiriman minyak *"}
                        </label>
                        <textarea
                          id="order-address"
                          rows={2}
                          placeholder="Tulis nama jalan, nomor rumah, kelurahan/kecamatan..."
                          value={form.address}
                          onChange={(e) => {
                            setForm({ ...form, address: e.target.value });
                            if (errorMsg) setErrorMsg("");
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-[#161336] border border-[#433b8f] text-sm text-white placeholder:text-[#9f99cf] focus:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/25 resize-none"
                        />
                      </div>
                    )}

                    {hasService && (
                      <div>
                        <label
                          htmlFor="order-schedule"
                          className="block text-xs font-medium text-[#f8f7ff] mb-1"
                        >
                          Tanggal & jam (opsional)
                        </label>
                        <input
                          id="order-schedule"
                          type="text"
                          placeholder="Contoh: Besok, jam 16.00"
                          value={form.schedule}
                          onChange={(e) =>
                            setForm({ ...form, schedule: e.target.value })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-[#161336] border border-[#433b8f] text-sm text-white placeholder:text-[#9f99cf] focus:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/25"
                        />
                      </div>
                    )}
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-xl bg-[#2d2570] border border-white/30 px-3.5 py-2.5 text-xs font-medium text-white"
                    >
                      {errorMsg}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Footer total & tombol kirim */}
            {items.length > 0 && (
              <div className="px-5 py-4 bg-[#141133] border-t border-[#342e74] space-y-3 shrink-0">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#c4bfe8]">Total sementara</p>
                    {hasOil && (
                      <p className="text-[11px] font-medium text-[#dedaf7]">
                        Ongkir belum termasuk
                      </p>
                    )}
                  </div>
                  <p className="font-display font-semibold text-2xl text-white tabular-nums">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>

                {isMixedGender ? (
                  <div className="space-y-2">
                    <p className="text-[11px] text-[#c4bfe8]">
                      Pesanan berisi layanan Pria & Wanita. Kirim langsung ke
                      masing-masing WhatsApp:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={priaWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => handleSendClick(e, priaWa)}
                        className="btn-press h-12 rounded-xl bg-[#f5f3ff] hover:bg-white text-[#1c164a] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Kirim WA Pria</span>
                      </a>
                      <a
                        href={wanitaWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => handleSendClick(e, wanitaWa)}
                        className="btn-press h-12 rounded-xl bg-[#3a2f96] hover:bg-[#493db0] text-white border border-white/25 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Kirim WA Wanita</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleSendClick(e, selectedWa)}
                      className="btn-press flex-1 h-12 rounded-xl bg-[#f5f3ff] hover:bg-white text-[#1c164a] font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Pesan ke {selectedLabel}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      title="Salin format pesan"
                      aria-label="Salin format pesan WhatsApp"
                      className="btn-press h-12 px-3.5 rounded-xl bg-[#2a2468] hover:bg-[#383085] text-white border border-[#453d96] inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
