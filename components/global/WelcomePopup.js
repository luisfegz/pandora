import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Check, Copy, X } from 'lucide-react';
import { HumoLogo } from './Navbar';
import { formatCOP, mainSize, smallestSize } from './Catalog/helpers';
import FirstPurchasePrice from './FirstPurchasePrice';
import { FIRST_PURCHASE, SALE, saleActive } from '../../lib/pricing.js';

// ─────────────────────────────────────────────────────────────────────────────
// Popup de bienvenida (primera compra). Reglas:
// - Aparece a los DELAY_MS, al bajar SCROLL_RATIO de la página o, en computador,
//   al llevar el mouse hacia la barra para salir; lo que pase primero.
// - Nunca apenas carga la página ni en HIDDEN_ON (carrito, políticas).
// - Si lo cierran, no vuelve en SNOOZE_DAYS. Si activan el código, no vuelve.
// ─────────────────────────────────────────────────────────────────────────────
const DELAY_MS = 8000;
const SCROLL_RATIO = 0.4;
const SNOOZE_DAYS = 7;
const HIDDEN_ON = ['/cart', '/politicas'];

const STATE_KEY = 'humo-popup';
const RECENT_KEY = 'humo-vistos';
export const COUPON_KEY = 'humo-cupon';

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

// Se llama desde la ficha de producto
export function rememberViewed(id) {
  if (!id) return;
  const recent = read(RECENT_KEY, []).filter((x) => x !== id);
  localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recent].slice(0, 8)));
}

function shouldWait() {
  const state = read(STATE_KEY, {});
  if (state.claimed || localStorage.getItem(COUPON_KEY)) return true;
  return state.closedAt && Date.now() - state.closedAt < SNOOZE_DAYS * 864e5;
}

function Recommended({ product, onNavigate }) {
  const main = mainSize(product);
  const small = smallestSize(product);
  const price = main ? main.priceUnit : product.price;
  const compareAt = main ? main.compareAt : product.compareAtPrice;
  const hasSmall = small && main && small.weight !== main.weight;
  return (
    <li>
      <Link href={`/products/${product._id}`} onClick={onNavigate} className="flex gap-4 rounded-[5px] bg-humo-soft p-3 transition-colors hover:bg-[#efefef]">
        <span className="h-20 w-20 shrink-0 overflow-hidden rounded-[5px] bg-white">
          {product.images?.[0] && <img src={product.images[0]} alt="" loading="lazy" className="h-full w-full object-contain p-1.5" />}
        </span>
        <span className="min-w-0 flex-1">
          {product.properties?.Marca && <span className="block truncate text-[10px] uppercase tracking-wide text-humo-grey">{product.properties.Marca}</span>}
          <span className="block font-heading text-[15px] leading-snug text-humo-black">{product.title}</span>
          {main?.weight && <span className="mt-1 block text-[11px] text-humo-grey">{main.weight}</span>}
          <FirstPurchasePrice price={price} compareAt={compareAt} />
          {hasSmall && (
            <span className="block text-[11px] text-humo-grey">
              {`o ${small.weight} por `}
              {formatCOP(small.priceUnit)}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

export default function WelcomePopup() {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false); // montado
  const [shown, setShown] = useState(false); // animación de entrada
  const [products, setProducts] = useState(null);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const hidden = HIDDEN_ON.includes(pathname);

  const show = useCallback(() => {
    if (shouldWait()) return;
    lastFocus.current = document.activeElement;
    setOpen(true);
  }, []);

  // Disparadores
  useEffect(() => {
    if (open || hidden || shouldWait()) return;
    const timer = setTimeout(show, DELAY_MS);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_RATIO) show();
    };
    const onLeave = (e) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    window.addEventListener('scroll', onScroll, { passive: true });
    if (desktop) document.documentElement.addEventListener('mouseout', onLeave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('mouseout', onLeave);
    };
  }, [open, hidden, show]);

  // Al abrir: recomendados, animación, foco, sin scroll de fondo y Escape
  useEffect(() => {
    if (!open) return;
    const ids = read(RECENT_KEY, []).join(',');
    fetch(`/api/recomendados?ids=${encodeURIComponent(ids)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setProducts)
      .catch(() => setProducts([]));
    const raf = requestAnimationFrame(() => setShown(true));
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function finish(state) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    setShown(false);
    setTimeout(() => {
      setOpen(false);
      lastFocus.current?.focus?.();
    }, 300);
  }
  const close = () => finish({ closedAt: Date.now() });
  const claim = () => {
    localStorage.setItem(COUPON_KEY, FIRST_PURCHASE.code);
    finish({ claimed: true });
  };

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(FIRST_PURCHASE.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  // Si la persona navega a una página excluida con el popup abierto, se cierra sin castigar
  useEffect(() => {
    if (open && hidden) {
      setShown(false);
      setOpen(false);
    }
  }, [open, hidden]);

  if (!open) return null;
  const onSale = saleActive();
  const percent = Math.round((onSale ? SALE.rate : FIRST_PURCHASE.rate) * 100);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo">
      <div
        onClick={close}
        aria-hidden="true"
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
      />

      <div
        className={`absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col overflow-hidden rounded-t-[12px] bg-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none
          sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none
          ${shown ? 'translate-x-0 translate-y-0' : 'translate-y-full sm:translate-x-full sm:translate-y-0'}`}
      >
        <div className="relative flex shrink-0 items-center justify-center border-b border-humo-line py-4">
          <HumoLogo />
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center text-humo-ink hover:opacity-70"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {onSale ? (
          <section className="bg-humo-ink px-6 py-8 text-center text-white">
            <p className="text-[11px] uppercase tracking-[0.3em] text-humo-gold">{SALE.label}</p>
            <h2 id="bienvenida-titulo" className="mt-3 font-heading text-2xl uppercase leading-tight">
              Bienvenido a Pandoras Latam
            </h2>
            <p className="mt-4 font-heading text-[28px] font-semibold text-humo-gold">-{percent}% en toda la tienda</p>
            <p className="mx-auto mt-3 max-w-[300px] text-sm leading-relaxed text-white/85">
              Pulseras y charms con los precios ya rebajados, sin código. Válido hasta el {SALE.until}.
            </p>
            <Link href="/todo" onClick={close} className="mt-6 inline-flex w-full max-w-[280px] items-center justify-center rounded-[5px] bg-white px-5 py-3 text-sm font-medium uppercase tracking-wider text-humo-ink transition-colors hover:bg-humo-gold-soft">
              Ver pulseras y charms
            </Link>
            <p className="mt-3 text-[11px] text-white/60">
              No acumulable con otros descuentos. Ver{' '}
              <Link href="/politicas#precios-pagos" onClick={close} className="underline">condiciones</Link>.
            </p>
          </section>
          ) : (
          <section className="bg-humo-ink px-6 py-8 text-center text-white">
            <p className="text-[11px] uppercase tracking-[0.3em] text-humo-gold">Primera compra</p>
            <h2 id="bienvenida-titulo" className="mt-3 font-heading text-2xl uppercase leading-tight">
              Bienvenido a Pandoras Latam
            </h2>
            <p className="mt-4 font-heading text-[28px] font-semibold text-humo-gold">{percent}% de descuento</p>
            <p className="mx-auto mt-3 max-w-[300px] text-sm leading-relaxed text-white/85">
              Usa este código al finalizar tu pedido y te descontamos el {percent}% en tu primera compra.
            </p>

            <div className="mx-auto mt-5 flex max-w-[280px] items-stretch overflow-hidden rounded-[5px] border border-dashed border-humo-gold">
              <span className="flex flex-1 items-center justify-center py-2.5 text-[15px] font-semibold tracking-[0.15em] text-humo-gold">
                {FIRST_PURCHASE.code}
              </span>
              <button
                type="button"
                onClick={copyCode}
                aria-label="Copiar código"
                className="flex w-12 items-center justify-center border-l border-dashed border-humo-gold text-humo-gold hover:bg-white/10"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <p role="status" className="mt-1 h-4 text-[11px] text-humo-gold">{copied ? 'Código copiado' : ''}</p>

            <button type="button" onClick={claim} className="mt-3 w-full max-w-[280px] rounded-[5px] bg-white px-5 py-3 text-sm font-medium uppercase tracking-wider text-humo-ink transition-colors hover:bg-humo-gold-soft">
              Activar mi descuento
            </button>
            <p className="mt-3 text-[11px] text-white/60">
              Se aplica solo en el carrito. Una vez por cliente, no acumulable. Ver{' '}
              <Link href="/politicas#precios-pagos" onClick={close} className="underline">condiciones</Link>.
            </p>
          </section>
          )}

          <section className="px-6 py-6">
            <h3 className="flex items-center gap-2 text-sm text-humo-ink">
              Recomendado
              {products?.length > 0 && (
                <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-humo-ink px-1 text-[11px] text-white">{products.length}</span>
              )}
            </h3>
            <p className="mt-1 text-[11px] text-humo-grey">{onSale ? `Precios de oferta hasta el ${SALE.until}.` : 'Precio con tu código de primera compra.'}</p>
            {!products ? (
              <ul className="mt-4 space-y-3" aria-hidden="true">
                {[0, 1].map((i) => <li key={i} className="h-[104px] animate-pulse rounded-[5px] bg-humo-soft" />)}
              </ul>
            ) : (
              <ul className="mt-4 space-y-3">
                {products.map((p) => <Recommended key={p._id} product={p} onNavigate={close} />)}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
