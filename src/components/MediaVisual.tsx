import { useState } from "react";
import { Droplets, Flower2, Hand, Sparkles, Zap } from "lucide-react";
import { IMAGES, type ServiceItem } from "../data/catalog";

interface LogoEmblemProps {
  src?: string;
  sizeClass?: string;
  className?: string;
  alt?: string;
}

/**
 * Menampilkan emblem mahkota/laurel dari poster logo resmi dengan crop rapi
 * sehingga bersih dipakai di navbar, hero, dan footer.
 */
export function LogoEmblem({
  src = IMAGES.logoNavbar,
  sizeClass = "w-10 h-10",
  className = "",
  alt = "Logo Rumah Terapi Kretek Mahkota Bekasi",
}: LogoEmblemProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#3b1a6e] text-white flex items-center justify-center border border-[#d9cceb]/60 shrink-0 ${className}`}
        aria-label={alt}
      >
        <span className="font-display font-semibold text-sm tracking-tight">
          MB
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-[#2b1f75] border border-white/30 shrink-0 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-[50%_17%] scale-[1.55]"
      />
    </div>
  );
}

interface OilIllustrationProps {
  variant: "relax" | "strong";
  name: string;
}

/**
 * Visual botol minyak racikan berbasis SVG/CSS bernuansa ungu-putih agar seragam
 * dan siap diganti kapan saja lewat IMAGES.services.
 */
function OilIllustration({ variant, name }: OilIllustrationProps) {
  const isStrong = variant === "strong";

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${
        isStrong
          ? "bg-gradient-to-br from-[#2d1258] via-[#411d7c] to-[#5a2ea0]"
          : "bg-gradient-to-br from-[#f1ecfa] via-[#e4daf5] to-[#d5c5ee]"
      }`}
      aria-label={name}
    >
      {/* Ring ornamen tipis */}
      <div
        className={`w-40 h-40 rounded-full border ${
          isStrong ? "border-white/15" : "border-[#3b1a6e]/12"
        } absolute`}
      />
      <div
        className={`w-28 h-28 rounded-full border ${
          isStrong ? "border-white/15" : "border-[#3b1a6e]/15"
        } absolute`}
      />

      {/* Ilustrasi botol apotek/terapi */}
      <svg
        viewBox="0 0 120 140"
        className="relative z-10 w-[56%] h-[82%] max-w-[118px] drop-shadow-sm"
        role="img"
        aria-label={name}
      >
        {/* Tutup botol */}
        <rect
          x="45"
          y="10"
          width="30"
          height="16"
          rx="4"
          fill={isStrong ? "#f7f3ff" : "#3b1a6e"}
        />
        <line
          x1="50"
          y1="14"
          x2="50"
          y2="22"
          stroke={isStrong ? "#c6b2e6" : "#6c4aa3"}
          strokeWidth="1.5"
        />
        <line
          x1="56"
          y1="14"
          x2="56"
          y2="22"
          stroke={isStrong ? "#c6b2e6" : "#6c4aa3"}
          strokeWidth="1.5"
        />
        <line
          x1="62"
          y1="14"
          x2="62"
          y2="22"
          stroke={isStrong ? "#c6b2e6" : "#6c4aa3"}
          strokeWidth="1.5"
        />
        <line
          x1="68"
          y1="14"
          x2="68"
          y2="22"
          stroke={isStrong ? "#c6b2e6" : "#6c4aa3"}
          strokeWidth="1.5"
        />

        {/* Leher botol */}
        <rect
          x="49"
          y="26"
          width="22"
          height="12"
          fill={isStrong ? "#563096" : "#6e4ea3"}
        />

        {/* Bahu & badan botol */}
        <path
          d="M49 38 C49 46, 30 50, 30 66 L30 118 C30 124, 34 128, 40 128 L80 128 C86 128, 90 124, 90 118 L90 66 C90 50, 71 46, 71 38 Z"
          fill={isStrong ? "#1c0d36" : "#4c1d95"}
        />

        {/* Kilau kaca halus */}
        <path
          d="M38 66 L38 114"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Label botol */}
        <rect
          x="36"
          y="72"
          width="48"
          height="38"
          rx="4"
          fill={isStrong ? "#fbf9ff" : "#fbf9ff"}
        />
        <rect
          x="39"
          y="75"
          width="42"
          height="32"
          rx="2.5"
          fill="none"
          stroke="#c9b6e6"
          strokeWidth="1"
        />
        <text
          x="60"
          y="87"
          textAnchor="middle"
          fontSize="6"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          fill="#4c1d95"
          letterSpacing="0.6"
        >
          MAHKOTA
        </text>
        <text
          x="60"
          y="96"
          textAnchor="middle"
          fontSize="5.4"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="700"
          fill="#1c0d36"
        >
          {isStrong ? "SUPER HANGAT" : "RELAKSASI"}
        </text>
        <text
          x="60"
          y="103.5"
          textAnchor="middle"
          fontSize="4.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#5a4678"
        >
          100 ML
        </text>
      </svg>
    </div>
  );
}

interface ServiceMediaProps {
  service: ServiceItem;
}

/**
 * Menampilkan gambar layanan:
 * - Override dari IMAGES.services[id] jika diisi
 * - Foto asli Ki Slamet untuk kategori Pria
 * - Foto asli terapis wanita untuk kategori Wanita
 * - Ilustrasi botol SVG ungu-putih untuk Minyak Racikan
 */
export function ServiceMedia({ service }: ServiceMediaProps) {
  const [failed, setFailed] = useState(false);
  const imageSrc = IMAGES.services[service.id];
  const isOil = service.category === "Minyak";

  if (isOil && (!imageSrc || failed)) {
    return (
      <OilIllustration
        variant={service.visualKind === "oil-strong" ? "strong" : "relax"}
        name={service.name}
      />
    );
  }

  const renderFallbackIcon = () => {
    switch (service.visualKind) {
      case "listrik":
        return <Zap className="w-7 h-7" strokeWidth={1.6} />;
      case "lulur":
      case "hotstone":
        return <Flower2 className="w-7 h-7" strokeWidth={1.6} />;
      case "oil-relax":
      case "oil-strong":
      case "bekam":
        return <Droplets className="w-7 h-7" strokeWidth={1.6} />;
      case "kretek":
      case "bayi":
        return <Sparkles className="w-7 h-7" strokeWidth={1.6} />;
      default:
        return <Hand className="w-7 h-7" strokeWidth={1.6} />;
    }
  };

  if (!imageSrc || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#272063] to-[#1a1547] text-[#ede7f6] flex flex-col items-center justify-center gap-1.5 p-3">
        {renderFallbackIcon()}
        <span className="text-[11px] font-medium text-[#d4cff2] text-center leading-tight">
          {service.name}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${
        isOil ? "bg-[#f8f7ff]" : "bg-[#1a1646]"
      }`}
    >
      <img
        src={imageSrc}
        alt={`${service.name}${isOil ? " 100 ml" : ` — Khusus ${service.category}`}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
          isOil
            ? "object-contain object-center p-2"
            : "object-cover object-center"
        }`}
      />
      {!isOil && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#221d54]/60 to-transparent"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
