import { useState } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import {
  formatRupiah,
  type ServiceItem,
  type ServiceVariant,
} from "../data/catalog";
import { ServiceMedia } from "./MediaVisual";

interface ServiceCardProps {
  service: ServiceItem;
  qtyInCartForVariant: (serviceId: string, variantId: string) => number;
  onAdd: (service: ServiceItem, variant: ServiceVariant) => void;
  visible: boolean;
  delayMs?: number;
}

export function ServiceCard({
  service,
  qtyInCartForVariant,
  onAdd,
  visible,
  delayMs = 0,
}: ServiceCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    service.variants[0].id
  );
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    service.variants.find((v) => v.id === selectedVariantId) ??
    service.variants[0];

  const qtyInCart = qtyInCartForVariant(service.id, activeVariant.id);

  const handleAdd = () => {
    onAdd(service, activeVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  };

  const categoryLabel =
    service.category === "Minyak"
      ? service.unitNote || "Minyak · 100 ml"
      : `Khusus ${service.category}`;

  return (
    <article
      style={{ transitionDelay: `${Math.min(delayMs, 240)}ms` }}
      className={`reveal-card ${visible ? "is-visible" : ""} group flex flex-col h-full rounded-2xl bg-[#221d54] border border-[#3c3585] hover:border-[#665cc4] overflow-hidden transition-all duration-200 hover:shadow-[0_14px_32px_-16px_rgba(9,7,28,0.85)]`}
    >
      {/* 1. Visual landscape 4:3 */}
      <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#342e74]">
        <ServiceMedia service={service} />
      </div>

      {/* Badan kartu */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        {/* 2. Label kategori teks tipis */}
        <p className="text-[11px] font-medium text-[#c4bfe8] tracking-wide truncate">
          {categoryLabel}
        </p>

        {/* 3. Nama layanan */}
        <h3 className="mt-1 font-display font-semibold text-[15px] sm:text-lg text-[#f8f7ff] leading-snug">
          {service.name}
        </h3>

        {/* 4. Deskripsi singkat */}
        <p className="mt-1 text-xs sm:text-[13px] text-[#c8c3eb] leading-relaxed line-clamp-2 min-h-[2.45rem]">
          {service.description}
        </p>

        {/* Bagian kontrol sejajar di bawah kartu */}
        <div className="mt-auto pt-3 flex flex-col gap-2.5">
          {/* 5. Dropdown Pilih Durasi/Paket */}
          {service.variants.length > 1 ? (
            <div className="relative">
              <label htmlFor={`variant-${service.id}`} className="sr-only">
                Pilih Durasi/Paket untuk {service.name} ({service.category})
              </label>
              <select
                id={`variant-${service.id}`}
                value={selectedVariantId}
                onChange={(e) => setSelectedVariantId(e.target.value)}
                className="w-full appearance-none rounded-xl bg-[#161336] border border-[#453d96] text-[#f8f7ff] text-xs sm:text-[13px] font-medium h-9 pl-3 pr-8 focus:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/25 transition-colors cursor-pointer"
              >
                {service.variants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.id}
                    className="bg-[#1b1644] text-white"
                  >
                    {variant.label} — {formatRupiah(variant.price)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none w-4 h-4 text-[#cbc6ec] absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          ) : (
            <div className="h-9 px-3 rounded-xl bg-[#161336] border border-[#352f78] flex items-center text-xs sm:text-[13px] font-medium text-[#c8c3eb]">
              {activeVariant.label}
            </div>
          )}

          {/* 6. Harga */}
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-semibold text-sm sm:text-base text-white tabular-nums">
              {formatRupiah(activeVariant.price)}
            </span>
            {qtyInCart > 0 && (
              <span className="text-[11px] font-medium text-[#c8c3eb] tabular-nums whitespace-nowrap">
                {qtyInCart} di keranjang
              </span>
            )}
          </div>

          {/* 7. Tombol + Tambah ramah jempol */}
          <button
            type="button"
            onClick={handleAdd}
            className={`btn-press w-full h-10 sm:h-11 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              justAdded
                ? "bg-[#3c3196] text-white border border-white/25"
                : "bg-[#f5f3ff] hover:bg-white text-[#1c164a]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ditambahkan</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tambah</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
