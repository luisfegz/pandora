import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import Navbar from "../Navbar";
import Footer, { TrustRow } from "../Footer.jsx";
import CatalogCard from "./CatalogCard";
import { mainPrice, normalize } from "./helpers";

const SORTS = {
  recientes: { label: "Más recientes", fn: (a, b) => (a._id < b._id ? 1 : -1) },
  "precio-asc": { label: "Precio: menor a mayor", fn: (a, b) => mainPrice(a) - mainPrice(b) },
  "precio-desc": { label: "Precio: mayor a menor", fn: (a, b) => mainPrice(b) - mainPrice(a) },
  nombre: { label: "Nombre: A a Z", fn: (a, b) => a.title.localeCompare(b.title, "es") },
};

const COLUMNS = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

const pill = (active) =>
  `inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-5 text-[13px] transition-colors ${
    active ? "border-humo-ink bg-humo-ink text-white" : "border-humo-line bg-white text-humo-ink hover:border-humo-ink"
  }`;

// Catálogo compartido por /categorias (todas) y /categories/[id] (una categoría)
export default function Catalog({ title, categories = [], activeId = null, products = [] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recientes");
  const [filters, setFilters] = useState({}); // { Marca: "Rasasi" }
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [columns, setColumns] = useState(4);

  // Las opciones salen de las propiedades que ya tienen los productos
  const options = useMemo(() => {
    const map = {};
    products.forEach((p) =>
      Object.entries(p.properties || {}).forEach(([name, value]) => {
        [value].flat().filter(Boolean).forEach((v) => (map[name] ||= new Set()).add(v));
      })
    );
    return Object.entries(map).map(([name, set]) => [name, [...set].sort((a, b) => String(a).localeCompare(String(b), "es"))]);
  }, [products]);

  const visible = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return products
      .filter((p) => {
        const text = normalize([p.title, p.description, ...Object.values(p.properties || {}).flat()].join(" "));
        return (
          words.every((w) => text.includes(w)) &&
          Object.entries(filters).every(([name, value]) => [p.properties?.[name]].flat().includes(value))
        );
      })
      .sort(SORTS[sort].fn);
  }, [products, query, filters, sort]);

  const activeFilters = Object.keys(filters).length;

  const toggleFilter = (name, value) =>
    setFilters((prev) => {
      const { [name]: current, ...others } = prev;
      return current === value ? others : { ...others, [name]: value };
    });

  const clearAll = () => {
    setFilters({});
    setQuery("");
  };

  return (
    <main className="min-h-screen bg-white text-humo-ink">
      <Navbar />

      <div className="mx-auto max-w-[1400px] px-4 pb-16 md:px-10">
        <nav aria-label="Ruta" className="py-5 text-xs text-humo-grey">
          <Link href="/" className="hover:text-humo-black">Inicio</Link>
          <span className="mx-2">/</span>
          {activeId && (
            <>
              <Link href="/categorias" className="hover:text-humo-black">Categorías</Link>
              <span className="mx-2">/</span>
            </>
          )}
          <span className="text-humo-ink">{title}</span>
        </nav>

        <h1 className="font-heading text-2xl uppercase tracking-wide text-humo-black md:text-[28px]">{title}</h1>

        {/* Filtros + categorías */}
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {options.length > 0 && (
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="filtros"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-humo-ink bg-white px-5 text-[13px] font-semibold"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros{activeFilters > 0 && ` (${activeFilters})`}
            </button>
          )}
          <Link href="/categorias" aria-current={!activeId ? "page" : undefined} className={pill(!activeId)}>Todos</Link>
          {categories.map((c) => (
            <Link key={c._id} href={"/categories/" + c._id} aria-current={c._id === activeId ? "page" : undefined} className={pill(c._id === activeId)}>
              {c.name}
            </Link>
          ))}
        </div>

        {filtersOpen && (
          <div id="filtros" className="mt-4 space-y-4 rounded-[5px] border border-humo-line p-4">
            {options.map(([name, values]) => (
              <div key={name}>
                <p className="mb-2 text-sm font-medium">{name}</p>
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => {
                    const on = filters[name] === value;
                    return (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={on}
                        onClick={() => toggleFilter(name, value)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-colors ${
                          on ? "border-humo-gold-dark bg-humo-gold-soft" : "border-humo-line hover:border-humo-ink"
                        }`}
                      >
                        {value}
                        {on && <X className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Buscador + orden */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Buscar en {title}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca tu pulsera, charm o colección"
              className="h-11 w-full rounded-[5px] border border-humo-line bg-white pl-10 pr-3 text-base outline-none placeholder:text-humo-grey focus:border-humo-ink md:text-sm"
            />
          </label>
          <label className="relative block sm:w-60">
            <span className="sr-only">Ordenar productos</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-11 w-full appearance-none rounded-[5px] border border-humo-line bg-white pl-3 pr-9 text-base outline-none focus:border-humo-ink md:text-sm"
            >
              {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          </label>
        </div>

        <div className="mb-5 mt-4 flex h-8 items-center justify-between text-xs text-humo-grey">
          <p aria-live="polite">{visible.length} {visible.length === 1 ? "producto" : "productos"}</p>
          <div className="hidden gap-1.5 lg:flex">
            {Object.keys(COLUMNS).map(Number).map((n) => (
              <button
                type="button"
                key={n}
                aria-label={`Ver en ${n} columnas`}
                aria-pressed={columns === n}
                onClick={() => setColumns(n)}
                className={`flex h-7 items-stretch gap-[3px] border p-1.5 ${columns === n ? "border-humo-ink" : "border-humo-line hover:border-humo-grey"}`}
              >
                {Array.from({ length: n }, (_, i) => <span key={i} className={`w-[3px] ${columns === n ? "bg-humo-ink" : "bg-humo-muted"}`} />)}
              </button>
            ))}
          </div>
        </div>

        {visible.length > 0 ? (
          <div className={`grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 ${COLUMNS[columns]}`}>
            {visible.map((p) => <CatalogCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm text-humo-grey">
              {products.length === 0 ? "Todavía no hay piezas en esta categoría." : "No encontramos piezas con esa búsqueda."}
            </p>
            {products.length === 0 ? (
              <Link href="/categorias" className="humo-btn-outline mt-5">Ver todas las piezas</Link>
            ) : (
              <button type="button" onClick={clearAll} className="humo-btn-outline mt-5">Quitar búsqueda y filtros</button>
            )}
          </div>
        )}
      </div>

      <TrustRow />
      <Footer />
    </main>
  );
}
