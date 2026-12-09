import { useState } from "react";
import Link from "next/link";
import { formatCOP, mainSize, smallestSize } from "./helpers";
import FirstPurchasePrice from "../FirstPurchasePrice";
import { SINGLE_SIZE } from "../../../lib/pricing.js";

// Card del catálogo: marca, nombre, precio de la medida principal y de la más pequeña
export default function CatalogCard({ product }) {
  const { _id, title, images = [], properties } = product;
  const [photo, setPhoto] = useState(0);
  const url = "/products/" + _id;

  const { Marca: brand, ...rest } = properties || {};
  // Cualquier otra propiedad del producto (p. ej. acordes) sale como etiqueta
  const tags = Object.values(rest).flat().filter(Boolean).slice(0, 3);

  const main = mainSize(product);
  const small = smallestSize(product);
  const hasSmall = small && main && small.weight !== main.weight;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-[5px] bg-humo-soft p-2 md:p-3">
      <Link href={url} className="block aspect-square overflow-hidden" tabIndex={-1} aria-hidden="true">
        {images[photo] && (
          <img
            src={images[photo]}
            alt=""
            loading="lazy"
            className="h-full w-full object-contain p-3 mix-blend-multiply transition-transform duration-500 hover:scale-105"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-3">
        {brand && <p className="truncate text-[11px] uppercase tracking-wide text-humo-grey">{brand}</p>}
        <h2 className="mt-1 font-heading text-sm leading-snug text-humo-black md:text-base">
          <Link href={url} className="hover:underline">{title}</Link>
        </h2>

        {tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1">
            {tags.map((t) => (
              <li key={t} className="rounded-full bg-humo-gold-soft px-2.5 py-0.5 text-[11px] text-humo-ink">{t}</li>
            ))}
          </ul>
        )}

        <div className="mt-2">
          <FirstPurchasePrice
            price={main ? main.priceUnit : product.price}
            compareAt={main ? main.compareAt : product.compareAtPrice}
            prefix={main?.weight && main.weight !== SINGLE_SIZE && <span className="text-[11px] text-humo-grey">{main.weight}</span>}
          />
        </div>
        {hasSmall && (
          <p className="mt-1 text-[11px] text-humo-grey">
            {`o ${small.weight} por `}
            {formatCOP(small.priceUnit)}
          </p>
        )}

        <div className="mt-auto pt-3">
          {images.length > 1 && (
            <div className="mb-3 flex justify-center gap-1.5">
              {images.slice(0, 4).map((src, i) => (
                <button
                  type="button"
                  key={src}
                  onClick={() => setPhoto(i)}
                  aria-label={`Ver foto ${i + 1} de ${title}`}
                  aria-pressed={i === photo}
                  className={`h-8 w-8 overflow-hidden border bg-white p-0.5 transition-colors ${
                    i === photo ? "border-humo-ink" : "border-humo-line hover:border-humo-grey"
                  }`}
                >
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
          <Link href={url} aria-label={`Seleccionar opciones de ${title}`} className="humo-btn-outline w-full !px-2 text-center text-xs">
            Seleccionar opciones
          </Link>
        </div>
      </div>
    </article>
  );
}
