import { useEffect, useState } from "react";
import { ArrowDown, MessageCircle } from "lucide-react";
import {
  BUSINESS_INFO,
  IMAGES,
  MARQUEE_ITEMS,
  buildQuickReservationUrl,
} from "../data/catalog";
import { LogoEmblem } from "./MediaVisual";
import { trackWhatsAppClick } from "../lib/analytics";

export function HeaderHero() {
  const [scrollY, setScrollY] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [maleFailed, setMaleFailed] = useState(false);
  const [femaleFailed, setFemaleFailed] = useState(false);

  const priaWaUrl = buildQuickReservationUrl(
    BUSINESS_INFO.whatsappNumbers[0].wa,
    "Pria"
  );
  const wanitaWaUrl = buildQuickReservationUrl(
    BUSINESS_INFO.whatsappNumbers[1].wa,
    "Wanita"
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 640));
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const marqueeLoop = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <>
      {/* NAVBAR: 3 zona ringkas, tinggi kecil agar ramah mobile */}
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#131032]/95 backdrop-blur-md border-b border-[#3a337f]/70">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
          {/* Zona 1: Logo + Wordmark satu baris */}
          <a
            href="#beranda"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-full pr-1"
          >
            <LogoEmblem
              src={IMAGES.logoNavbar}
              sizeClass="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10"
            />
            <span className="font-display font-semibold text-sm sm:text-base md:text-lg tracking-tight text-white truncate">
              {BUSINESS_INFO.brandShort}
            </span>
          </a>

          {/* Zona 2: Navigasi ringkas desktop */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#cbc6ec]"
          >
            <a
              href="#layanan"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Layanan
            </a>
            <a
              href="#minyak"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Minyak
            </a>
            <a
              href="#keunggulan"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Keunggulan
            </a>
            <a
              href="#kontak"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Kontak
            </a>
          </nav>

          {/* Zona 3: 1 tombol menuju pilihan WhatsApp Pria / Wanita */}
          <a
            href="#kontak"
            className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[#f5f3ff] hover:bg-white text-[#1c164a] text-xs md:text-sm font-semibold px-3.5 md:px-4 h-9 md:h-10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </header>

      {/* HERO LANDSCAPE BIRU TUA / INDIGO (SERASI DENGAN LOGO) */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-[#16123a] via-[#261f6e] to-[#342a8e] text-white border-b border-[#3a337f]/60"
      >
        {/* Opsional foto latar hero jika diisi di IMAGES.heroBackground */}
        {IMAGES.heroBackground && !heroImgFailed && (
          <img
            src={IMAGES.heroBackground}
            alt="Suasana Rumah Terapi Kretek Mahkota Bekasi"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            style={{ transform: `translate3d(0, ${scrollY * 0.14}px, 0)` }}
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
          />
        )}

        {/* Lapisan ornamen pola garis halus bergeser & blob ungu lembut */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ transform: `translate3d(0, ${scrollY * 0.12}px, 0)` }}
          aria-hidden="true"
        >
          <div className="animate-blob-a absolute -top-24 -left-24 w-72 h-72 md:w-[440px] md:h-[440px] rounded-full bg-[#4c42b3]/30 blur-3xl" />
          <div className="animate-blob-b absolute -bottom-28 right-0 w-80 h-80 md:w-[480px] md:h-[480px] rounded-full bg-[#100d29]/60 blur-3xl" />
          <div
            className="animate-pattern-slide absolute -inset-[120px] opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-radial-gradient(circle at 0 0, transparent 0, transparent 42px, #ffffff 43px, transparent 44px)",
            }}
          />
        </div>

        {/* Konten utama landscape 2 kolom */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 pt-8 pb-10 md:pt-14 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Kolom kiri: Logo, judul, slogan, CTA */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div
                className="animate-hero-enter flex items-center gap-3 mb-4 md:mb-5"
                style={{ animationDelay: "40ms" }}
              >
                <LogoEmblem
                  src={IMAGES.logoHero}
                  sizeClass="w-12 h-12 md:w-14 md:h-14 border-white/40 shadow-md"
                />
                <div className="text-xs md:text-sm text-[#e8dff7] flex flex-wrap items-center gap-x-2 gap-y-0.5 tracking-wide">
                  <span className="font-medium">{BUSINESS_INFO.byline}</span>
                  <span aria-hidden="true" className="text-white/45">
                    ·
                  </span>
                  <span>{BUSINESS_INFO.homeServiceLabel}</span>
                </div>
              </div>

              <h1
                className="animate-hero-enter font-display font-semibold text-white tracking-tight leading-[1.08] text-[clamp(2rem,4.4vw,3.5rem)] max-w-2xl"
                style={{
                  animationDelay: "120ms",
                  textWrap: "balance",
                }}
              >
                {BUSINESS_INFO.name}
              </h1>

              <p
                className="animate-hero-enter mt-3 md:mt-4 font-display italic text-lg md:text-2xl text-[#ede7f6]"
                style={{ animationDelay: "200ms" }}
              >
                “{BUSINESS_INFO.slogan}”
              </p>

              <p
                className="animate-hero-enter mt-3 md:mt-4 text-sm md:text-base text-[#e4dbf4] leading-relaxed max-w-xl"
                style={{ animationDelay: "260ms" }}
              >
                {BUSINESS_INFO.introLine} Untuk pria ditangani Ki Slamet dan
                wanita sama Ibu Yuni. Harga sudah ada di bawah semua, tinggal
                pilih terus chat WhatsApp.
              </p>

              <div
                className="animate-hero-enter mt-6 md:mt-8 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "320ms" }}
              >
                <a
                  href={priaWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick("waPria")}
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#2c1256] hover:bg-[#ede7f6] font-semibold text-sm md:text-base px-5 h-12 shadow-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Reservasi Pria</span>
                </a>
                <a
                  href={wanitaWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick("waWanita")}
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#ede7f6]/20 border border-white/50 text-white hover:bg-white hover:text-[#2c1256] font-semibold text-sm md:text-base px-5 h-12 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Reservasi Wanita</span>
                </a>
                <a
                  href="#layanan"
                  className="btn-press inline-flex items-center justify-center gap-1.5 rounded-full text-[#ede7f6] hover:text-white hover:bg-white/10 font-medium text-sm px-4 h-12 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Daftar Layanan</span>
                  <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Kolom kanan: Galeri landscape foto asli kedua terapis */}
            <div
              className="animate-hero-enter lg:col-span-5 flex flex-col justify-center"
              style={{
                animationDelay: "220ms",
                transform: `translate3d(0, ${scrollY * -0.04}px, 0)`,
              }}
            >
              <div className="rounded-3xl bg-white/10 border border-white/20 p-3 backdrop-blur-sm">
                <div className="grid grid-cols-2 gap-3">
                  {/* Terapis Pria: Ki Slamet */}
                  <figure className="rounded-2xl overflow-hidden bg-[#f5f1fc] border border-white/25 flex flex-col">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-[#faf8ff] to-[#e9e0f6]">
                      {!maleFailed ? (
                        <img
                          src={IMAGES.therapistMale}
                          alt="Ki Slamet — Terapis Pria Rumah Terapi Kretek Mahkota Bekasi"
                          referrerPolicy="no-referrer"
                          onError={() => setMaleFailed(true)}
                          className="w-full h-full object-contain object-bottom pt-1.5"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#3b1a6e] font-display font-semibold text-sm">
                          Ki Slamet
                        </div>
                      )}
                    </div>
                    <figcaption className="px-3 py-2.5 bg-[#1b1644] text-white border-t border-white/15">
                      <div className="font-semibold text-xs md:text-sm leading-tight">
                        Ki Slamet
                      </div>
                      <div className="text-[11px] text-[#c8c3eb] mt-0.5">
                        Khusus Pria
                      </div>
                    </figcaption>
                  </figure>

                  {/* Terapis Wanita: Ibu Yuni */}
                  <figure className="rounded-2xl overflow-hidden bg-[#f5f1fc] border border-white/25 flex flex-col">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#ede7f6]">
                      {!femaleFailed ? (
                        <img
                          src={IMAGES.therapistFemale}
                          alt="Ibu Yuni — Terapis Wanita Rumah Terapi Kretek Mahkota Bekasi"
                          referrerPolicy="no-referrer"
                          onError={() => setFemaleFailed(true)}
                          className="w-full h-full object-cover object-[50%_28%] scale-[1.24]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#1c164a] font-display font-semibold text-sm">
                          Ibu Yuni
                        </div>
                      )}
                    </div>
                    <figcaption className="px-3 py-2.5 bg-[#1b1644] text-white border-t border-white/15">
                      <div className="font-semibold text-xs md:text-sm leading-tight">
                        Ibu Yuni
                      </div>
                      <div className="text-[11px] text-[#c8c3eb] mt-0.5">
                        Khusus Wanita
                      </div>
                    </figcaption>
                  </figure>
                </div>
                <p className="mt-2.5 px-1 text-[11px] md:text-xs text-[#e0dcfa] text-center">
                  Mangun Jaya, Tambun, Bekasi · Datang ke tempat & panggilan
                  rumah
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MARQUEE HALUS */}
        <div
          className="relative z-10 border-t border-white/15 bg-[#110e2d]/55 overflow-hidden py-3"
          aria-label="Layanan utama"
        >
          <div className="animate-marquee flex items-center gap-8 text-xs md:text-sm font-medium text-[#ede7f6] tracking-wide">
            {marqueeLoop.map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="inline-flex items-center gap-8 whitespace-nowrap"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="text-white/40">
                  •
                </span>
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
