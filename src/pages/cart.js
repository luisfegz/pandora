import { useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Banknote, ChevronDown, Landmark, Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import ClipLoader from 'react-spinners/ClipLoader';
import Navbar from '../../components/global/Navbar';
import Footer from '../../components/global/Footer';
import WhatsAppIcon from '../../components/icons/WhatsAppIcon';
import { CartContext } from '../../components/global/CartContext';
import { COUPON_KEY } from '../../components/global/WelcomePopup';
import { FIRST_PURCHASE, SALE, firstPurchaseDiscount, isFirstPurchaseCode } from '../../lib/pricing.js';

// Número que recibe los pedidos
const ORDER_WHATSAPP = '573158659218';
const SAVED_KEY = 'humo-datos-entrega';

const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare',
  'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena',
  'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander',
  'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada',
];

// Opciones del checkout: se pueden editar o agregar aquí.
// Envío: `price` es el texto de la derecha; `oldPrice` (opcional) sale tachado encima.
const SHIPPING_METHODS = [
  {
    id: 'domicilio',
    label: 'Envío a domicilio',
    price: 'Se confirma por WhatsApp',
    oldPrice: null,
  },
];

// Emblemas de tarjeta (dibujados aquí, sin imágenes externas)
function CardBadges() {
  const box = 'flex h-5 w-8 items-center justify-center rounded-[3px] border';
  return (
    <span className="flex shrink-0 gap-1" aria-hidden="true">
      <span className={`${box} border-[#1a1f71] bg-[#1a1f71] text-[8px] font-extrabold italic tracking-tight text-white`}>VISA</span>
      <span className={`${box} border-[#d9d9d9] bg-white`}>
        <svg viewBox="0 0 24 16" className="h-3.5 w-5">
          <circle cx="9" cy="8" r="6" fill="#eb001b" />
          <circle cx="15" cy="8" r="6" fill="#f79e1b" fillOpacity="0.9" />
        </svg>
      </span>
      <span className={`${box} border-[#2e77bc] bg-[#2e77bc] text-[7px] font-bold tracking-tight text-white`}>AMEX</span>
    </span>
  );
}

const PAYMENT_METHODS = [
  {
    id: 'transferencia',
    label: 'Transferencia bancaria',
    detail: 'Al confirmar tu pedido por WhatsApp te enviamos los datos de la cuenta para hacer la transferencia.',
    icon: Landmark,
  },
  {
    id: 'contraentrega',
    label: 'Efectivo contra entrega',
    detail: 'Pagas en efectivo cuando recibes tu pedido. Te confirmamos por WhatsApp si está disponible en tu ciudad.',
    icon: Banknote,
  },
  {
    // Visible pero bloqueada hasta tener pasarela de pago
    id: 'tarjeta',
    label: 'Tarjeta de crédito',
    note: 'Próximamente',
    badges: CardBadges,
    disabled: true,
  },
];

const EMPTY_FORM = {
  email: '', nombre: '', apellidos: '', cedula: '', direccion: '', apartamento: '',
  ciudad: '', departamento: '', codigoPostal: '', telefono: '',
};

const formatCOP = (n) =>
  Number(n || 0).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

const boxClass =
  'relative block min-w-0 rounded-[5px] border border-[#d9d9d9] bg-white px-3 pb-1.5 pt-2 transition-colors focus-within:border-humo-gold-dark focus-within:ring-1 focus-within:ring-humo-gold-dark';
const controlClass = 'w-full scroll-mt-56 bg-transparent text-base text-humo-ink outline-none md:text-sm';

// Lista de opciones con radio, al estilo de la referencia
function OptionGroup({ name, legend, options, value, onChange, hint }) {
  return (
    <fieldset className="mt-8">
      <legend className="text-lg font-semibold text-humo-black">{legend}</legend>
      {hint && <p className="mt-1 text-xs text-[#6b6b6b]">{hint}</p>}
      <div className="mt-3 overflow-hidden rounded-[5px] border border-[#d9d9d9]">
        {options.map((option, i) => {
          const checked = option.id === value;
          const Icon = option.icon;
          const Badges = option.badges;
          const { disabled } = option;
          return (
            <div
              key={option.id}
              className={`${i > 0 ? 'border-t border-[#d9d9d9]' : ''} ${
                checked ? 'relative bg-[#fbf7ec] outline outline-1 -outline-offset-1 outline-humo-gold-dark' : disabled ? 'bg-[#f3f3f3]' : 'bg-white'
              }`}
            >
              <label
                aria-disabled={disabled || undefined}
                className={`flex items-center gap-3 px-4 py-3.5 text-sm ${disabled ? 'cursor-not-allowed text-[#9a9a9a]' : 'cursor-pointer'}`}
              >
                <input
                  type="radio"
                  name={name}
                  value={option.id}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onChange(option.id)}
                  className="h-4 w-4 shrink-0 accent-[#8a6d2f] disabled:cursor-not-allowed"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{option.label}</span>
                  {option.note && <span className="block text-xs">{option.note}</span>}
                </span>
                {option.price && (
                  <span className="max-w-[48%] text-right text-[13px] leading-tight">
                    {option.oldPrice && <s className="block text-xs text-[#9a9a9a]">{option.oldPrice}</s>}
                    <span className="font-medium">{option.price}</span>
                  </span>
                )}
                {Badges && <span className={disabled ? 'opacity-50 grayscale' : ''}><Badges /></span>}
                {Icon && <Icon className="h-5 w-5 shrink-0 text-humo-gold-dark" strokeWidth={1.5} />}
              </label>
              {checked && option.detail && (
                <p className="border-t border-[#ece6d8] px-4 py-3 text-xs leading-relaxed text-[#555555]">{option.detail}</p>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function Field({ label, optional, className = '', ...props }) {
  return (
    <label className={`${boxClass} ${className}`}>
      <span className="block truncate text-[11px] text-humo-grey">{label}{optional && ' (opcional)'}</span>
      <input type="text" required={!optional} className={controlClass} {...props} />
    </label>
  );
}

export default function CartPage() {
  const { cartProducts, cartLoaded, setCartProducts, addProduct, removeProduct } = useContext(CartContext);
  const [products, setProducts] = useState(null); // null = todavía no se han consultado
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [remember, setRemember] = useState(false);
  const [sentUrl, setSentUrl] = useState('');
  const [shipping, setShipping] = useState(SHIPPING_METHODS[0].id);
  const [payment, setPayment] = useState(PAYMENT_METHODS[0].id);
  const [codeInput, setCodeInput] = useState('');
  const [codeApplied, setCodeApplied] = useState(false);
  const [codeError, setCodeError] = useState('');

  const hasItems = cartProducts.length > 0;

  function loadProducts() {
    setLoadError(false);
    axios
      .post('/api/cart', { ids: cartProducts })
      .then((res) => setProducts(res.data))
      .catch(() => setLoadError(true));
  }

  // Se consulta una sola vez: en esta página solo cambian cantidades o se eliminan productos
  useEffect(() => {
    if (cartLoaded && hasItems) loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartLoaded]);

  // Código activado desde el popup de bienvenida
  useEffect(() => {
    const saved = localStorage.getItem(COUPON_KEY);
    if (isFirstPurchaseCode(saved)) setCodeApplied(true);
  }, []);

  function applyCode(e) {
    e.preventDefault();
    if (isFirstPurchaseCode(codeInput)) {
      localStorage.setItem(COUPON_KEY, FIRST_PURCHASE.code);
      setCodeApplied(true);
      setCodeInput('');
      setCodeError('');
    } else {
      setCodeError('Ese código no es válido.');
    }
  }
  function removeCode() {
    localStorage.removeItem(COUPON_KEY);
    setCodeApplied(false);
  }

  // Datos de entrega guardados en este navegador
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY));
      if (saved) {
        setForm((prev) => ({ ...prev, ...saved }));
        setRemember(true);
      }
    } catch {}
  }, []);

  // Precio y tamaño se toman del producto actual, no de lo guardado en el navegador
  const lines = (products ? cartProducts : []).map((item) => {
    const product = products.find((p) => p._id === item.id);
    const size = product?.weightAndPrices.find((w) => w.weight === item.weight);
    return { item, product, size, subtotal: size ? size.priceUnit * item.quantity : 0 };
  });
  const available = lines.filter((l) => l.size);
  const total = available.reduce((sum, l) => sum + l.subtotal, 0);
  const units = available.reduce((sum, l) => sum + l.item.quantity, 0);
  // Oferta vigente: lo decide el servidor (los productos llegan con `compareAt`)
  const onSale = available.some((l) => l.size.compareAt > l.size.priceUnit);
  const saleSavings = available.reduce(
    (sum, l) => sum + (l.size.compareAt > l.size.priceUnit ? (l.size.compareAt - l.size.priceUnit) * l.item.quantity : 0),
    0,
  );
  const regularTotal = total + saleSavings;
  const codeActive = codeApplied && !onSale; // el código no se acumula con la oferta
  const discount = codeActive ? firstPurchaseDiscount(total) : 0; // no incluye el envío
  const grandTotal = total - discount;
  const percent = Math.round(FIRST_PURCHASE.rate * 100);
  const salePercent = Math.round(SALE.rate * 100);

  const removeLine = (item) => setCartProducts((prev) => prev.filter((p) => p !== item));

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
  });
  const digits = (name, max) => ({
    ...field(name),
    inputMode: 'numeric',
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value.replace(/\D/g, '').slice(0, max) })),
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!available.length) return;

    if (remember) {
      const { cedula, ...safe } = form; // la cédula no se guarda en el navegador
      localStorage.setItem(SAVED_KEY, JSON.stringify(safe));
    } else {
      localStorage.removeItem(SAVED_KEY);
    }

    const message = [
      'Hola, me gustaría realizar un pedido con los siguientes detalles:',
      '',
      ...available.map((l) => `- ${l.product.title} (Medida: ${l.item.weight}, Cantidad: ${l.item.quantity}): ${formatCOP(l.subtotal)}`),
      '',
      `Cantidad total de productos: ${units}`,
      onSale ? `${SALE.label} -${salePercent}% (hasta el ${SALE.until}), ya aplicada. Ahorro: ${formatCOP(saleSavings)}` : null,
      `Subtotal: ${formatCOP(total)}`,
      codeActive ? `Código de primera compra ${FIRST_PURCHASE.code} (-${percent}%): -${formatCOP(discount)}` : null,
      `Total de la compra: ${formatCOP(grandTotal)}`,
      '',
      'Datos de entrega:',
      `Nombre: ${form.nombre} ${form.apellidos}`,
      `Cédula: ${form.cedula}`,
      `Teléfono: ${form.telefono}`,
      `Email: ${form.email}`,
      `Dirección: ${form.direccion}`,
      form.apartamento ? `Casa, apartamento, etc.: ${form.apartamento}` : null,
      `Ciudad: ${form.ciudad}`,
      `Departamento: ${form.departamento}`,
      form.codigoPostal ? `Código postal: ${form.codigoPostal}` : null,
      '',
      `Método de envío: ${SHIPPING_METHODS.find((m) => m.id === shipping).label}`,
      `Método de pago: ${PAYMENT_METHODS.find((m) => m.id === payment).label}`,
    ].filter((line) => line !== null).join('\n');

    const url = `https://wa.me/${ORDER_WHATSAPP}?text=${encodeURIComponent(message)}`;
    setSentUrl(url);
    window.open(url, '_blank');
  }

  if (!cartLoaded || !hasItems) {
    return (
      <main className="min-h-screen bg-white text-humo-ink">
        <Navbar />
        <section className="flex min-h-[420px] flex-col items-center justify-center px-4 py-16 text-center">
          {cartLoaded ? (
            <>
              <h1 className="humo-title">Tu carrito está vacío</h1>
              <p className="mt-3 text-sm text-humo-grey">Descubre nuestras pulseras y charms, y lleva la tuya.</p>
              <Link href="/todo" className="humo-btn mt-6">Ver pulseras y charms</Link>
            </>
          ) : (
            <ClipLoader color="#b08d3c" size={40} />
          )}
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-humo-ink">
      <Navbar />

      <div className="grid grid-cols-1 border-b border-humo-line lg:grid-cols-[1.15fr_1fr]">
        {/* Resumen: arriba en celular, a la derecha en computador */}
        <section aria-labelledby="resumen" className="min-w-0 border-b border-humo-line bg-[#f5f5f5] lg:order-2 lg:border-b-0 lg:border-l">
          <div className="mx-auto w-full max-w-[600px] px-4 py-8 lg:sticky lg:top-[174px] lg:mx-0 lg:max-w-[500px] lg:px-10 lg:py-10">
            <h1 id="resumen" className="font-heading text-xl font-semibold text-humo-black">Tu carrito</h1>

            {loadError ? (
              <div className="py-8 text-sm">
                <p>No pudimos cargar tus productos.</p>
                <button type="button" onClick={loadProducts} className="humo-btn-outline mt-4">Intentar de nuevo</button>
              </div>
            ) : !products ? (
              <div className="flex justify-center py-12"><ClipLoader color="#b08d3c" size={40} /></div>
            ) : (
              <>
                <ul className="mt-5 space-y-5">
                  {lines.map(({ item, product, size, subtotal }) => (
                    <li key={`${item.id}-${item.weight}-${item.flavor}`} className="flex gap-4">
                      <div className="relative h-16 w-16 shrink-0">
                        <div className="h-full w-full overflow-hidden rounded-[5px] border border-humo-line bg-white">
                          {product?.images?.[0] && <img src={product.images[0]} alt="" className="h-full w-full object-contain p-1" />}
                        </div>
                        <span aria-hidden="true" className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-humo-ink px-1 text-[11px] text-white">
                          {item.quantity}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-3 text-sm">
                          {product ? (
                            <Link href={'/products/' + product._id} className="min-w-0 break-words font-medium hover:underline">{product.title}</Link>
                          ) : (
                            <span className="font-medium">Producto no disponible</span>
                          )}
                          {size && <span className="shrink-0">{formatCOP(subtotal)}</span>}
                        </div>
                        <p className="text-xs text-[#6b6b6b]">{item.weight}{product && !size && ' · Medida no disponible'}</p>

                        <div className="mt-2 flex items-center gap-3">
                          {size && (
                            <div className="inline-flex h-9 items-center rounded-[5px] border border-[#d9d9d9] bg-white">
                              <button
                                type="button"
                                aria-label={`Quitar uno de ${product.title}`}
                                disabled={item.quantity === 1}
                                onClick={() => removeProduct(item.id, item.weight, item.flavor)}
                                className="flex h-full w-9 items-center justify-center disabled:opacity-30"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span aria-live="polite" className="w-6 text-center text-sm">{item.quantity}</span>
                              <button
                                type="button"
                                aria-label={`Agregar uno de ${product.title}`}
                                onClick={() => addProduct(item.id, item.weight, size.priceUnit, item.flavor)}
                                className="flex h-full w-9 items-center justify-center"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                          <button
                            type="button"
                            aria-label={`Eliminar ${product?.title || 'producto'} ${item.weight}`}
                            onClick={() => removeLine(item)}
                            className="flex h-9 w-9 items-center justify-center text-[#6b6b6b] hover:text-humo-black"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Código de descuento (form aparte: no envía el pedido) */}
                <div className="mt-7 border-t border-[#dedede] pt-5">
                  {onSale ? (
                    <p className="flex items-start gap-2 rounded-[5px] bg-[#fbf7ec] px-3 py-2.5 text-xs leading-relaxed text-humo-ink">
                      <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-humo-gold-dark" />
                      <span>
                        <strong>{SALE.label}: -{salePercent}%</strong> ya aplicado en tus productos, hasta el {SALE.until}.
                        {codeApplied && ` Tu código ${FIRST_PURCHASE.code} no se acumula con la oferta; lo puedes usar cuando termine.`}
                      </span>
                    </p>
                  ) : codeApplied ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5 rounded-[5px] bg-[#e9e9e9] px-2.5 py-1.5 text-xs font-medium text-humo-ink">
                        <Tag className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{FIRST_PURCHASE.code}</span>
                        <button type="button" onClick={removeCode} aria-label="Quitar código" className="ml-0.5 text-[#6b6b6b] hover:text-humo-black">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                      <span className="text-xs text-[#6b6b6b]">{percent}% primera compra</span>
                    </div>
                  ) : (
                    <form onSubmit={applyCode} className="flex gap-2">
                      <label className="min-w-0 flex-1">
                        <span className="sr-only">Código de descuento</span>
                        <input
                          value={codeInput}
                          onChange={(e) => { setCodeInput(e.target.value); setCodeError(''); }}
                          placeholder="Código de descuento"
                          autoCapitalize="characters"
                          aria-invalid={!!codeError}
                          aria-describedby="codigo-error"
                          className="h-11 w-full rounded-[5px] border border-[#dedede] bg-white px-3 text-sm uppercase outline-none placeholder:normal-case focus:border-humo-ink"
                        />
                      </label>
                      <button type="submit" disabled={!codeInput.trim()} className="h-11 shrink-0 rounded-[5px] border border-[#dedede] bg-[#e9e9e9] px-4 text-sm font-medium text-humo-ink transition-colors hover:border-humo-ink disabled:cursor-not-allowed disabled:opacity-60">
                        Aplicar
                      </button>
                    </form>
                  )}
                  <p id="codigo-error" role="alert" className="mt-1 min-h-[16px] text-xs text-[#b3261e]">{codeError}</p>
                </div>

                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><dt>Subtotal · {units} {units === 1 ? 'producto' : 'productos'}</dt><dd>{formatCOP(onSale ? regularTotal : total)}</dd></div>
                  {onSale && (
                    <div className="flex justify-between gap-3">
                      <dt className="flex min-w-0 items-center gap-1.5"><Tag className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{SALE.label} -{salePercent}%</span></dt>
                      <dd className="shrink-0">-{formatCOP(saleSavings)}</dd>
                    </div>
                  )}
                  {codeActive && (
                    <div className="flex justify-between gap-3">
                      <dt className="flex min-w-0 items-center gap-1.5"><Tag className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Descuento primera compra</span></dt>
                      <dd className="shrink-0">-{formatCOP(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between"><dt>Envío</dt><dd className="text-[#6b6b6b]">Se confirma por WhatsApp</dd></div>
                  <div className="flex items-baseline justify-between pt-2 text-lg font-semibold text-humo-black">
                    <dt>Total</dt>
                    <dd className="text-right">
                      {(codeActive || onSale) && <s className="mr-2 text-sm font-normal text-[#6b6b6b]">{formatCOP(onSale ? regularTotal : total)}</s>}
                      <span className="mr-1.5 text-xs font-normal text-[#6b6b6b]">COP</span>{formatCOP(grandTotal)}
                    </dd>
                  </div>
                  {(codeActive || onSale) && <p className="text-right text-xs text-humo-gold-dark">Ahorras {formatCOP(onSale ? saleSavings : discount)}</p>}
                </dl>
              </>
            )}
          </div>
        </section>

        {/* Formulario */}
        <section className="min-w-0 lg:order-1">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-[600px] px-4 py-8 lg:ml-auto lg:mr-0 lg:px-10 lg:py-10">
            <h2 className="mb-3 text-lg font-semibold text-humo-black">Contacto</h2>
            <Field label="Correo electrónico" type="email" autoComplete="email" {...field('email')} />

            <h2 className="mb-3 mt-8 text-lg font-semibold text-humo-black">Entrega</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
              <div className={`${boxClass} bg-humo-soft sm:col-span-6`}>
                <span className="block text-[11px] text-humo-grey">País</span>
                <span className="block text-base md:text-sm">Colombia</span>
              </div>
              <Field label="Nombre" autoComplete="given-name" className="sm:col-span-3" {...field('nombre')} />
              <Field label="Apellidos" autoComplete="family-name" className="sm:col-span-3" {...field('apellidos')} />
              <Field label="Cédula" autoComplete="off" className="sm:col-span-6" {...digits('cedula', 12)} />
              <Field label="Dirección" autoComplete="address-line1" className="sm:col-span-6" {...field('direccion')} />
              <Field label="Casa, apartamento, etc." optional autoComplete="address-line2" className="sm:col-span-6" {...field('apartamento')} />
              <Field label="Ciudad" autoComplete="address-level2" className="sm:col-span-2" {...field('ciudad')} />
              <label className={`${boxClass} sm:col-span-2`}>
                <span className="block text-[11px] text-humo-grey">Departamento</span>
                <select required autoComplete="address-level1" className={`${controlClass} appearance-none pr-5`} {...field('departamento')}>
                  <option value="" disabled>Selecciona</option>
                  {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute bottom-3 right-3 h-4 w-4" />
              </label>
              <Field label="Código postal" optional autoComplete="postal-code" className="sm:col-span-2" {...digits('codigoPostal', 6)} />
              <Field
                label="Teléfono (10 dígitos)"
                type="tel"
                autoComplete="tel-national"
                pattern="[0-9]{10}"
                title="Escribe los 10 dígitos de tu celular"
                className="sm:col-span-6"
                {...digits('telefono', 10)}
              />
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-[#8a6d2f]" />
              Guardar mis datos en este dispositivo para la próxima compra
            </label>

            <OptionGroup
              name="envio"
              legend="Método de envío"
              options={SHIPPING_METHODS}
              value={shipping}
              onChange={setShipping}
            />

            <OptionGroup
              name="pago"
              legend="Pago"
              hint="El pedido se confirma por WhatsApp; ahí coordinamos el pago."
              options={PAYMENT_METHODS}
              value={payment}
              onChange={setPayment}
            />

            <button
              type="submit"
              disabled={!available.length}
              className="mt-6 inline-flex h-14 w-full animate-shimmer items-center justify-center rounded-[5px] border border-humo-gold bg-[linear-gradient(110deg,#ffffff,45%,#ecd9a0,55%,#ffffff)] bg-[length:200%_100%] px-4 font-heading text-lg font-semibold tracking-wide text-humo-gold-dark shadow-[0_4px_18px_rgba(176,141,60,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-humo-gold focus-visible:ring-offset-2 disabled:opacity-50 motion-reduce:animate-none"
            >
              Realizar pedido
              <WhatsAppIcon className="ml-2.5 h-5 w-5" />
            </button>

            {sentUrl && (
              <p role="status" className="mt-4 rounded-[5px] bg-humo-soft p-4 text-sm">
                Envía el mensaje en WhatsApp para confirmar tu pedido. ¿No se abrió?{' '}
                <a href={sentUrl} target="_blank" rel="noreferrer" className="font-medium text-humo-gold-dark underline underline-offset-4">Abrir WhatsApp</a>
              </p>
            )}

            <p className="mt-4 text-center text-xs text-[#6b6b6b]">
              Al realizar el pedido aceptas los{' '}
              <Link href="/politicas#terminos" className="text-humo-gold-dark underline underline-offset-2">términos y condiciones</Link> y la <Link href="/politicas#datos-personales" className="text-humo-gold-dark underline underline-offset-2">política de tratamiento de datos</Link>.
            </p>
          </form>
        </section>
      </div>

      <Footer />
    </main>
  );
}
