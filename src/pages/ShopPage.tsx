import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { OriginExplorer } from '../components/OriginExplorer';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../contexts/AppContext';
import { apiFetch, formatMoney } from '../lib/api';
import type { Category, Product } from '../types';

export const ShopPage: React.FC = () => {
  const { addToCart, currency } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [selectedRegion, setSelectedRegion] = useState(searchParams.get('region') || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [sortBy, setSortBy] = useState('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickVariantIdx, setQuickVariantIdx] = useState(0);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
    setSelectedRegion(searchParams.get('region') || 'all');
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>('/api/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
    apiFetch<{ products: Product[] }>('/api/products')
      .then((res) => setAllProducts(res.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedRegion !== 'all') params.set('region', selectedRegion);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (maxPrice < 10000) params.set('maxPrice', String(maxPrice));
    params.set('sort', sortBy);

    apiFetch<{ products: Product[] }>(`/api/products?${params.toString()}`)
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, selectedRegion, searchQuery, maxPrice, sortBy]);

  const handleCategoryClick = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 text-[#21170F]">
      {/* Page Header */}
      <section className="border-b border-[#E3D8C7] bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Single-Origin Store & Ceremony Atelier
          </p>
          <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Our Coffee Collection</h1>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link
                to="/gifts"
                className="border border-[#D7B98A]/50 px-4 py-2.5 text-[#F4EFE5] hover:border-[#D7B98A] hover:bg-[#3D281B]"
              >
                Custom Gift Builder
              </Link>
              <Link
                to="/subscriptions"
                className="bg-[#D7B98A] px-4 py-2.5 font-semibold text-[#21170F] hover:bg-[#E5CBA1]"
              >
                Coffee Subscriptions
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E3D8C7] pb-6">
          <button
            type="button"
            onClick={() => handleCategoryClick('all')}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#21170F] text-[#F4EFE5]'
                : 'border border-[#CFC0A8] bg-[#FAF7F2] text-[#3D281B] hover:border-[#21170F]'
            }`}
          >
            All Collections
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat.slug
                  ? 'bg-[#21170F] text-[#F4EFE5]'
                  : 'border border-[#CFC0A8] bg-[#FAF7F2] text-[#3D281B] hover:border-[#21170F]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search, Region, Price, Sort Bar */}
        <div className="mt-6 grid gap-4 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#593C29]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Yirgacheffe, jasmine, jebena..."
              className="w-full border border-[#CFC0A8] bg-[#FAF7F2] py-2.5 pr-4 pl-10 text-sm text-[#21170F] placeholder:text-[#593C29]/60"
            />
          </div>

          <div className="md:col-span-3">
            <label className="sr-only" htmlFor="region-filter">
              Filter by Ethiopian region
            </label>
            <select
              id="region-filter"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full border border-[#CFC0A8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#21170F]"
            >
              <option value="all">All Ethiopian Regions</option>
              <option value="Yirgacheffe">Yirgacheffe</option>
              <option value="Sidama">Sidama</option>
              <option value="Guji">Guji</option>
              <option value="Harar">Harar</option>
              <option value="Limu">Limu</option>
            </select>
          </div>

          <div className="flex items-center gap-3 md:col-span-3">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#593C29]" />
            <label className="flex flex-1 flex-col text-xs text-[#593C29]">
              <span>Max Price: {formatMoney(maxPrice, currency)}</span>
              <input
                type="range"
                min={1000}
                max={10000}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-1 accent-[#21170F] cursor-pointer"
              />
            </label>
          </div>

          <div className="md:col-span-2">
            <label className="sr-only" htmlFor="sort-filter">
              Sort products
            </label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full border border-[#CFC0A8] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#21170F]"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {error && (
          <div className="mt-8 border border-[#8C2F1B]/40 bg-[#FAF7F2] p-6 text-sm text-[#8C2F1B]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-96 animate-pulse border border-[#E3D8C7] bg-[#E3D8C7]/45" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 border border-[#E3D8C7] bg-[#FAF7F2] py-16 text-center">
            <p className="font-serif text-2xl text-[#21170F]">No matching coffees found</p>
            <p className="mt-2 text-sm text-[#593C29]">
              Try resetting your region, category, or price filters.
            </p>
            <button
              type="button"
              onClick={() => {
                handleCategoryClick('all');
                setSelectedRegion('all');
                setSearchQuery('');
                setMaxPrice(10000);
              }}
              className="mt-5 bg-[#21170F] px-6 py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={(p) => {
                  setQuickViewProduct(p);
                  setQuickVariantIdx(0);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Interactive Ethiopian Origin Explorer */}
      <div className="mt-12">
        <OriginExplorer products={allProducts} />
      </div>

      {/* Quick View Dialog */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#21170F]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.name}
        >
          <div className="relative grid w-full max-w-3xl overflow-hidden bg-[#FAF7F2] text-[#21170F] shadow-2xl md:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-10 bg-[#FAF7F2] p-2 text-[#21170F] hover:text-[#593C29] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[4/3] bg-[#E3D8C7] md:aspect-auto">
              <img
                src={quickViewProduct.images[0]}
                alt={quickViewProduct.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-7">
              <div>
                <p className="text-xs text-[#593C29]">
                  {quickViewProduct.region} · {quickViewProduct.roastLevel} ·{' '}
                  {quickViewProduct.processingMethod}
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#21170F]">
                  {quickViewProduct.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#593C29]">
                  {quickViewProduct.description}
                </p>

                <div className="mt-5">
                  <p className="text-xs font-medium text-[#21170F]">Select Size / Variant</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {quickViewProduct.variants.map((v, idx) => (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setQuickVariantIdx(idx)}
                        className={`px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                          idx === quickVariantIdx
                            ? 'bg-[#21170F] text-[#F4EFE5]'
                            : 'border border-[#CFC0A8] text-[#21170F]'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E3D8C7] pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl font-semibold tabular-nums">
                    {formatMoney(
                      (quickViewProduct.variants[quickVariantIdx] || quickViewProduct.variants[0])
                        .priceEtb,
                      currency
                    )}
                  </span>
                  <Link
                    to={`/coffee/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="text-xs font-medium text-[#334536] underline"
                  >
                    Full Details
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const v =
                      quickViewProduct.variants[quickVariantIdx] || quickViewProduct.variants[0];
                    addToCart({
                      productId: quickViewProduct.id,
                      itemTitle: quickViewProduct.name,
                      itemImage: quickViewProduct.images[0] || '',
                      variantLabel: v.label,
                      unitPriceEtb: v.priceEtb,
                      quantity: 1,
                    });
                    setQuickViewProduct(null);
                  }}
                  className="mt-4 w-full bg-[#21170F] py-3 text-xs font-semibold text-[#F4EFE5] hover:bg-[#3D281B] cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
