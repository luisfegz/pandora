import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../../components/global/Navbar';
import Footer, { TrustRow } from '../../components/global/Footer.jsx';
import CatalogCard from '../../components/global/Catalog/CatalogCard';
import { formatCOP, mainPrice, normalize } from '../../components/global/Catalog/helpers';
import { mongooseConnect } from '../../lib/mongoose';
import { Product } from '../../models/Product';
import { withCurrentPricesAll } from '../../lib/pricing.js';
import { Category } from '../../models/Category';

const SORTS = {
  relevancia: 'Relevancia',
  'precio-asc': 'Precio: menor a mayor',
  'precio-desc': 'Precio: mayor a menor',
  nombre: 'Nombre: A a Z',
  recientes: 'Más recientes',
};
const COLUMNS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };
const STEP = 1000;

// Cuenta cuántos productos tiene cada valor, para mostrarlo al lado del filtro
const countBy = (items, getValue) => {
  const map = new Map();
  items.forEach((p) => {
    const v = getValue(p);
    if (v) map.set(v, (map.get(v) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'es'));
};

function FilterBlock({ title, children }) {
  return (
    <details open className="group border-b border-humo-line py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-heading text-sm uppercase tracking-wide text-humo-black [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}

function CheckList({ options, selected, onToggle }) {
  return (
    <ul className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
      {options.map(([value, count]) => (
        <li key={value}>
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
            <input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(value)} className="h-4 w-4 accent-[#232323]" />
            <span className="flex-1">{value}</span>
            <span className="text-xs text-humo-grey">({count})</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export default function SearchPage({ products, categories, initialQuery }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('relevancia');
  const [brands, setBrands] = useState([]);
  const [cats, setCats] = useState([]);
  const [columns, setColumns] = useState(3);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const prices = products.map(mainPrice);
  const minPrice = Math.floor(Math.min(...prices, 0) / STEP) * STEP;
  const maxPrice = Math.ceil(Math.max(...prices, STEP) / STEP) * STEP;
  const [range, setRange] = useState([minPrice, maxPrice]);

  const catName = useMemo(() => Object.fromEntries(categories.map((c) => [c._id, c.name])), [categories]);

  // Coincidencias de texto: el título pesa más que la descripción
  const matches = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return products
      .map((p) => {
        const title = normalize(p.title);
        const rest = normalize([p.properties?.Marca, catName[p.category], p.description].join(' '));
        if (!words.every((w) => title.includes(w) || rest.includes(w))) return null;
        return { p, score: words.filter((w) => title.includes(w)).length };
      })
      .filter(Boolean);
  }, [products, query, catName]);

  const visible = useMemo(() => {
    const list = matches.filter(
      ({ p }) =>
        mainPrice(p) >= range[0] &&
        mainPrice(p) <= range[1] &&
        (!brands.length || brands.includes(p.properties?.Marca)) &&
        (!cats.length || cats.includes(catName[p.category]))
    );
    const sorters = {
      relevancia: (a, b) => b.score - a.score || (a.p._id < b.p._id ? 1 : -1),
      recientes: (a, b) => (a.p._id < b.p._id ? 1 : -1),
      'precio-asc': (a, b) => mainPrice(a.p) - mainPrice(b.p),
      'precio-desc': (a, b) => mainPrice(b.p) - mainPrice(a.p),
      nombre: (a, b) => a.p.title.localeCompare(b.p.title, 'es'),
    };
    return list.sort(sorters[sort]).map(({ p }) => p);
  }, [matches, range, brands, cats, sort, catName]);

  const brandOptions = countBy(matches.map((m) => m.p), (p) => p.properties?.Marca);
  const catOptions = countBy(matches.map((m) => m.p), (p) => catName[p.category]);
  const toggle = (setter) => (value) => setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  const activeCount = brands.length + cats.length + (range[0] !== minPrice || range[1] !== maxPrice ? 1 : 0);

  function submit(e) {
    e.preventDefault();
    setQuery(draft);
    router.replace({ pathname: '/search', query: draft ? { q: draft } : {} }, undefined, { shallow: true, scroll: false });
  }

  function clearAll() {
    setBrands([]);
    setCats([]);
    setRange([minPrice, maxPrice]);
  }

  const setMin = (v) => setRange(([, hi]) => [Math.min(Number(v) || 0, hi), hi]);
  const setMax = (v) => setRange(([lo]) => [lo, Math.max(Number(v) || 0, lo)]);
  const pct = (v) => ((v - minPrice) / (maxPrice - minPrice || 1)) * 100;

  return (
    <main className="min-h-screen bg-white text-humo-ink">
      <Navbar />

      <section className="mx-auto max-w-[1400px] px-4 pt-10 text-center md:px-10 md:pt-14">
        <h1 className="font-heading text-xl uppercase tracking-wide text-humo-black md:text-[28px]">Buscar productos en nuestro sitio</h1>
        <form role="search" onSubmit={submit} className="mx-auto mt-6 flex max-w-[620px] gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Buscar pulseras y charms</span>
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Busca tu pulsera, charm o colección"
              autoFocus={!initialQuery}
              className="h-12 w-full rounded-[5px] border border-[#cfcfcf] bg-white px-4 text-base outline-none placeholder:text-humo-grey focus:border-humo-ink md:text-sm"
            />
          </label>
          <button type="submit" aria-label="Buscar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-humo-ink text-white hover:bg-black">
            <Search className="h-5 w-5" />
          </button>
        </form>
        {query && (
          <p className="mt-3 text-xs text-humo-grey">
            Resultados para “{query}”{' '}
            <button
              type="button"
              onClick={() => {
                setDraft('');
                setQuery('');
                router.replace('/search', undefined, { shallow: true, scroll: false });
              }}
              className="ml-1 underline underline-offset-2 hover:text-humo-black"
            >
              Quitar
            </button>
          </p>
        )}
      </section>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 pb-16 pt-8 md:px-10 lg:grid-cols-[240px_1fr]">
        {/* Filtros: columna en computador, desplegable en celular */}
        <aside className="min-w-0">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="filtros-busqueda"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-humo-ink px-5 text-[13px] font-semibold lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filtros{activeCount > 0 && ` (${activeCount})`}
          </button>

          <div id="filtros-busqueda" className={`${filtersOpen ? 'mt-3 block' : 'hidden'} border-t border-humo-line lg:mt-0 lg:block`}>
            <FilterBlock title="Precio">
              <div className="flex items-center gap-2">
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Precio mínimo</span>
                  <input type="number" inputMode="numeric" step={STEP} min={minPrice} max={range[1]} value={range[0]} onChange={(e) => setMin(e.target.value)} className="h-9 w-full rounded-[5px] border border-[#cfcfcf] px-2 text-base outline-none focus:border-humo-ink md:text-[13px]" />
                </label>
                <span className="text-humo-grey">–</span>
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Precio máximo</span>
                  <input type="number" inputMode="numeric" step={STEP} min={range[0]} max={maxPrice} value={range[1]} onChange={(e) => setMax(e.target.value)} className="h-9 w-full rounded-[5px] border border-[#cfcfcf] px-2 text-base outline-none focus:border-humo-ink md:text-[13px]" />
                </label>
              </div>
              <div className="relative mx-2 mt-5 h-4">
                <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-humo-line" />
                <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded bg-humo-ink" style={{ left: `${pct(range[0])}%`, right: `${100 - pct(range[1])}%` }} />
                <input type="range" aria-label="Precio mínimo" min={minPrice} max={maxPrice} step={STEP} value={range[0]} onChange={(e) => setMin(e.target.value)} className="humo-range" />
                <input type="range" aria-label="Precio máximo" min={minPrice} max={maxPrice} step={STEP} value={range[1]} onChange={(e) => setMax(e.target.value)} className="humo-range" />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-humo-grey">
                <span>{formatCOP(minPrice)}</span>
                <span>{formatCOP(maxPrice)}</span>
              </div>
            </FilterBlock>

            {brandOptions.length > 0 && (
              <FilterBlock title="Marca">
                <CheckList options={brandOptions} selected={brands} onToggle={toggle(setBrands)} />
              </FilterBlock>
            )}
            {catOptions.length > 0 && (
              <FilterBlock title="Categoría">
                <CheckList options={catOptions} selected={cats} onToggle={toggle(setCats)} />
              </FilterBlock>
            )}
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="mt-4 inline-flex items-center gap-1.5 text-xs underline underline-offset-2">
                <X className="h-3.5 w-3.5" /> Quitar filtros
              </button>
            )}
          </div>
        </aside>

        <section aria-label="Resultados" className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="hidden gap-1.5 lg:flex">
              {Object.keys(COLUMNS).map(Number).map((n) => (
                <button
                  type="button"
                  key={n}
                  aria-label={`Ver en ${n} columnas`}
                  aria-pressed={columns === n}
                  onClick={() => setColumns(n)}
                  className={`flex h-7 items-stretch gap-[3px] border p-1.5 ${columns === n ? 'border-humo-ink' : 'border-humo-line hover:border-humo-grey'}`}
                >
                  {Array.from({ length: n }, (_, i) => <span key={i} className={`w-[3px] ${columns === n ? 'bg-humo-ink' : 'bg-humo-muted'}`} />)}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="text-xs text-humo-grey">{visible.length} {visible.length === 1 ? 'producto' : 'productos'}</p>
            <label className="relative block w-full sm:w-56">
              <span className="sr-only">Ordenar</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 w-full appearance-none rounded-[5px] border border-[#cfcfcf] bg-white pl-3 pr-9 text-base outline-none focus:border-humo-ink md:text-[13px]">
                {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            </label>
          </div>

          {visible.length > 0 ? (
            <div className={`grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 ${COLUMNS[columns]}`}>
              {visible.map((p) => <CatalogCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="text-sm text-humo-grey">No encontramos piezas con esa búsqueda.</p>
              <p className="mt-1 text-xs text-humo-grey">Prueba con el nombre de la pulsera, el charm o la colección.</p>
              {activeCount > 0 && <button type="button" onClick={clearAll} className="humo-btn-outline mt-5">Quitar filtros</button>}
            </div>
          )}
        </section>
      </div>

      <TrustRow />
      <Footer />
    </main>
  );
}

export async function getServerSideProps({ query }) {
  await mongooseConnect();
  const [products, categories] = await Promise.all([Product.find({}), Category.find({}, { name: 1 })]);
  return {
    props: {
      products: withCurrentPricesAll(JSON.parse(JSON.stringify(products))),
      categories: JSON.parse(JSON.stringify(categories)),
      initialQuery: typeof query.q === 'string' ? query.q : '',
    },
  };
}
