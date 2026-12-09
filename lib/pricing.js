// ─────────────────────────────────────────────────────────────────────────────
// PRECIOS DE LA TIENDA
//
// PRICE_INCREASE: el proveedor subió sus precios (aranceles), así que el precio
// regular es el guardado en la base + este porcentaje. Para volver a los precios
// de la base, poner 0. Cuando el admin ya tenga los precios nuevos, también poner 0.
//
// SALE: oferta para todos, con fecha de inicio y fin (hora de Colombia). Mientras
// está vigente, `priceUnit` es el precio de oferta (lo que se cobra) y `compareAt`
// el precio regular (el tachado). Al vencer se apaga sola: sin tachado y se cobra
// el precio regular. La fecha se revisa en el servidor en cada visita.
//
// FIRST_PURCHASE: código de primera compra. No se acumula con SALE.
//
// Todo se aplica en el servidor, una sola vez, al cargar los productos: tarjetas,
// ficha, búsqueda, carrito y pedido por WhatsApp usan el mismo precio.
// ─────────────────────────────────────────────────────────────────────────────
export const PRICE_INCREASE = 0.1;

export const SALE = {
  rate: 0.1,
  startsAt: '2026-12-07T00:00:00-05:00',
  endsAt: '2026-12-22T23:59:59-05:00',
  label: 'Oferta de temporada',
  until: '22 de diciembre', // texto que se muestra en la tienda
  period: 'del 7 al 22 de diciembre de 2026, hasta las 11:59 p. m. (hora de Colombia)',
};

export const FIRST_PURCHASE = {
  code: 'BIENVENIDA10',
  rate: 0.1,
};

export const saleActive = (now = new Date()) =>
  SALE.rate > 0 && now >= new Date(SALE.startsAt) && now <= new Date(SALE.endsAt);

// Redondea hacia arriba a la centena. Se calcula en enteros (milésimas) porque
// 230000 * 1.1 da 253000.00000000003 en JavaScript y subiría a $253.100.
const PER_MILLE = Math.round(PRICE_INCREASE * 1000);
export const adjustPrice = (n) =>
  typeof n === 'number' && n > 0 ? Math.ceil(Math.round((n * (1000 + PER_MILLE)) / 1000) / 100) * 100 : n;

const isPrice = (n) => typeof n === 'number' && n > 0;
const salePrice = (regular) => regular - Math.round(regular * SALE.rate);

// Precio regular y, si hay oferta, precio de oferta + precio tachado
function priceFields(stored, onSale) {
  const regular = adjustPrice(stored);
  if (!onSale || !isPrice(regular)) return { price: regular, compareAt: null };
  return { price: salePrice(regular), compareAt: regular };
}

// Producto sin medidas cargadas en el admin: se vende con su precio base como medida "Única".
// Así se puede añadir al carrito igual (la tienda y el carrito trabajan con medidas).
export const SINGLE_SIZE = 'Única';
const sizesOf = (product) => {
  const list = product.weightAndPrices || [];
  if (list.length || !isPrice(product.price)) return list;
  return [{ weight: SINGLE_SIZE, priceUnit: product.price }];
};

// Recibe un producto ya convertido a objeto plano (JSON.parse/toObject)
export function withCurrentPrices(product, now = new Date()) {
  if (!product) return product;
  const onSale = saleActive(now);
  const base = priceFields(product.price, onSale);
  return {
    ...product,
    price: base.price,
    compareAtPrice: base.compareAt,
    priceCOL: adjustPrice(product.priceCOL),
    weightAndPrices: sizesOf(product).map((wp) => {
      const f = priceFields(wp.priceUnit, onSale);
      return { ...wp, priceUnit: f.price, compareAt: f.compareAt };
    }),
  };
}

export const withCurrentPricesAll = (products, now = new Date()) =>
  (products || []).map((p) => withCurrentPrices(p, now));

export const firstPurchaseDiscount = (amount) => Math.round(amount * FIRST_PURCHASE.rate);
export const withFirstPurchase = (amount) => amount - firstPurchaseDiscount(amount);
export const isFirstPurchaseCode = (code) =>
  String(code || '').trim().toUpperCase() === FIRST_PURCHASE.code;
