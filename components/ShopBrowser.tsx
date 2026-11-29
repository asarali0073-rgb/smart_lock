'use client';

import { useMemo, useState } from 'react';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { accessLabels, categories } from '@/lib/products';
import type { AccessMethod, Product } from '@/lib/products';

const priceBands = [
  { id: 'any', label: 'Any price', test: () => true },
  { id: 'u800', label: 'Under AED 800', test: (p: number) => p < 800 },
  { id: 'm800', label: 'AED 800 – 899', test: (p: number) => p >= 800 && p < 900 },
  { id: 'o900', label: 'AED 900 and above', test: (p: number) => p >= 900 },
];

export default function ShopBrowser({ products, initialCategory = 'all' }: { products: Product[]; initialCategory?: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [access, setAccess] = useState<AccessMethod[]>([]);
  const [band, setBand] = useState('any');
  const [sort, setSort] = useState('featured');
  const [query, setQuery] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);

  const activeCount = (category !== initialCategory ? 1 : 0) + access.length + (band !== 'any' ? 1 : 0);

  const visible = useMemo(() => {
    const bandTest = priceBands.find((b) => b.id === band)!.test;
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (category === 'all' || p.categorySlug === category) &&
        access.every((a) => p.access[a]) &&
        bandTest(p.price) &&
        (!q || p.name.toLowerCase().includes(q) || p.features.some((f) => f.toLowerCase().includes(q))),
    );
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, access, band, sort, query]);

  function toggleAccess(key: AccessMethod) {
    setAccess((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));
  }

  function clearAll() {
    setCategory(initialCategory);
    setAccess([]);
    setBand('any');
    setQuery('');
    setSort('featured');
  }

  return (
    <div className="shop">
      <div className="shop-toolbar">
        <button type="button" className="pbtn pbtn-line filter-toggle" onClick={() => setPanelOpen(true)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filters{activeCount > 0 ? ` (${activeCount})` : ''}
        </button>
        <label className="search-field">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search locks</span>
          <input type="search" placeholder="Search locks" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <p className="shop-count" aria-live="polite"><b>{visible.length}</b> of {products.length} products</p>
        <label className="sort-field">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>

      <div className="shop-layout">
        <aside className={panelOpen ? 'filters open' : 'filters'} aria-label="Product filters">
          <div className="filters-head">
            <h2>Refine your selection</h2>
            <button type="button" className="icon-btn" onClick={() => setPanelOpen(false)} aria-label="Close filters"><X size={20} /></button>
          </div>

          <fieldset>
            <legend>Category</legend>
            <label className="choice">
              <input type="radio" name="category" checked={category === 'all'} onChange={() => setCategory('all')} />
              All categories <em>{products.length}</em>
            </label>
            {categories.map((c) => (
              <label className="choice" key={c.slug}>
                <input type="radio" name="category" checked={category === c.slug} onChange={() => setCategory(c.slug)} />
                {c.name} <em>{products.filter((p) => p.categorySlug === c.slug).length}</em>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>How it opens</legend>
            {(Object.keys(accessLabels) as AccessMethod[]).map((key) => (
              <label className="choice" key={key}>
                <input type="checkbox" checked={access.includes(key)} onChange={() => toggleAccess(key)} />
                {accessLabels[key]}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Price</legend>
            {priceBands.map((b) => (
              <label className="choice" key={b.id}>
                <input type="radio" name="price" checked={band === b.id} onChange={() => setBand(b.id)} />
                {b.label}
              </label>
            ))}
          </fieldset>

          <div className="filters-foot">
            <button type="button" className="pbtn pbtn-line" onClick={clearAll}>Clear all</button>
            <button type="button" className="pbtn pbtn-gold apply" onClick={() => setPanelOpen(false)}>Show {visible.length} products</button>
          </div>
        </aside>
        {panelOpen && <div className="scrim" onClick={() => setPanelOpen(false)} aria-hidden="true" />}

        <div className="shop-results">
          {visible.length > 0 ? (
            <div className="product-grid">
              {visible.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="empty">
              <h3>No locks match these filters</h3>
              <p>Remove a filter or clear everything to see the full range.</p>
              <button type="button" className="pbtn pbtn-gold" onClick={clearAll}>Clear all filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
