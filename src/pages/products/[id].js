import { useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { Minus, Plus, Truck, MessageCircle, ShieldCheck } from 'lucide-react';
import Navbar from '../../../components/global/Navbar.js';
import Footer, { TrustRow } from '../../../components/global/Footer.jsx';
import ProductImages from '../../../components/global/ProductImages.js';
import ProductsGrid from '../../../components/global/NewProducts/ProductsGrid';
import ProductBox from '../../../components/global/NewProducts/ProductBox.js';
import { CartContext } from '../../../components/global/CartContext.js';
import { rememberViewed } from '../../../components/global/WelcomePopup.js';
import FirstPurchasePrice from '../../../components/global/FirstPurchasePrice.js';
import { SINGLE_SIZE } from '../../../lib/pricing.js';
import { mongooseConnect } from '../../../lib/mongoose.js';
import { Product } from '../../../models/Product.js';
import { withCurrentPrices, withCurrentPricesAll } from '../../../lib/pricing.js';
import { Category } from '../../../models/Category.js';

const formatCOP = (n) =>
  Number(n || 0).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

const INFO = [
  { icon: ShieldCheck, title: 'Pandoras 100% originales', text: 'Piezas originales con su empaque.' },
  { icon: Truck, title: 'Envíos a todo Colombia', text: 'Coordinamos la entrega contigo.' },
  { icon: MessageCircle, title: 'Pedido por WhatsApp', text: 'Confirmas tu compra hablando con nosotros.' },
];

const FAQ = [
  {
    q: '¿Cómo elijo la medida de mi pulsera?',
    a: 'Mide tu muñeca con una cinta métrica justo debajo del hueso y súmale entre 1 y 2 cm para que quede cómoda con charms. Si tienes dudas, escríbenos por WhatsApp y te ayudamos.',
  },
  {
    q: '¿Cómo cuido mis piezas?',
    a: 'Guárdalas secas y por separado, y quítatelas antes de bañarte, nadar o aplicar cremas o perfume. Límpialas con un paño suave para plata o joyería.',
  },
  {
    q: '¿Cómo hago mi pedido?',
    a: 'Elige la medida, añádela al carrito y completa tus datos de entrega. Al finalizar se abre WhatsApp con el resumen de tu pedido para confirmarlo.',
  },
];

export default function ProductPage({ product, categoryName, related }) {
  // key: al pasar de una pieza a otra se reinician foto, tamaño y cantidad
  return <ProductView key={product._id} product={product} categoryName={categoryName} related={related} />;
}

function ProductView({ product, categoryName, related }) {
  const { addProduct, notifyAdded } = useContext(CartContext);
  const sizes = product.weightAndPrices || [];
  const [selected, setSelected] = useState(sizes[0] || null);
  const [quantity, setQuantity] = useState(1);

  // Para las recomendaciones del popup de bienvenida
  useEffect(() => rememberViewed(product._id), [product._id]);

  // El carrito exige un "flavor" (campo heredado): se envía el que ya tiene el producto
  const flavor = product.flavors?.[0] || 'Sin sabor';
  const brand = product.properties?.Marca;

  const details = [
    ...Object.entries(product.properties || {}),
    ['Categoría', categoryName],
    ['Medidas', sizes.filter((s) => s.weight !== SINGLE_SIZE).map((s) => s.weight).join(' · ')],
  ].filter(([, value]) => value);

  const handleAddToCart = () => {
    if (!selected) return;
    addProduct(product._id, selected.weight, selected.priceUnit, flavor, quantity);
    notifyAdded({ title: product.title, image: product.images?.[0], weight: selected.weight, quantity });
  };

  return (
    <main className="min-h-screen bg-white text-humo-ink">
      <Navbar />

      <div className="mx-auto max-w-[1400px] px-4 md:px-10">
        <nav aria-label="Ruta" className="py-5 text-xs text-humo-grey">
          <Link href="/" className="hover:text-humo-black">Inicio</Link>
          <span className="mx-2">/</span>
          <Link href="/todo" className="hover:text-humo-black">Productos</Link>
          <span className="mx-2">/</span>
          <span className="text-humo-ink">{product.title}</span>
        </nav>

        <section className="grid grid-cols-1 gap-8 pb-14 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <ProductImages images={product.images} title={product.title} />
          </div>

          <div className="min-w-0">
            {brand && <p className="text-xs uppercase tracking-[0.2em] text-humo-grey">{brand}</p>}
            <h1 className="mt-2 font-heading text-2xl font-semibold text-humo-black md:text-[32px] md:leading-tight">{product.title}</h1>
            {categoryName && (
              <span className="mt-3 inline-block rounded-full bg-humo-gold-soft px-3 py-1 text-xs text-humo-ink">{categoryName}</span>
            )}
            <div className="mt-4">
              <FirstPurchasePrice size="lg" price={selected ? selected.priceUnit : product.price} compareAt={selected ? selected.compareAt : product.compareAtPrice} />
            </div>

            {sizes.length > 0 && !(sizes.length === 1 && sizes[0].weight === SINGLE_SIZE) && (
              <fieldset className="mt-6">
                <legend className="mb-2 text-sm">Medida: <span className="font-medium">{selected?.weight}</span></legend>
                <div className="grid grid-cols-3 gap-2 md:gap-3">
                  {sizes.map((size) => {
                    const isActive = size.weight === selected?.weight;
                    return (
                      <button
                        type="button"
                        key={size.weight}
                        aria-pressed={isActive}
                        onClick={() => setSelected(size)}
                        className={`flex flex-col items-center rounded-[5px] border bg-white px-1.5 py-3 text-center transition-colors ${
                          isActive ? 'border-humo-ink ring-1 ring-humo-ink' : 'border-humo-line hover:border-humo-grey'
                        }`}
                      >
                        {product.images?.[0] && <img src={product.images[0]} alt="" className="mb-2 h-12 w-12 object-contain" />}
                        <span className="text-xs">{size.weight}</span>
                        <span className="mt-1 text-[13px] font-semibold text-humo-black">{formatCOP(size.priceUnit)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-6">
              <span className="mb-2 block text-sm">Cantidad:</span>
              <div className="inline-flex h-11 items-center rounded-[5px] border border-humo-line">
                <button type="button" aria-label="Quitar uno" disabled={quantity === 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex h-full w-11 items-center justify-center disabled:opacity-30">
                  <Minus className="h-4 w-4" />
                </button>
                <span aria-live="polite" className="w-8 text-center text-sm">{quantity}</span>
                <button type="button" aria-label="Agregar uno" onClick={() => setQuantity((q) => q + 1)} className="flex h-full w-11 items-center justify-center">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button type="button" onClick={handleAddToCart} disabled={!selected} className="humo-btn mt-5 h-12 w-full font-medium disabled:opacity-40">
              Añadir al carrito
            </button>

            <ul className="mt-6 divide-y divide-humo-line rounded-[5px] border border-humo-line">
              {INFO.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] bg-humo-gold-soft text-humo-gold-dark">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <span className="text-sm">
                    <span className="block font-medium">{title}</span>
                    <span className="text-xs text-humo-grey">{text}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-humo-line">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="group border-b border-humo-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-sm [&::-webkit-details-marker]:hidden">
                    {q}
                    <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-humo-grey">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1100px] pb-16">
          <h2 className="border-b border-humo-line pb-4 font-heading text-xl uppercase text-humo-black md:text-[25px]">Descripción</h2>
          <div className="grid grid-cols-1 gap-10 pt-8 md:grid-cols-2 md:gap-16">
            <div className="min-w-0">
              <h3 className="mb-4 font-heading text-base text-humo-black">Descripción</h3>
              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#555555]">{product.description}</p>
            </div>
            <div className="min-w-0">
              <h3 className="mb-4 font-heading text-base text-humo-black">Acerca de la pieza</h3>
              <dl className="border-t border-humo-line">
                {details.map(([name, value]) => (
                  <div key={name} className="grid grid-cols-[110px_1fr] gap-4 border-b border-humo-line py-3 text-sm">
                    <dt className="font-medium">{name}</dt>
                    <dd className="break-words text-[#555555]">{Array.isArray(value) ? value.join(', ') : String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </div>

      <TrustRow />

      {related.length > 0 && (
        <section className="py-14">
          <h2 className="humo-title mb-8">Te podría interesar</h2>
          <ProductsGrid>
            {related.map((p) => <ProductBox key={p._id} {...p} />)}
          </ProductsGrid>
        </section>
      )}

      <Footer />
    </main>
  );
}

export async function getServerSideProps(context) {
  await mongooseConnect();
  const { id } = context.query;

  // Validar si existe el producto
  const product = await Product.findById(id);
  if (!product) {
    return { notFound: true };
  }

  const [category, related] = await Promise.all([
    product.category ? Category.findById(product.category) : null,
    product.category
      ? Product.find({ category: product.category, _id: { $ne: product._id } }, null, { sort: { _id: -1 }, limit: 4 })
      : [],
  ]);

  return {
    props: {
      product: withCurrentPrices(JSON.parse(JSON.stringify(product))),
      categoryName: category?.name || null,
      related: withCurrentPricesAll(JSON.parse(JSON.stringify(related))),
    },
  };
}
