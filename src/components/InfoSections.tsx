import { useState } from "react";
import { Home, MapPin, MessageCircle, Phone, Users } from "lucide-react";
import {
  BUSINESS_INFO,
  IMAGES,
  OIL_DISCLAIMER,
  OIL_HIGHLIGHTS,
  OIL_PRODUCTS,
  WHY_US_ITEMS,
  buildQuickReservationUrl,
  type ServiceItem,
  type ServiceVariant,
} from "../data/catalog";
import { LogoEmblem } from "./MediaVisual";
import { ServiceCard } from "./ServiceCard";
import { formatNumberId, trackWhatsAppClick } from "../lib/analytics";

interface OilProductsSectionProps {
  qtyInCartForVariant: (serviceId: string, variantId: string) => number;
  onAdd: (service: ServiceItem, variant: ServiceVariant) => void;
}

export function OilProductsSection({
  qtyInCartForVariant,
  onAdd,
}: OilProductsSectionProps) {
  const [duoFailed, setDuoFailed] = useState(false);

  return (
    <section
      id="minyak"
      className="border-t border-[#342e74] bg-[#1c1847] py-12 md:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8">
        {/* Judul terpisah khusus Minyak Racikan */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#c4bfe8] tracking-wide">
              Produk Terpisah · Kemasan 100 ml
            </p>
            <h2
              className="mt-1 font-display font-semibold text-2xl md:text-3xl text-white leading-tight"
              style={{ textWrap: "balance" }}
            >
              Minyak Racikan
            </h2>
          </div>
          <p className="text-xs md:text-sm text-[#c8c3eb] max-w-md">
            Dipisah dari menu pijat supaya mudah dipesan satuan atau bareng
            sesi terapi. Harga belum termasuk ongkir.
          </p>
        </div>

        {/* Grid 2 kartu produk minyak + kartu info & foto duo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-5">
            {OIL_PRODUCTS.map((oil, idx) => (
              <ServiceCard
                key={oil.id}
                service={oil}
                qtyInCartForVariant={qtyInCartForVariant}
                onAdd={onAdd}
                visible={true}
                delayMs={idx * 60}
              />
            ))}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#221d54] border border-[#3c3585] p-5 md:p-6 flex flex-col justify-between gap-5">
            {IMAGES.oilDuo && !duoFailed && (
              <div className="rounded-2xl bg-[#f8f7ff] border border-white/20 p-3 h-48 sm:h-52 flex items-center justify-center overflow-hidden">
                <img
                  src={IMAGES.oilDuo}
                  alt="Minyak Terapi Relaksasi dan Minyak Terapi Super Hangat 100 ml"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setDuoFailed(true)}
                  className="w-full h-full object-contain object-center"
                />
              </div>
            )}

            <div>
              <h3 className="font-display font-semibold text-xl text-white">
                Kenapa pilih minyak racikan
              </h3>
              <ul className="mt-3 space-y-2.5">
                {OIL_HIGHLIGHTS.map((point, idx) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 pb-2 border-b border-[#37317b] last:border-b-0 last:pb-0"
                  >
                    <span className="font-display font-semibold text-xs text-[#cbc6ec] tabular-nums pt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span className="text-sm text-[#f8f7ff] leading-snug">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="pt-3 border-t border-[#37317b] text-[11px] sm:text-xs text-[#c4bfe8] leading-relaxed">
              {OIL_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyUsSection() {
  return (
    <section
      id="keunggulan"
      className="border-t border-[#342e74] bg-[#131032] py-12 md:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="max-w-2xl mb-8 md:mb-10">
          <p className="text-xs font-medium text-[#c4bfe8] tracking-wide">
            Singkat tentang kami
          </p>
          <h2 className="mt-1.5 font-display font-semibold text-2xl md:text-3xl text-white leading-tight">
            Kenapa pilih kami
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {WHY_US_ITEMS.map((item) => (
            <div
              key={item.number}
              className="pt-4 border-t border-[#3c3585] flex flex-col gap-2"
            >
              <span className="font-display font-semibold text-base text-[#cbc6ec] tabular-nums">
                {item.number}.
              </span>
              <h3 className="font-display font-semibold text-lg text-white leading-snug">
                {item.title}
              </h3>
              <p className="text-sm text-[#c8c3eb] leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ContactAndFooterProps {
  onOpenStats?: () => void;
  statsSummary?: { visitors: number; waClicks: number } | null;
}

export function ContactAndFooter({
  onOpenStats,
  statsSummary = null,
}: ContactAndFooterProps) {
  const [posterFailed, setPosterFailed] = useState(false);

  return (
    <>
      <section
        id="kontak"
        className="border-t border-[#342e74] bg-[#17143b] py-12 md:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Foto tempat terapi */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex-1 rounded-3xl overflow-hidden bg-[#221d54] border border-[#453d96] shadow-md aspect-[4/5] lg:aspect-auto lg:min-h-[420px] max-h-[500px] flex items-center justify-center">
                {!posterFailed ? (
                  <img
                    src={IMAGES.locationPhoto}
                    alt="Suasana ruang terapi di Rumah Terapi Kretek Mahkota Bekasi, Mangun Jaya, Tambun"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setPosterFailed(true)}
                    className="w-full h-full object-cover object-[50%_38%]"
                  />
                ) : (
                  <div className="p-8 text-center text-white">
                    <LogoEmblem sizeClass="w-20 h-20 mx-auto mb-4" />
                    <p className="font-display font-semibold text-xl">
                      {BUSINESS_INFO.name}
                    </p>
                    <p className="text-sm text-[#dedaf7] mt-2">
                      {BUSINESS_INFO.address}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Info lokasi, home service, & 2 nomor WhatsApp (Pria / Wanita) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#c4bfe8] tracking-wide">
                Kontak & Lokasi
              </p>
              <h2
                className="mt-1.5 font-display font-semibold text-2xl md:text-4xl text-white leading-tight"
                style={{ textWrap: "balance" }}
              >
                Mampir langsung atau pesan home service
              </h2>
              <p className="mt-3 text-sm md:text-base text-[#c8c3eb] leading-relaxed max-w-xl">
                {BUSINESS_INFO.areaNote} Hubungi nomor sesuai layanan pria atau
                wanita di bawah ini.
              </p>

              <div className="mt-6 space-y-4 border-t border-[#3c3585] pt-6">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-[#cbc6ec] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#c4bfe8]">
                      Alamat
                    </p>
                    <p className="text-sm md:text-[15px] text-[#f8f7ff] leading-relaxed mt-0.5">
                      {BUSINESS_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Home
                    className="w-5 h-5 text-[#cbc6ec] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#c4bfe8]">
                      Pilihan Layanan
                    </p>
                    <p className="text-sm md:text-[15px] text-[#f8f7ff] leading-relaxed mt-0.5">
                      Datang ke tempat atau Home Service (panggilan rumah).
                      Terapis pria dan wanita terpisah.
                    </p>
                  </div>
                </div>
              </div>

              {/* Dua tombol WhatsApp: Pria & Wanita */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BUSINESS_INFO.whatsappNumbers.map((wa, idx) => (
                  <a
                    key={wa.id}
                    href={buildQuickReservationUrl(
                      wa.wa,
                      idx === 0 ? "Pria" : "Wanita"
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackWhatsAppClick(idx === 0 ? "waPria" : "waWanita")
                    }
                    className={`btn-press rounded-2xl p-4 flex items-center justify-between gap-3 border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      idx === 0
                        ? "bg-[#f5f3ff] hover:bg-white text-[#1c164a] border-[#f5f3ff]"
                        : "bg-[#221d54] hover:bg-[#2c256a] text-white border-[#4b439e]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-[11px] font-medium ${
                          idx === 0 ? "text-[#3d3478]" : "text-[#c8c3eb]"
                        }`}
                      >
                        WhatsApp {wa.label}
                      </div>
                      <div className="text-base font-semibold tabular-nums mt-0.5 whitespace-nowrap">
                        {wa.display} ({idx === 0 ? "Pria" : "Wanita"})
                      </div>
                    </div>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? "bg-[#1c164a]/10 text-[#1c164a]"
                          : "bg-white/12 text-white"
                      }`}
                    >
                      {idx === 0 ? (
                        <MessageCircle className="w-4 h-4" />
                      ) : (
                        <Phone className="w-4 h-4" />
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer tenang — beri ruang bawah agar tidak tertutup bar keranjang melayang */}
      <footer className="bg-[#100d2a] border-t border-[#2d2766] text-[#dcd8f5] pt-10 pb-24 md:pb-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-3">
            <LogoEmblem
              src={IMAGES.logoNavbar}
              sizeClass="w-11 h-11 border-white/30"
            />
            <div>
              <p className="font-display font-semibold text-base text-white leading-tight">
                {BUSINESS_INFO.name}
              </p>
              <p className="text-xs text-[#c4bfe8] mt-0.5">
                {BUSINESS_INFO.byline} · “{BUSINESS_INFO.slogan}”
              </p>
              {onOpenStats ? (
                <button
                  type="button"
                  onClick={onOpenStats}
                  title="Lihat rincian statistik pengunjung"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#b4aede] hover:text-white transition-colors cursor-pointer tabular-nums"
                >
                  <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {statsSummary
                      ? `${formatNumberId(statsSummary.visitors)} pengunjung · ${formatNumberId(statsSummary.waClicks)} klik WhatsApp`
                      : "— pengunjung · — klik WhatsApp"}
                  </span>
                </button>
              ) : (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#b4aede] tabular-nums">
                  <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {statsSummary
                      ? `${formatNumberId(statsSummary.visitors)} pengunjung · ${formatNumberId(statsSummary.waClicks)} klik WhatsApp`
                      : "— pengunjung · — klik WhatsApp"}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#c4bfe8]">
            <a href="#layanan" className="hover:text-white transition-colors">
              Layanan
            </a>
            <a href="#minyak" className="hover:text-white transition-colors">
              Minyak Racikan
            </a>
            <a
              href="#keunggulan"
              className="hover:text-white transition-colors"
            >
              Keunggulan
            </a>
            <a href="#kontak" className="hover:text-white transition-colors">
              Kontak
            </a>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 md:px-6 mt-6 pt-5 border-t border-white/10 text-[11px] text-[#b4aede] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>
            © {new Date().getFullYear()} {BUSINESS_INFO.name}.
          </span>
          <span>Mangun Jaya, Tambun, Bekasi 17510</span>
        </div>
      </footer>
    </>
  );
}
